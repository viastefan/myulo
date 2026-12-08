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

const SYSTEM = `Du extrahierst aus einem Freelancer-Lebenslauf oder Profiltext ein strukturiertes Profil.
Antworte AUSSCHLIESSLICH mit einem JSON-Objekt in genau dieser Form:
{"skills":[{"name":"React","years":7}],"rateDay":800,"location":"München","remote":"remote","industries":["FinTech"],"availability":"ab Januar 2027"}
Regeln:
- skills: alle erkennbaren Fähigkeiten, years = geschätzte Erfahrungsjahre als Zahl oder null.
- rateDay: Tagessatz in EUR als Zahl. Wenn nur ein Stundensatz genannt ist, rechne × 8. Wenn kein Satz genannt ist: null.
- remote: "remote", "hybrid" oder "onsite" – leerer String, wenn nicht erkennbar.
- availability: kurzer deutscher Freitext (z. B. "sofort", "ab 1. Februar 2027"), leer wenn unbekannt.
- industries: Branchen als deutsche Begriffe, leeres Array wenn keine erkennbar.
- location: Wohn-/Arbeitsort oder leerer String.
Kein Text außerhalb des JSON, keine Erklärung.`;

export async function POST(req: Request) {
  if (!rateLimit(clientIp(req), 15, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Zu viele Anfragen. Bitte warte kurz." },
      { status: 429 },
    );
  }

  let payload: { text?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ungültige Anfrage." },
      { status: 400 },
    );
  }

  const text = (payload.text ?? "").trim();
  if (text.length < 40) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Bitte füge einen etwas ausführlicheren CV- oder Profiltext ein (mind. 40 Zeichen).",
      },
      { status: 400 },
    );
  }
  if (text.length > 12_000) {
    return NextResponse.json(
      { ok: false, error: "Der Text ist zu lang (max. 12.000 Zeichen)." },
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
      { ok: false, error: "Unerwarteter Fehler beim Auswerten." },
      { status: 500 },
    );
  }
}
