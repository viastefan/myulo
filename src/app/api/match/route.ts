import { NextResponse } from "next/server";
import {
  ClaudeError,
  MODEL_FAST,
  callClaude,
  clientIp,
  extractJson,
  rateLimit,
} from "@/lib/anthropic";
import type { AiProfile, MatchResult } from "@/lib/ai";
import {
  buildBreakdown,
  type ScoreComponentKey,
} from "@/lib/score";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You are Myulo's matching engine. You rate how well a job post fits a freelancer profile.

Approach:
1. Break the job post down into: required skills, day rate/budget, start date, runtime, location and working model (remote/hybrid/on-site), industry.
2. Check HARD EXCLUSIONS. If one applies, the score must be AT MOST 30:
   - The job post requires on-site presence, but the profile says "remote only" (remote: "remote") or the location is outside the radius (radiusKm) around the profile location.
   - The project starts before the freelancer's availability.
   - The offered day rate is below the profile's minimum day rate (minRateDay, otherwise rateDay).
   - The job post contradicts a point in the profile's "exclusions".
3. Rate each of the six score components 0–100 (the server combines them with fixed weights — skills 30%, experience & trust record 20%, availability & start 15%, budget fit 15%, reliability & response behaviour 10%, language & region 10%): skills (required skills vs. profile), trust (experience and industry/history fit), availability (start and working model vs. availability), budget (offered rate vs. profile rate), reliability (how proven the profile is for this kind of engagement — judge conservatively), locale (language and EU region fit).

Reply EXCLUSIVELY with a JSON object:
{"score":87,"parts":{"skills":90,"trust":80,"availability":85,"budget":70,"reliability":75,"locale":95},"reason":"One short English sentence on why it fits (or not).","strengths":["Bullet point"],"gaps":["Bullet point"],"caps":["Hard exclusion, if it capped the score"]}
Rules: strengths and gaps 2–4 short English bullet points each. caps is an empty array if no hard exclusion applied. No text outside the JSON.`;

/**
 * Regelbasierter Fallback, solange kein Claude-API-Key konfiguriert ist:
 * Komponenten-Werte 0–100, Gesamtergebnis über die zentrale Engine
 * (lib/score.ts — Skills 30 / Trust 20 / Verfügbarkeit 15 / Budget 15 /
 * Zuverlässigkeit 10 / Sprache & Region 10), harte Ausschlüsse deckeln
 * auf 30. So bleibt die öffentliche Demo jederzeit funktionsfähig; die
 * Antwort ist ehrlich als Schätzung gekennzeichnet (source: "rule-based").
 */
function ruleBasedMatch(profile: AiProfile, jobText: string): MatchResult {
  const text = jobText.toLowerCase();
  const caps: string[] = [];

  const skillHit = (name: string) => {
    const n = name.toLowerCase();
    return (
      text.includes(n) ||
      text.includes(n.split("/")[0].trim()) ||
      text.includes(n.replace(".js", ""))
    );
  };
  const matched = profile.skills.filter((s) => skillHit(s.name));
  const missing = profile.skills.filter((s) => !skillHit(s.name));
  const skillsValue =
    profile.skills.length > 0
      ? Math.round((matched.length / profile.skills.length) * 100)
      : 0;

  const rateMatch = jobText.match(/€\s?(\d{3,4})|(\d{3,4})\s?€/);
  const offered = rateMatch ? Number(rateMatch[1] ?? rateMatch[2]) : null;
  const floor = profile.minRateDay ?? profile.rateDay;
  let budgetValue = 60; // kein Satz genannt → neutral
  if (offered && profile.rateDay) {
    budgetValue =
      offered >= profile.rateDay
        ? 100
        : Math.round((offered / profile.rateDay) * 100);
    if (floor && offered < floor) {
      caps.push("The offered day rate is below your minimum — score capped.");
    }
  }

  const months: Record<string, number> = {
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
    july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
    januar: 1, februar: 2, märz: 3, juni: 6, juli: 7, oktober: 10, dezember: 12,
  };
  const availMonth = Object.keys(months).find((m) =>
    profile.availability.toLowerCase().includes(m),
  );
  const jobMonth = Object.keys(months).find((m) => text.includes(m));
  let availabilityValue = 70;
  if (jobMonth) {
    if (availMonth && months[jobMonth] < months[availMonth]) {
      caps.push("The project starts before your availability — score capped.");
      availabilityValue = 20;
    } else {
      availabilityValue = 95;
    }
  }

  const industryHit = profile.industries.some((i) =>
    text.includes(i.toLowerCase()),
  );

  const onSiteRequired =
    /(on-site|onsite|vor ort|presence required)/.test(text) &&
    !text.includes("remote");
  if (profile.remote === "remote" && onSiteRequired) {
    caps.push("The post requires on-site presence; your profile says remote only — score capped.");
  }
  const localeValue = onSiteRequired
    ? 45
    : text.includes("hybrid")
      ? 70
      : text.includes("remote")
        ? 92
        : 70;

  const breakdown = buildBreakdown(
    {
      skills: skillsValue,
      trust: industryHit ? 90 : 55,
      availability: availabilityValue,
      budget: budgetValue,
      reliability: 75, // neutraler Basiswert — Verhaltensdaten entstehen erst über Zeit
      locale: localeValue,
    },
    { cap: caps.length > 0 ? 30 : undefined },
  );

  const strengths = matched
    .slice(0, 4)
    .map((s) => `${s.name} appears in the post and in your profile`);
  if (industryHit) {
    strengths.push(
      `Industry match: ${profile.industries.find((i) => text.includes(i.toLowerCase()))}`,
    );
  }
  const gaps = missing.slice(0, 3).map((s) => `${s.name} is not mentioned in the post`);
  if (!offered) gaps.push("No day rate stated in the post");
  if (text.includes("hybrid")) {
    gaps.push("Hybrid model — your profile says remote only");
  }

  const reason =
    matched.length > 0
      ? `Estimate: ${matched.map((s) => s.name).slice(0, 3).join(", ")} from your profile appear in the post${industryHit ? ", and the industry fits" : ""}.`
      : "Estimate: little overlap between the post and your profile skills.";

  return { score: breakdown.total, reason, strengths, gaps, caps, breakdown };
}

export async function POST(req: Request) {
  // Diese Route bedient auch die öffentliche Live-Demo – deshalb Rate-Limit.
  if (!rateLimit(clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Demo limit reached. Please wait a few minutes and try again.",
      },
      { status: 429 },
    );
  }

  let payload: { profile?: AiProfile; jobText?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const jobText = (payload.jobText ?? "").trim();
  const profile = payload.profile;
  if (!profile || !Array.isArray(profile.skills)) {
    return NextResponse.json(
      { ok: false, error: "A valid profile is missing." },
      { status: 400 },
    );
  }
  if (jobText.length < 60) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please paste a complete job post (min. 60 characters).",
      },
      { status: 400 },
    );
  }
  if (jobText.length > 8_000) {
    return NextResponse.json(
      { ok: false, error: "The job post is too long (max. 8,000 characters)." },
      { status: 400 },
    );
  }

  const user = `FREELANCER-PROFIL (JSON):\n${JSON.stringify(profile)}\n\nAUSSCHREIBUNG:\n${jobText}`;

  try {
    const raw = await callClaude({
      model: MODEL_FAST,
      system: SYSTEM,
      user,
      maxTokens: 1024,
    });
    const parsed = extractJson<
      Partial<MatchResult> & {
        parts?: Partial<Record<ScoreComponentKey, number>>;
      }
    >(raw);
    const caps = Array.isArray(parsed.caps)
      ? parsed.caps.filter((s) => typeof s === "string")
      : [];
    // Komponenten kommen von Claude, das Gesamtergebnis rechnet die
    // zentrale Engine — so sind KI- und Regel-Strecke identisch aufgebaut.
    const breakdown = parsed.parts
      ? buildBreakdown(
          {
            skills: parsed.parts.skills ?? 0,
            trust: parsed.parts.trust ?? 0,
            availability: parsed.parts.availability ?? 0,
            budget: parsed.parts.budget ?? 0,
            reliability: parsed.parts.reliability ?? 0,
            locale: parsed.parts.locale ?? 0,
          },
          { cap: caps.length > 0 ? 30 : undefined },
        )
      : undefined;
    const result: MatchResult = {
      score: breakdown
        ? breakdown.total
        : typeof parsed.score === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.score)))
          : 0,
      reason: typeof parsed.reason === "string" ? parsed.reason : "",
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.filter((s) => typeof s === "string")
        : [],
      gaps: Array.isArray(parsed.gaps)
        ? parsed.gaps.filter((s) => typeof s === "string")
        : [],
      caps,
      breakdown,
    };
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    if (err instanceof ClaudeError) {
      // Kein API-Key konfiguriert → regelbasierte Schätzung statt Fehler,
      // damit die Demo jederzeit funktioniert (ehrlich gekennzeichnet).
      if (err.status === 503) {
        return NextResponse.json({
          ok: true,
          result: ruleBasedMatch(profile, jobText),
          source: "rule-based",
        });
      }
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status },
      );
    }
    console.error("[match]", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error while matching." },
      { status: 500 },
    );
  }
}
