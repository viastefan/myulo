import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  createSessionToken,
  findUser,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit("login:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { email?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";
  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Please enter your email and password." },
      { status: 400 },
    );
  }

  const user = await findUser(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json(
      { ok: false, error: "Email or password is incorrect." },
      { status: 401 },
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
