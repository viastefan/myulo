import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  findUser,
  isEmailVerified,
  verifySessionToken,
} from "@/lib/auth";

export const runtime = "nodejs";

/**
 * Der eingeloggte Nutzer (Name, E-Mail, Rolle) für Client-Komponenten,
 * die ihre Anzeige an die echte Sitzung binden — z. B. die Kopf-Karte
 * des Profils. Nur die eigenen Sitzungsdaten, nichts weiter.
 */
export async function GET(req: Request) {
  if (!rateLimit("me-get:" + clientIp(req), 60, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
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
  const stored = await findUser(user.email);
  return NextResponse.json({
    ok: true,
    name: user.name,
    email: user.email,
    role: user.role,
    // Bestätigungs-Status für das Banner in der App: Bestandskonten
    // ohne Feld gelten als bestätigt (lib/auth.isEmailVerified).
    emailVerified: isEmailVerified(stored),
  });
}
