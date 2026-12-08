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

const SYSTEM = `Du bist die Matching-Engine von Myulo. Du bewertest, wie gut eine Projektausschreibung zu einem Freelancer-Profil passt.

Vorgehen:
1. Zerlege die Ausschreibung in: geforderte Skills, Tagessatz/Budget, Starttermin, Laufzeit, Ort und Arbeitsmodell (remote/hybrid/vor Ort), Branche.
2. Prüfe HARTE AUSSCHLÜSSE. Trifft einer zu, darf der Score HÖCHSTENS 30 betragen:
   - Die Ausschreibung verlangt Präsenz vor Ort, aber das Profil sagt "nur remote" (remote: "remote") oder der Ort liegt außerhalb des Radius (radiusKm) um den Profil-Standort.
   - Der Projektstart liegt vor der Verfügbarkeit des Freelancers.
   - Der angebotene Tagessatz liegt unter dem Mindest-Tagessatz des Profils (minRateDay, sonst rateDay).
   - Die Ausschreibung widerspricht einem Punkt aus "exclusions" des Profils.
3. Berechne den Score 0–100 mit dieser Gewichtung: Skills 40 %, Satz-Fit 25 %, Timing (Start/Laufzeit) 20 %, Branche & Projekthistorie 15 %.

Antworte AUSSCHLIESSLICH mit einem JSON-Objekt:
{"score":87,"reason":"Ein kurzer deutscher Satz, warum es (nicht) passt.","strengths":["Stichpunkt"],"gaps":["Stichpunkt"],"caps":["Harter Ausschluss, falls er den Score gedeckelt hat"]}
Regeln: strengths und gaps je 2–4 kurze deutsche Stichpunkte. caps ist ein leeres Array, wenn kein harter Ausschluss griff. Kein Text außerhalb des JSON.`;

export async function POST(req: Request) {
  // Diese Route bedient auch die öffentliche Live-Demo – deshalb Rate-Limit.
  if (!rateLimit(clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Demo-Limit erreicht. Bitte warte ein paar Minuten und versuch es dann erneut.",
      },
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
  if (jobText.length < 60) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Bitte füge eine vollständige Ausschreibung ein (mind. 60 Zeichen).",
      },
      { status: 400 },
    );
  }
  if (jobText.length > 8_000) {
    return NextResponse.json(
      { ok: false, error: "Die Ausschreibung ist zu lang (max. 8.000 Zeichen)." },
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
      { ok: false, error: "Unerwarteter Fehler beim Matching." },
      { status: 500 },
    );
  }
}
