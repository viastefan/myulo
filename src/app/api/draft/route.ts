import { NextResponse } from "next/server";
import {
  ClaudeError,
  MODEL_STRONG,
  callClaude,
  clientIp,
  rateLimit,
} from "@/lib/anthropic";
import type { AiProfile } from "@/lib/ai";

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

  try {
    const draft = await callClaude({
      model: MODEL_STRONG,
      system: SYSTEM,
      user,
      maxTokens: 700,
      timeoutMs: 40_000,
    });
    return NextResponse.json({ ok: true, draft });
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
