import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  deleteUserRecord,
  findUser,
  isBuiltInEmail,
  sessionCookieOptions,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { deleteAllApiTokens } from "@/lib/api-tokens";
import { deleteAlertStore } from "@/lib/alerts";
import { deleteAgentSettings } from "@/lib/agent";
import { deleteMarketDataForUser } from "@/lib/market";

export const runtime = "nodejs";

/**
 * Konto endgültig löschen (DSGVO, Recht auf Löschung). Ablauf:
 * Session + Passwort-Bestätigung → Nutzer-Datensatz, API-Tokens,
 * Alert-Daten, Agent-Einstellungen und alle Marktplatz-Daten des
 * Kontos werden gelöscht, die Session wird beendet. Eingebaute
 * Demo-/Test-Konten können nicht gelöscht werden.
 */
export async function POST(req: Request) {
  if (!rateLimit("account-delete:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  if (isBuiltInEmail(session.email)) {
    return NextResponse.json(
      { ok: false, error: "This built-in account cannot be deleted." },
      { status: 400 },
    );
  }
  let payload: { password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const user = await findUser(session.email);
  if (!user || !(await verifyPassword(payload.password ?? "", user.passwordHash))) {
    return NextResponse.json(
      { ok: false, error: "Password is incorrect — nothing was deleted." },
      { status: 401 },
    );
  }
  const email = user.email;
  await Promise.all([
    deleteMarketDataForUser(email),
    deleteAllApiTokens(email),
    deleteAlertStore(email),
    deleteAgentSettings(email),
  ]);
  await deleteUserRecord(email);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieOptions(), maxAge: 0 });
  return res;
}
