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
3. Calculate the score 0–100 with this weighting: skills 40%, rate fit 25%, timing (start/runtime) 20%, industry & project history 15%.

Reply EXCLUSIVELY with a JSON object:
{"score":87,"reason":"One short English sentence on why it fits (or not).","strengths":["Bullet point"],"gaps":["Bullet point"],"caps":["Hard exclusion, if it capped the score"]}
Rules: strengths and gaps 2–4 short English bullet points each. caps is an empty array if no hard exclusion applied. No text outside the JSON.`;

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
    const parsed = extractJson<Partial<MatchResult>>(raw);
    const result: MatchResult = {
      score:
        typeof parsed.score === "number"
          ? Math.max(0, Math.min(100, Math.round(parsed.score)))
          : 0,
      reason: typeof parsed.reason === "string" ? parsed.reason : "",
      strengths: Array.isArray(parsed.strengths)
        ? parsed.strengths.filter((s) => typeof s === "string")
        : [],
      gaps: Array.isArray(parsed.gaps)
        ? parsed.gaps.filter((s) => typeof s === "string")
        : [],
      caps: Array.isArray(parsed.caps)
        ? parsed.caps.filter((s) => typeof s === "string")
        : [],
    };
    return NextResponse.json({ ok: true, result });
  } catch (err) {
    if (err instanceof ClaudeError) {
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
