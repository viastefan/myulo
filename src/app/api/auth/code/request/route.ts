import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { isBuiltInEmail } from "@/lib/auth";
import { sendLoginCodeMail } from "@/lib/account-mail";

export const runtime = "nodejs";

/**
 * Login-Code anfordern (passwortloser Login, Schritt 1). Der Code
 * wird erzeugt und per Mail verschickt; die Antwort verrät nicht, ob
 * ein Konto existiert — beim ersten erfolgreichen Code-Login wird
 * das Konto angelegt. Rate-Limits pro E-Mail UND pro IP; der
 * Versandstatus („sent"/„pending") wird ehrlich zurückgegeben.
 */
export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit("code-request:ip:" + ip, 10, 10 * 60_000)) {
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }
  if (isBuiltInEmail(email)) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "This is a built-in demo account — please use the demo access on the sign-in page.",
      },
      { status: 400 },
    );
  }
  if (!rateLimit("code-request:email:" + email, 3, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many codes requested. Please wait a moment." },
      { status: 429 },
    );
  }
  const mailStatus = await sendLoginCodeMail(email);
  return NextResponse.json({ ok: true, mailStatus });
}
