import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  CLIENT_DEMO_USER,
  DEMO_USER,
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/lib/auth";

export const runtime = "nodejs";

/**
 * 1-Klick-Demo-Zugang. Die Demo-Konten waren schon immer öffentlich
 * (ihre Zugangsdaten standen früher auf der Login-Seite) — seit dem
 * passwortlosen Login gibt es dafür diesen Endpunkt statt eines
 * Passworts. Er kennt ausschließlich die zwei eingebauten Demo-Konten.
 */
export async function POST(req: Request) {
  if (!rateLimit("demo-login:ip:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { account?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const user = payload.account === "client" ? CLIENT_DEMO_USER : DEMO_USER;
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
