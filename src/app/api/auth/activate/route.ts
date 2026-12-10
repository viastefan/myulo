import { NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  createSessionToken,
  createUser,
  findUser,
  hashPassword,
  isAdminEmail,
  isBuiltInEmail,
  saveUser,
  sessionCookieOptions,
} from "@/lib/auth";
import { OWNER_REGISTRATION } from "@/lib/owner";

export const runtime = "nodejs";

/**
 * Inhaber-Aktivierung (10. Dez. 2026): Stefan setzt in Vercel eine
 * Env-Var OWNER_SETUP_KEY mit einem Wert, den nur er kennt, und
 * wählt hier damit sein Passwort. Der Schlüssel wird timing-sicher
 * verglichen, steht in keinem Code/Chat und ist wertlos, sobald ein
 * Passwort gesetzt ist (die Aktivierung läuft nur genau einmal).
 * Danach gilt der Passwort-Login (/api/auth/password) — nötig,
 * solange der Code-Login keine Mails zustellen kann (RESEND_API_KEY
 * fehlt). Für alle anderen Konten ist diese Route wirkungslos:
 * Sie akzeptiert nur Admin-E-Mails.
 */

function keyMatches(given: string): boolean {
  const expected = process.env.OWNER_SETUP_KEY ?? "";
  if (!expected) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit("activate:ip:" + ip, 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please wait a moment." },
      { status: 429 },
    );
  }
  if (!process.env.OWNER_SETUP_KEY) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Activation is not set up on the server yet (OWNER_SETUP_KEY is missing).",
      },
      { status: 503 },
    );
  }
  let payload: { email?: string; setupKey?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const email = (payload.email ?? "").trim().toLowerCase();
  const setupKey = payload.setupKey ?? "";
  const password = payload.password ?? "";
  if (!isAdminEmail(email) || !keyMatches(setupKey)) {
    return NextResponse.json(
      { ok: false, error: "Activation not possible with these details." },
      { status: 403 },
    );
  }
  // Eingebaute Konten (stefan@myulo.de) haben keine speicherbare
  // Ablage — die Aktivierung läuft über die echte Adresse.
  if (isBuiltInEmail(email)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please activate with your real email address (stefandirnberger@viawen.com) — the built-in test address can't store a password.",
      },
      { status: 400 },
    );
  }
  if (password.length < 12 || password.length > 200) {
    return NextResponse.json(
      {
        ok: false,
        error: "Please choose a password with at least 12 characters.",
      },
      { status: 400 },
    );
  }

  let user = await findUser(email);
  if (user?.passwordHash) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This account is already activated — please sign in with your password.",
      },
      { status: 409 },
    );
  }
  try {
    if (!user) {
      user = await createUser(OWNER_REGISTRATION.name, email, "freelancer");
    }
    await saveUser({ ...user, passwordHash: hashPassword(password) });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Activation failed. Please try again." },
      { status: 503 },
    );
  }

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
