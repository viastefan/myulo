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

const SYSTEM = `Du schreibst die Bewerbung eines Freelancers auf eine konkrete Projektausschreibung (deutsch).

Ton und Stil:
- Persönlich, selbstbewusst, konkret. Verknüpfe echte Details aus dem Profil mit echten Anforderungen aus der Ausschreibung (genannte Technologien, Aufgabe, Branche).
- KEIN Baustein-Deutsch: verboten sind u. a. "Hiermit bewerbe ich mich", "mit großem Interesse habe ich gelesen", "Ihre spannende Herausforderung", "ich würde mich freuen, von Ihnen zu hören".
- Erfinde nichts dazu: nur Fakten aus dem Profil verwenden (Skills, Jahre, Satz, Verfügbarkeit, Arbeitsmodell, Links).

Struktur (120–180 Wörter):
1. Kurze Anrede ("Guten Tag,").
2. Absatz 1: fachliche Passung – mit einem konkreten Beleg aus dem Profil (Stack, Erfahrung, ähnliches Projekt), bezogen auf die Aufgabe in der Ausschreibung.
3. Absatz 2: Rahmenbedingungen aus dem Profil – Verfügbarkeit, Arbeitsmodell/Standort, Tagessatz.
4. Einladung zu einem kurzen Gespräch in einem Satz.
5. Grußformel mit dem Namen aus dem Profil; darunter Kontakt/GitHub/Referenzen, nur wenn im Profil vorhanden.

Antworte nur mit dem Bewerbungstext selbst – ohne Betreff, ohne Erklärung, ohne Anführungszeichen um den Text.`;

export async function POST(req: Request) {
  if (!rateLimit(clientIp(req), 15, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Zu viele Anfragen. Bitte warte kurz." },
      { status: 429 },
    );
  }

  let payload: { profile?: AiProfile; jobText?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Ungültige Anfrage." },
      { status: 400 },
    );
  }

  const jobText = (payload.jobText ?? "").trim();
  const profile = payload.profile;
  if (!profile || !Array.isArray(profile.skills)) {
    return NextResponse.json(
      { ok: false, error: "Es fehlt ein gültiges Profil." },
      { status: 400 },
    );
  }
  if (jobText.length < 60 || jobText.length > 8_000) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Bitte übergib eine vollständige Ausschreibung (60–8.000 Zeichen).",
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
      { ok: false, error: "Unerwarteter Fehler beim Erstellen des Entwurfs." },
      { status: 500 },
    );
  }
}
