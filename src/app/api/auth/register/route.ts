import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  createUser,
  findUser,
  sessionCookieOptions,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let payload: { name?: string; email?: string; password?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Ungültige Anfrage." }, { status: 400 });
  }

  const name = (payload.name ?? "").trim();
  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";

  if (!name || name.length > 120) {
    return NextResponse.json({ ok: false, error: "Bitte einen Namen eingeben." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Bitte eine gültige E-Mail-Adresse eingeben." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "Das Passwort braucht mindestens 8 Zeichen." },
      { status: 400 },
    );
  }

  if (await findUser(email)) {
    return NextResponse.json(
      { ok: false, error: "Für diese E-Mail gibt es schon ein Konto. Bitte einloggen." },
      { status: 409 },
    );
  }

  try {
    const user = await createUser(name, email, password);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(
      SESSION_COOKIE,
      createSessionToken({ email: user.email, name: user.name }),
      sessionCookieOptions(),
    );
    return res;
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Registrierung ist gerade nicht möglich. Bitte nutze den Demo-Zugang auf dieser Seite.",
      },
      { status: 503 },
    );
  }
}
