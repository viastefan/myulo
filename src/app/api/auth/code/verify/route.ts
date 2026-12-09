import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  createSessionToken,
  createUser,
  findUser,
  markVerifiedViaCodeLogin,
  sessionCookieOptions,
} from "@/lib/auth";
import { verifyLoginCode } from "@/lib/auth-tokens";

export const runtime = "nodejs";

/** Anzeigename für ein frisch angelegtes Konto (aus der E-Mail abgeleitet; im Onboarding/Profil änderbar). */
function nameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const pretty = local
    .replace(/[._-]+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase());
  return pretty || "Myulo member";
}

/**
 * Login-Code einlösen (passwortloser Login, Schritt 2). Gültiger
 * Code → Session. Neue E-Mail → Konto wird angelegt (Rolle
 * „freelancer", Adresse gilt als bestätigt) und die Session führt
 * wie bisher nach /app ins Chat-Onboarding. Bestandskonten aus der
 * Passwort-Ära migrieren transparent: Der Code-Login funktioniert
 * sofort, eine offene Bestätigung gilt als erledigt, alte
 * Passwort-Hashes werden nicht mehr verwendet.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit("code-verify:ip:" + ip, 15, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { email?: string; code?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const email = (payload.email ?? "").trim().toLowerCase();
  const code = (payload.code ?? "").trim();
  if (!email || !code) {
    return NextResponse.json(
      { ok: false, error: "Please enter the code from your email." },
      { status: 400 },
    );
  }
  if (!rateLimit("code-verify:email:" + email, 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many attempts. Please request a new code." },
      { status: 429 },
    );
  }

  const valid = await verifyLoginCode(email, code);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "This code is incorrect, has expired or was already used. Please check it or request a new one." },
      { status: 401 },
    );
  }

  let user = await findUser(email);
  let isNew = false;
  if (!user) {
    try {
      user = await createUser(nameFromEmail(email), email, "freelancer");
      isNew = true;
    } catch {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Sign-in is not possible right now. Please use the demo access on this page.",
        },
        { status: 503 },
      );
    }
  } else {
    await markVerifiedViaCodeLogin(user);
  }

  const res = NextResponse.json({ ok: true, isNew });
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
