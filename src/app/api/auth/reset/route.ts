import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { consumeAuthToken } from "@/lib/auth-tokens";
import { updateUserPassword } from "@/lib/auth";

export const runtime = "nodejs";

/**
 * Neues Passwort setzen (POST {token, password} von der /reset-Seite).
 * Token: 60 Minuten gültig, einmal verwendbar (lib/auth-tokens.ts).
 */
export async function POST(req: Request) {
  if (!rateLimit("reset:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { token?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const token = (payload.token ?? "").trim();
  const password = payload.password ?? "";
  if (!token) {
    return NextResponse.json({ ok: false, error: "The link is incomplete." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "The password needs at least 8 characters." },
      { status: 400 },
    );
  }
  const email = await consumeAuthToken(token, "reset");
  if (!email) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This reset link is invalid, has expired or was already used. Please request a new one.",
      },
      { status: 400 },
    );
  }
  const done = await updateUserPassword(email, password);
  if (!done) {
    return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
