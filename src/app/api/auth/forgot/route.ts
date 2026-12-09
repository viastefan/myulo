import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { findUser, isBuiltInEmail } from "@/lib/auth";
import { sendResetMail } from "@/lib/account-mail";

export const runtime = "nodejs";

/**
 * Passwort-Reset anfordern. Antwortet aus Datenschutzgründen IMMER
 * gleich („ok"), egal ob die Adresse existiert — versendet wird nur
 * an echte, registrierte Konten (nicht an die eingebauten Demos).
 */
export async function POST(req: Request) {
  if (!rateLimit("forgot:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { email?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const email = (payload.email ?? "").trim().toLowerCase();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && !isBuiltInEmail(email)) {
    const user = await findUser(email);
    if (user) {
      await sendResetMail(user);
    }
  }
  return NextResponse.json({ ok: true });
}
