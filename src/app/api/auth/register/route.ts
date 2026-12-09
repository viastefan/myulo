import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  createSessionToken,
  createUser,
  findUser,
  sessionCookieOptions,
  type UserRole,
} from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(req: Request) {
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
