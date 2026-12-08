import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  findUser,
  sessionCookieOptions,
  verifyPassword,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let payload: { email?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ungültige Anfrage." }, { status: 400 });
  }

  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";
  if (!email || !password) {
    return NextResponse.json(
      { ok: false, error: "Bitte E-Mail und Passwort eingeben." },
      { status: 400 },
    );
  }

  const user = await findUser(email);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json(
      { ok: false, error: "E-Mail oder Passwort stimmt nicht." },
      { status: 401 },
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(
    SESSION_COOKIE,
    createSessionToken({ email: user.email, name: user.name }),
    sessionCookieOptions(),
  );
  return res;
}
