import { NextResponse } from "next/server";
import {
  ClaudeError,
  MODEL_STRONG,
  callClaude,
  clientIp,
  getApiKey,
  rateLimit,
} from "@/lib/anthropic";
import type { AiProfile } from "@/lib/ai";
import { extractSkillsFromText } from "@/lib/profiles";

export const runtime = "nodejs";
export const maxDuration = 45;

const SYSTEM = `You write a freelancer's application to a concrete job post (in English, unless the job post is clearly in German — then write in German).

Tone and style:
- Personal, confident, concrete. Connect real details from the profile with real requirements from the job post (named technologies, task, industry).
- NO boilerplate: forbidden phrases include "I hereby apply", "I read with great interest", "your exciting challenge", "I would be delighted to hear from you".
- Invent nothing: only use facts from the profile (skills, years, rate, availability, working model, links).

Structure (120–180 words):
1. Short greeting ("Dear Sir or Madam,").
2. Paragraph 1: professional fit — with one concrete piece of evidence from the profile (stack, experience, similar project), tied to the task in the job post.
3. Paragraph 2: frame conditions from the profile — availability, working model/location, day rate.
4. An invitation to a short call in one sentence.
5. Sign-off with the name from the profile; below it contact/GitHub/references, only if present in the profile.

Reply with the application text only — no subject line, no explanation, no quotation marks around the text.`;

/**
 * Regelbasierter Bewerbungs-Entwurf (v1): dieselben Regeln wie der
 * KI-Prompt oben — persönliche Ansprache, konkrete Profil-Fakten,
 * keine Floskeln, nichts erfunden. Sprache folgt der Ausschreibung.
 */
function ruleBasedDraft(profile: AiProfile, jobText: string): string {
  const germanMarkers =
    jobText.match(/\b(der|die|und|für|mit|gesucht|erfahrung|kenntnisse|aufgaben)\b/gi)
      ?.length ?? 0;
  const de = germanMarkers >= 3;

  const titleLine =
    jobText
      .split("\n")
      .map((l) => l.replace(/^#+\s*/, "").trim())
      .find((l) => l.length >= 8) ?? "";
  const title = titleLine.slice(0, 110);

  const jobSkills = extractSkillsFromText(jobText);
  const norm = (s: string) =>
    s.toLowerCase().replace(/\.js$/, "").replace(/[^a-z0-9+#]/g, "");
  const matched = profile.skills.filter((s) =>
    jobSkills.some((j) => norm(j) === norm(s.name)),
  );
  const fitSkills = (matched.length > 0 ? matched : profile.skills).slice(0, 4);
  const skillText = fitSkills
    .map((s) =>
      s.years != null
        ? `${s.name} (${s.years} ${de ? "Jahre" : "years"})`
        : s.name,
    )
    .join(", ");

  const frame: string[] = [];
  if (profile.availability) {
    frame.push(
      de
        ? profile.availability === "now"
          ? "Verfügbar ab sofort"
          : `Verfügbar ${profile.availability.replace(/^from /, "ab ")}`
        : profile.availability === "now"
          ? "Available now"
          : `Available ${profile.availability}`,
    );
  }
  if (profile.remote === "remote") {
    frame.push(de ? "100 % remote" : "100% remote");
  } else if (profile.remote === "hybrid") {
    frame.push(de ? "remote, hybrid möglich" : "remote, hybrid possible");
  }
  if (profile.location) frame.push(profile.location);
  if (profile.rateDay) {
    frame.push(
      de ? `Tagessatz ${profile.rateDay} €` : `Day rate €${profile.rateDay}`,
    );
  }

  const name = profile.name ?? "";
  const contact = profile.contact ?? "";

  if (de) {
    return [
      "Guten Tag,",
      "",
      title
        ? `für Ihre Ausschreibung „${title}" bringe ich die passende Erfahrung mit: ${skillText}. Damit decke ich die zentralen Anforderungen Ihres Projekts ab.`
        : `für Ihr Projekt bringe ich die passende Erfahrung mit: ${skillText}. Damit decke ich die zentralen Anforderungen ab.`,
      "",
      frame.length > 0 ? `Rahmen: ${frame.join(" · ")}.` : "",
      "",
      "Gern stelle ich mich und meine Arbeitsweise in einem kurzen Gespräch vor.",
      "",
      "Mit freundlichen Grüßen",
      name,
      contact,
    ]
      .filter((l) => l !== "" || true)
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  return [
    "Dear Sir or Madam,",
    "",
    title
      ? `for your posting "${title}" I bring exactly the relevant experience: ${skillText}. That covers the core requirements of your project.`
      : `for your project I bring the relevant experience: ${skillText}. That covers the core requirements.`,
    "",
    frame.length > 0 ? `Frame: ${frame.join(" · ")}.` : "",
    "",
    "I would be glad to introduce myself and how I work in a short call.",
    "",
    "Kind regards",
    name,
    contact,
  ]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function POST(req: Request) {
  if (!rateLimit(clientIp(req), 15, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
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
  if (jobText.length < 60 || jobText.length > 8_000) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please provide a complete job post (60–8,000 characters).",
      },
      { status: 400 },
    );
  }

  const user = `FREELANCER-PROFIL (JSON):\n${JSON.stringify(profile)}\n\nAUSSCHREIBUNG:\n${jobText}`;

  // Ohne ANTHROPIC_API_KEY auf dem Server: regelbasierter Entwurf
  // (v1) statt Fehler — ehrlich als „rule-based" gekennzeichnet,
  // gebaut nur aus echten Profil-Fakten (nichts erfunden), gleiche
  // Struktur wie der KI-Entwurf. Der Nutzer prüft und sendet selbst.
  if (!getApiKey()) {
    return NextResponse.json({
      ok: true,
      draft: ruleBasedDraft(profile, jobText),
      source: "rule-based",
    });
  }

  try {
    const draft = await callClaude({
      model: MODEL_STRONG,
      system: SYSTEM,
      user,
      maxTokens: 700,
      timeoutMs: 40_000,
    });
    return NextResponse.json({ ok: true, draft, source: "ki" });
  } catch (err) {
    if (err instanceof ClaudeError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status },
      );
    }
    console.error("[draft]", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error while creating the draft." },
      { status: 500 },
    );
  }
}
