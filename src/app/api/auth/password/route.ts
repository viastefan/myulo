import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  createSessionToken,
  findUser,
  isAdminEmail,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";

/**
 * Passwort-Login — NUR für die Inhaber-/Admin-Konten (Stefan),
 * aktiviert über /api/auth/activate. Alle anderen Konten melden
 * sich weiter passwortlos per E-Mail-Code an; für sie antwortet
 * diese Route immer mit derselben generischen Ablehnung (keine
 * Konto-Enumeration). Strenge Rate-Limits pro IP und E-Mail.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit("pw-login:ip:" + ip, 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { email?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";
  if (!rateLimit("pw-login:email:" + email, 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please wait a moment." },
      { status: 429 },
    );
  }

  const denied = NextResponse.json(
    { ok: false, error: "Email or password is incorrect." },
    { status: 401 },
  );
  if (!email || !password || !isAdminEmail(email)) return denied;
  const user = await findUser(email);
  if (!user || !verifyPassword(password, user.passwordHash)) return denied;

  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    SESSION_COOKIE,
    createSessionToken({
      email: user.email,
      name: user.name,
      role: user.role === "client" ? "client" : "freelancer",
    }),
    sessionCookieOptions(),
  );
  return res;
}
