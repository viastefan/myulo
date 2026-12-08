import { NextResponse } from "next/server";
import {
  ClaudeError,
  MODEL_FAST,
  callClaude,
  clientIp,
  extractJson,
  rateLimit,
} from "@/lib/anthropic";
import type { AiProfile } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 30;

const SYSTEM = `You extract a structured profile from a freelancer CV or profile text.
Reply EXCLUSIVELY with a JSON object in exactly this shape:
{"skills":[{"name":"React","years":7}],"rateDay":800,"location":"Munich","remote":"remote","industries":["FinTech"],"availability":"from January 2027"}
Rules:
- skills: all detectable skills, years = estimated years of experience as a number or null.
- rateDay: day rate in EUR as a number. If only an hourly rate is given, multiply by 8. If no rate is given: null.
- remote: "remote", "hybrid" or "onsite" — empty string if not detectable.
- availability: short English free text (e.g. "now", "from February 1, 2027"), empty if unknown.
- industries: industries as English terms, empty array if none detectable.
- location: place of residence/work or empty string.
No text outside the JSON, no explanation.`;

export async function POST(req: Request) {
  if (!rateLimit(clientIp(req), 15, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }

  let payload: { text?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const text = (payload.text ?? "").trim();
  if (text.length < 40) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please paste a slightly more detailed CV or profile text (min. 40 characters).",
      },
      { status: 400 },
    );
  }
  if (text.length > 12_000) {
    return NextResponse.json(
      { ok: false, error: "The text is too long (max. 12,000 characters)." },
      { status: 400 },
    );
  }

  try {
    const raw = await callClaude({
      model: MODEL_FAST,
      system: SYSTEM,
      user: text,
      maxTokens: 1536,
    });
    const parsed = extractJson<Partial<AiProfile>>(raw);
    const profile: AiProfile = {
      skills: Array.isArray(parsed.skills)
        ? parsed.skills
            .filter((s) => s && typeof s.name === "string")
            .map((s) => ({
              name: s.name,
              years: typeof s.years === "number" ? s.years : null,
            }))
        : [],
      rateDay: typeof parsed.rateDay === "number" ? parsed.rateDay : null,
      location: typeof parsed.location === "string" ? parsed.location : "",
      remote: typeof parsed.remote === "string" ? parsed.remote : "",
      industries: Array.isArray(parsed.industries)
        ? parsed.industries.filter((i) => typeof i === "string")
        : [],
      availability:
        typeof parsed.availability === "string" ? parsed.availability : "",
    };
    return NextResponse.json({ ok: true, profile });
  } catch (err) {
    if (err instanceof ClaudeError) {
      return NextResponse.json(
        { ok: false, error: err.message },
        { status: err.status },
      );
    }
    console.error("[profile-parse]", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error while evaluating." },
      { status: 500 },
    );
  }
}
