import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore, setAlertConsent } from "@/lib/alerts";

export const runtime = "nodejs";

/**
 * Einwilligung für das Alert-Modell:
 * GET  → aktueller Stand (aktiv? seit wann? wie viele Alert-Matches?)
 * POST → { consent: boolean } setzen (Widerruf jederzeit möglich)
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  const store = await loadAlertStore(user.email);
  return NextResponse.json({
    ok: true,
    consent: store.consent,
    matchCount: store.matches.length,
  });
}

export async function POST(req: Request) {
  if (!rateLimit("alerts-consent:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  let payload: { consent?: boolean };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  if (typeof payload.consent !== "boolean") {
    return NextResponse.json(
      { ok: false, error: "The consent value is missing." },
      { status: 400 },
    );
  }
  const store = await setAlertConsent(user.email, payload.consent);
  return NextResponse.json({ ok: true, consent: store.consent });
}
