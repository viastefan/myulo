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
import { loadAgentSettings } from "@/lib/agent";
import {
  allApplications,
  allJobs,
  directJobToMatch,
  loadMarketStore,
} from "@/lib/market";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  type Match,
} from "@/lib/data";
import { demoMarketFreelancer } from "@/lib/score";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Der App-Chat (Orchestration-Zentrale): Der Nutzer sagt in einem Satz,
 * was er braucht — die Antwort kommt auf Basis seines Profils, seiner
 * aktuellen Matches und seiner Agent-Leitplanken. Mit ANTHROPIC_API_KEY
 * antwortet Claude (mehrstufig, mit Verlauf); ohne Key antwortet eine
 * regelbasierte Auswertung derselben Daten, ehrlich als solche
 * gekennzeichnet (source: "rule-based") — kein Fake-Chat.
 * Die Antwort trägt zusätzlich die IDs der Projekte, auf die sie sich
 * bezieht (matchIds), damit der Chat sie als Karten einbetten kann.
 */

const eur = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

function matchLine(m: Match): string {
  return `“${m.title}” (${m.platform}, ${m.score}%)`;
}

const SKILL_WORDS = [
  "react", "next", "typescript", "node", "angular", "vue", "design",
  "frontend", "fullstack", "backend",
];

/** Welche Matches meint die Frage? Stichwort-Treffer zuerst, bei
 *  „best/top" der stärkste Match — der Chat bettet sie als Karten ein. */
function relevantMatchIds(prompt: string, matches: Match[]): string[] {
  const q = prompt.toLowerCase();
  const sorted = [...matches].sort((a, b) => b.score - a.score);
  const skill = SKILL_WORDS.find((w) => q.includes(w));
  if (skill) {
    const hits = sorted.filter((m) =>
      `${m.title} ${m.reason} ${m.jobText} ${(m.skills ?? []).join(" ")}`
        .toLowerCase()
        .includes(skill),
    );
    if (hits.length > 0) return hits.slice(0, 3).map((m) => m.id);
  }
  const named = sorted.filter((m) =>
    q.includes(m.title.toLowerCase().slice(0, 14)),
  );
  if (named.length > 0) return named.slice(0, 3).map((m) => m.id);
  if (
    q.includes("best") || q.includes("top") || q.includes("match") ||
    q.includes("projekt") || q.includes("project") || q.includes("neu")
  ) {
    return sorted.slice(0, 3).map((m) => m.id);
  }
  return [];
}

/**
 * Regelbasierte Antwort — strikt nach der Demo-Politik: Aussagen über
 * Matches, Bewerbungen und Einnahmen beziehen sich auf die ECHTEN
 * Daten des Nutzers. Beispiel-/Demo-Daten werden nur herangezogen,
 * wenn es keine echten gibt — und dann ausdrücklich als Beispiele
 * benannt, nie als echte Matches/Bewerbungen/Einnahmen ausgegeben.
 */
function ruleBasedAnswer(
  prompt: string,
  realMatches: Match[],
  exampleMatches: Match[],
  ownApplications: { jobTitle: string }[],
): string {
  const q = prompt.toLowerCase();
  const top = [...realMatches].sort((a, b) => b.score - a.score);
  const topLine =
    top.length > 0
      ? `Your strongest match right now: ${matchLine(top[0])} — ${top[0].reason}`
      : "No real matches yet — connect your platform alerts and the first projects will land here.";

  const skill = SKILL_WORDS.find((w) => q.includes(w));
  if (skill) {
    const hits = top.filter((m) =>
      `${m.title} ${m.reason} ${m.jobText}`.toLowerCase().includes(skill),
    );
    if (hits.length > 0) {
      return `${hits.length} ${hits.length === 1 ? "match fits" : "matches fit"} “${skill}”: ${hits.map(matchLine).join(" · ")}. Tap a project below and I will explain why it fits — inside your guardrails, the agent sends the applications for you.`;
    }
    const exampleHits = exampleMatches.filter((m) =>
      `${m.title} ${m.reason} ${m.jobText}`.toLowerCase().includes(skill),
    );
    if (exampleHits.length > 0) {
      return `No real match mentions “${skill}” yet. As an example of how a match looks (demo data, not a real project): ${exampleHits.map(matchLine).join(" · ")}.`;
    }
    return `No current match mentions “${skill}”. ${topLine}`;
  }

  if (q.includes("draft") || q.includes("application") || q.includes("bewerb")) {
    if (ownApplications.length > 0) {
      return `You have ${ownApplications.length} real application${ownApplications.length === 1 ? "" : "s"}: ${ownApplications.map((a) => `“${a.jobTitle}”`).join(", ")} — all sent. Drafts the agent prepares will wait for your approval unless automatic mode is on.`;
    }
    return `You have no real applications yet — nothing sent, no drafts waiting. The sample applications elsewhere in the app are demo examples, not yours.`;
  }

  if (q.includes("earn") || q.includes("money") || q.includes("revenue") || q.includes("€") || q.includes("einnahmen") || q.includes("verdien")) {
    return `No real earnings recorded yet. Example figures (demo data): ${eur.format(demoEarnings.currentMonth)} this month, ${eur.format(demoEarnings.outstanding)} outstanding across ${demoEarnings.outstandingCount} open items — that's what the earnings view will look like once real projects run through Myulo. Details under Earnings.`;
  }

  if (q.includes("platform") || q.includes("connect") || q.includes("plattform")) {
    return `Platforms connect via your own project alerts or an official API — never via scraping and never with your platform passwords. Manage the connections under Platforms.`;
  }

  if (q.includes("best") || q.includes("top") || q.includes("match") || q.includes("projekt") || q.includes("project") || q.includes("neu")) {
    if (top.length > 0) {
      return `${topLine} In total, ${realMatches.length} real matches are in your view today — tap one below and I will walk you through it.`;
    }
    if (exampleMatches.length > 0) {
      const example = [...exampleMatches].sort((a, b) => b.score - a.score)[0];
      return `${topLine} To show how a scored match looks, here is an example (demo data, not a real project): ${matchLine(example)} — ${example.reason}`;
    }
    return topLine;
  }

  return `Here is what I can do in this chat: find matches by skill (try “React projects”), explain any project below in detail, prepare application drafts, summarise your applications and earnings, or check your platform connections. ${topLine}`;
}

type ChatTurn = { role: "user" | "assistant"; content: string };

function sanitizeHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ChatTurn[] = [];
  for (const item of raw.slice(-8)) {
    if (
      item &&
      typeof item === "object" &&
      ((item as ChatTurn).role === "user" ||
        (item as ChatTurn).role === "assistant") &&
      typeof (item as ChatTurn).content === "string"
    ) {
      const content = (item as ChatTurn).content.trim().slice(0, 1000);
      if (content) turns.push({ role: (item as ChatTurn).role, content });
    }
  }
  // Der Verlauf muss mit einem User-Turn beginnen (API-Vorgabe).
  while (turns.length > 0 && turns[0].role !== "user") turns.shift();
  return turns;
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

  let payload: { prompt?: string; history?: unknown };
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
  const history = sanitizeHistory(payload.history);

  const store = await loadAlertStore(user.email);
  // Demo-Politik (wie Dashboard + Claude-API): Echte Matches = eigene
  // Alert-Treffer + offene Direkt-Jobs echter Clients. Seed-Jobs und
  // Demo-Matches sind BEISPIELE — sie stehen getrennt in exampleMatches,
  // werden im Kontext ausdrücklich als Demo markiert und nie als
  // Karten (matchIds) eingebettet.
  const market = await loadMarketStore();
  const email = user.email.trim().toLowerCase();
  const appliedJobIds = new Set(
    allApplications(market)
      .filter((a) => a.freelancerEmail === email)
      .map((a) => a.jobId),
  );
  const openJobs = allJobs(market).filter(
    (j) => j.status === "open" && j.clientEmail !== email,
  );
  const realMatches = [
    ...store.matches,
    ...openJobs
      .filter((j) => !j.seed)
      .map((j) => directJobToMatch(j, appliedJobIds)),
  ];
  const exampleMatches = [
    ...openJobs
      .filter((j) => j.seed)
      .map((j) => directJobToMatch(j, appliedJobIds)),
    ...demoMatches,
  ];
  const ownApplications = allApplications(market).filter(
    (a) => a.freelancerEmail === email && !a.seed,
  );
  // Eingebettete Karten nur aus echten Matches.
  const matchIds = relevantMatchIds(prompt, realMatches);

  // Ohne Key: regelbasierte Antwort aus denselben Daten, ehrlich markiert.
  if (!getApiKey()) {
    return NextResponse.json({
      ok: true,
      answer: ruleBasedAnswer(prompt, realMatches, exampleMatches, ownApplications),
      source: "rule-based",
      matchIds,
    });
  }

  const agent = await loadAgentSettings(user.email);
  const profile = demoMarketFreelancer;
  const context = [
    `User: ${user.name} (freelancer).`,
    `Profile (demo profile data): skills ${profile.skills.join(", ")}; day rate €${profile.rateDay}; ${profile.verifiedProjects} verified projects; ${profile.verifiedYears} years of experience; response rate ${Math.round(profile.responseRate * 100)}%.`,
    `Agent guardrails: ${agent.enabled ? "active" : "paused"}, minimum score ${agent.minScore}%, daily limit ${agent.dailyLimit} applications, mode: ${agent.mode === "auto" ? "automatic sending inside the guardrails" : "every draft waits for the user's approval"}.`,
    `Current REAL matches (title · platform · score · status · why it fits):`,
    ...(realMatches.length > 0
      ? realMatches.map(
          (m) => `- ${m.title} · ${m.platform} · ${m.score}% · ${m.status} · ${m.reason}`,
        )
      : [`- none yet`]),
    `EXAMPLE matches (demo data — NOT real projects; if you mention one, explicitly call it an example):`,
    ...exampleMatches
      .slice(0, 6)
      .map(
        (m) => `- ${m.title} · ${m.platform} · ${m.score}% · ${m.status} · ${m.reason}`,
      ),
    `Real applications: ${ownApplications.length > 0 ? ownApplications.map((a) => `${a.jobTitle} (${a.status})`).join("; ") : "none yet"}.`,
    `Sample applications (demo data, examples only — not the user's): ${demoApplications.map((a) => `${a.project} (${a.status})`).join("; ")}`,
    `Earnings: no real earnings recorded. Example figures (demo data): this month ${eur.format(demoEarnings.currentMonth)}, outstanding ${eur.format(demoEarnings.outstanding)}.`,
    `Platforms: 48 platforms can be connected via the user's own alerts or official APIs; the actual connection status lives under Platforms.`,
  ].join("\n");

  try {
    const answer = await callClaude({
      model: MODEL_FAST,
      system: `You are Claude inside Myulo — the user's orchestration chat for freelance projects. Everything happens in this chat: you explain projects, prepare application drafts and report status. Answer briefly and concretely from the data below (at most 4 short sentences, in the language the user writes in). Never invent projects, numbers or facts — use only the data given. Some blocks below are explicitly marked as examples/demo data (example matches, sample applications, example earnings, demo profile): never present them as the user's real projects, applications or earnings — if you mention them, explicitly call them examples. When you discuss a concrete project, name it exactly as listed. Remember the guardrails: the agent only applies at or above the minimum score and within the daily limit; in approval mode every draft waits for the user's approval — say what you have prepared, never claim something was sent when it was not. If the data does not cover the request, say so and name what you can do instead.\n\nData:\n${context}`,
      messages: [...history, { role: "user", content: prompt }],
      maxTokens: 500,
    });
    return NextResponse.json({
      ok: true,
      answer: answer.trim(),
      source: "claude",
      matchIds,
    });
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
