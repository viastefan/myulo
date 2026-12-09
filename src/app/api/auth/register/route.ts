import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  createSessionToken,
  createUser,
  findUser,
  sessionCookieOptions,
  type UserRole,
} from "@/lib/auth";
import { sendVerificationMail } from "@/lib/account-mail";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!rateLimit("register:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { name?: string; email?: string; password?: string; role?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const name = (payload.name ?? "").trim();
  const email = (payload.email ?? "").trim().toLowerCase();
  const password = payload.password ?? "";
  const role: UserRole = payload.role === "client" ? "client" : "freelancer";

  if (!name || name.length > 120) {
    return NextResponse.json({ ok: false, error: "Please enter a name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "The password needs at least 8 characters." },
      { status: 400 },
    );
  }

  if (await findUser(email)) {
    return NextResponse.json(
      { ok: false, error: "An account already exists for this email. Please sign in." },
      { status: 409 },
    );
  }

  try {
    const user = await createUser(name, email, password, role);
    // Bestätigungs-Mail: Token wird erzeugt, Versand ehrlich als
    // „sent"/„pending" geführt (pending = Resend noch nicht gültig
    // eingerichtet). Das Konto startet „unbestätigt" (Banner in der
    // App), die Session wird trotzdem gesetzt — sanfte Führung statt
    // Aussperren, solange der Mailversand aussteht.
    const mailStatus = await sendVerificationMail(user);
    const res = NextResponse.json({ ok: true, mailStatus });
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
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Registration is not possible right now. Please use the demo access on this page.",
      },
      { status: 503 },
    );
  }
}
