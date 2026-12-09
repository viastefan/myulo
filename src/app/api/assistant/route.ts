import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  ClaudeError,
  MODEL_FAST,
  callClaude,
  clientIp,
  getApiKey,
  rateLimit,
} from "@/lib/anthropic";
import { loadAlertStore } from "@/lib/alerts";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  type Match,
} from "@/lib/data";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Die flache KI-Eingabeleiste unten im Dashboard: Der Nutzer sagt in
 * einem Satz, was er braucht — Claude antwortet auf Basis der
 * Dashboard-Daten. Ohne ANTHROPIC_API_KEY antwortet eine regelbasierte
 * Auswertung derselben Daten, ehrlich als solche gekennzeichnet
 * (source: "rule-based") — kein Fake-Chat.
 */

const eur = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function matchLine(m: Match): string {
  return `“${m.title}” (${m.platform}, ${m.score}%)`;
}

function ruleBasedAnswer(prompt: string, matches: Match[]): string {
  const q = prompt.toLowerCase();
  const top = [...matches].sort((a, b) => b.score - a.score);
  const topLine =
    top.length > 0
      ? `Your strongest match right now: ${matchLine(top[0])} — ${top[0].reason}`
      : "No matches yet — connect your platform alerts and the first projects will land here.";

  // Skill-/Stichwort-Suche in den Matches
  const skillWords = [
    "react", "next", "typescript", "node", "angular", "vue", "design",
    "frontend", "fullstack", "backend",
  ];
  const skill = skillWords.find((w) => q.includes(w));
  if (skill) {
    const hits = top.filter((m) =>
      `${m.title} ${m.reason} ${m.jobText}`.toLowerCase().includes(skill),
    );
    if (hits.length > 0) {
      return `${hits.length} ${hits.length === 1 ? "match fits" : "matches fit"} “${skill}”: ${hits.map(matchLine).join(" · ")}. Find them under Matches — inside your guardrails, the agent sends the applications for you.`;
    }
    return `No current match mentions “${skill}”. ${topLine}`;
  }

  if (q.includes("draft") || q.includes("application") || q.includes("bewerb")) {
    const ready = demoApplications.filter((a) => a.status === "Draft ready");
    const sent = demoApplications.filter((a) => a.status === "Sent").length;
    const replies = demoApplications.filter(
      (a) => a.status === "Reply received",
    ).length;
    return `${ready.length} draft${ready.length === 1 ? " is" : "s are"} ready (${ready.map((a) => `“${a.project}”`).join(", ")}), ${sent} sent, ${replies} with a reply. In automatic mode the agent sends inside your guardrails; in approval mode drafts wait for you.`;
  }

  if (q.includes("earn") || q.includes("money") || q.includes("revenue") || q.includes("€")) {
    return `This month: ${eur.format(demoEarnings.currentMonth)} (demo data), ${eur.format(demoEarnings.outstanding)} outstanding across ${demoEarnings.outstandingCount} open items. Details under Earnings.`;
  }

  if (q.includes("platform") || q.includes("connect")) {
    return `19 of 48 platforms are actively connected — via your own project alerts or an official API, never via scraping and never with your platform passwords. Manage them under Platforms.`;
  }

  if (q.includes("best") || q.includes("top") || q.includes("match")) {
    return `${topLine} In total, ${matches.length} matches are in your view today.`;
  }

  return `Here is what I can do with your dashboard: find matches by skill (try “React projects”), summarise your drafts and applications, your earnings, or your platform connections. ${topLine}`;
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  if (!rateLimit(clientIp(req), 20, 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests — please wait a moment." },
      { status: 429 },
    );
  }

  let payload: { prompt?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const prompt = (payload.prompt ?? "").trim();
  if (prompt.length < 3 || prompt.length > 500) {
    return NextResponse.json(
      { ok: false, error: "Please write a short sentence — what do you need?" },
      { status: 400 },
    );
  }

  const store = await loadAlertStore(user.email);
  const matches = [...store.matches, ...demoMatches];

  // Ohne Key: regelbasierte Antwort aus denselben Daten, ehrlich markiert.
  if (!getApiKey()) {
    return NextResponse.json({
      ok: true,
      answer: ruleBasedAnswer(prompt, matches),
      source: "rule-based",
    });
  }

  const context = [
    `Matches in the user's view (title, platform, score, status):`,
    ...matches.map(
      (m) => `- ${m.title} · ${m.platform} · ${m.score}% · ${m.status} · ${m.reason}`,
    ),
    `Applications: ${demoApplications.map((a) => `${a.project} (${a.status})`).join("; ")}`,
    `Earnings (demo data): this month ${eur.format(demoEarnings.currentMonth)}, outstanding ${eur.format(demoEarnings.outstanding)}.`,
    `Platforms: 19 of 48 actively connected via the user's own alerts or official APIs.`,
  ].join("\n");

  try {
    const answer = await callClaude({
      model: MODEL_FAST,
      system: `You are Claude inside the Myulo dashboard. The user tells you in one sentence what they need — you answer briefly and concretely from the dashboard data below, or state the action you have prepared. Rules: English only, at most 3 short sentences, no invented projects or numbers (use only the data given), and remember: the agent applies inside the user's guardrails (minimum score, daily limit) unless approval mode is on — then drafts wait for approval. If the data does not cover the request, say so and name what you can do instead.\n\nDashboard data:\n${context}`,
      user: prompt,
      maxTokens: 400,
    });
    return NextResponse.json({ ok: true, answer: answer.trim(), source: "claude" });
  } catch (err) {
    if (err instanceof ClaudeError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status },
      );
    }
    return NextResponse.json(
      { ok: false, error: "That didn't work just now. Please try again." },
      { status: 500 },
    );
  }
}
