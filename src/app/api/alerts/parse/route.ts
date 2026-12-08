import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore, addAlertMatch } from "@/lib/alerts";
import {
  buildMeta,
  parseAlertEmail,
  scoreAlertRuleBased,
  type ScoredAlert,
} from "@/lib/alert-parse";
import { sampleProfile, type MatchResult } from "@/lib/ai";
import type { Match } from "@/lib/data";

export const runtime = "nodejs";
export const maxDuration = 30;

/**
 * Wertet eine vom Nutzer eingefügte Alert-Mail aus (Phase 1).
 * Voraussetzungen: angemeldet + aktive Einwilligung für das Alert-Modell.
 * Score: zuerst die bestehende KI-Matching-Strecke (/api/match),
 * bei Nicht-Verfügbarkeit der regelbasierte Score (gleiche Gewichtung).
 * Der Parser selbst hängt nicht an der KI.
 */

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Nicht angemeldet." },
      { status: 401 },
    );
  }

  const store = await loadAlertStore(user.email);
  if (!store.consent.active) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Bitte aktiviere zuerst das Alert-Modell mit deiner Einwilligung – ohne sie werten wir keine Mails aus.",
      },
      { status: 403 },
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
          "Bitte füge den vollständigen Text einer Alert-Mail ein (mind. 40 Zeichen).",
      },
      { status: 400 },
    );
  }
  if (text.length > 12_000) {
    return NextResponse.json(
      {
        ok: false,
        error: "Der eingefügte Text ist zu lang (max. 12.000 Zeichen).",
      },
      { status: 400 },
    );
  }

  const parsed = parseAlertEmail(text, sampleProfile);

  // Score: KI-Strecke versuchen, sonst regelbasiert.
  let scored: ScoredAlert = scoreAlertRuleBased(parsed, text, sampleProfile);
  try {
    const matchRes = await fetch(new URL("/api/match", req.url), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile: sampleProfile, jobText: text }),
      signal: AbortSignal.timeout(20_000),
    });
    if (matchRes.ok) {
      const data = (await matchRes.json()) as {
        ok?: boolean;
        result?: MatchResult;
      };
      if (data.ok && data.result && typeof data.result.score === "number") {
        scored = {
          score: data.result.score,
          reason: data.result.reason || scored.reason,
          source: "ki",
        };
      }
    }
  } catch {
    // KI nicht verfügbar (z. B. fehlender API-Key) – regelbasierter Score gilt.
  }

  const title =
    parsed.title || "Projekt aus deinem Alert (Details prüfen)";
  const matchInput: Omit<Match, "id"> = {
    title,
    company:
      parsed.company ||
      (parsed.platform
        ? `Anbieter über ${parsed.platform}`
        : "Anbieter aus deinem Alert"),
    meta: buildMeta(parsed) || "Details in der Ausschreibung",
    platform: parsed.platform || "Alert",
    score: scored.score,
    reason: scored.reason,
    status: "Neu",
    jobText: text.slice(0, 8_000),
    origin: "alert",
    link: parsed.link || undefined,
    needsReview: parsed.needsReview || undefined,
  };

  const saved = await addAlertMatch(user.email, matchInput);

  return NextResponse.json({
    ok: true,
    match: saved,
    parsed,
    scoreSource: scored.source,
    note: parsed.needsReview
      ? "Wir konnten nicht alles sicher erkennen. Bitte prüfe Titel und Details in deiner Match-Liste."
      : null,
  });
}
