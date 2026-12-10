import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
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
import { categoryForSkills } from "@/lib/categories";
import { loadMasterProfile } from "@/lib/profiles";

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
  if (!rateLimit("alerts-parse:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }

  const store = await loadAlertStore(user.email);
  if (!store.consent.active) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please activate the alert model with your consent first — without it we do not evaluate any emails.",
      },
      { status: 403 },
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
          "Please paste the full text of an alert email (min. 40 characters).",
      },
      { status: 400 },
    );
  }
  if (text.length > 12_000) {
    return NextResponse.json(
      {
        ok: false,
        error: "The pasted text is too long (max. 12,000 characters).",
      },
      { status: 400 },
    );
  }

  // Das echte Master-Profil des Nutzers (Registrierung) — das
  // Beispiel-Profil gilt nur noch als Rückfall für Konten ohne
  // eigenes Profil (Demo-Zustand, wie bisher dokumentiert).
  const master = await loadMasterProfile(user.email);
  const profile = master?.profile ?? sampleProfile;

  const parsed = parseAlertEmail(text, profile);

  // Score: KI-Strecke versuchen, sonst regelbasiert.
  let scored: ScoredAlert = scoreAlertRuleBased(parsed, text, profile);
  try {
    const matchRes = await fetch(new URL("/api/match", req.url), {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ profile, jobText: text }),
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
          breakdown: data.result.breakdown ?? scored.breakdown,
        };
      }
    }
  } catch {
    // KI nicht verfügbar (z. B. fehlender API-Key) – regelbasierter Score gilt.
  }

  const title =
    parsed.title || "Project from your alert (check the details)";
  const matchInput: Omit<Match, "id"> = {
    title,
    company:
      parsed.company ||
      (parsed.platform
        ? `Provider via ${parsed.platform}`
        : "Anbieter aus deinem Alert"),
    meta: buildMeta(parsed) || "Details in der Ausschreibung",
    platform: parsed.platform || "Alert",
    score: scored.score,
    breakdown: scored.breakdown,
    category: categoryForSkills(parsed.skills),
    reason: scored.reason,
    status: "New",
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
      ? "We could not detect everything with certainty. Please check the title and details in your match list."
      : null,
  });
}
