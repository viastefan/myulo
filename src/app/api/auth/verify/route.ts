import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { consumeAuthToken } from "@/lib/auth-tokens";
import { markEmailVerified } from "@/lib/auth";

export const runtime = "nodejs";

/**
 * Bestätigungs-Link einlösen (POST {token} von der /verify-Seite).
 * Das Token ist einmal verwendbar; danach ist das Konto bestätigt.
 */
export async function POST(req: Request) {
  if (!rateLimit("verify:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { token?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const token = (payload.token ?? "").trim();
  if (!token) {
    return NextResponse.json({ ok: false, error: "The link is incomplete." }, { status: 400 });
  }
  const email = await consumeAuthToken(token, "verify");
  if (!email) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This confirmation link is invalid or has expired. Please request a new one from your profile.",
      },
      { status: 400 },
    );
  }
  await markEmailVerified(email);
  return NextResponse.json({ ok: true });
}
