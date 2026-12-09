import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import {
  SESSION_COOKIE,
  findUser,
  isEmailVerified,
  verifySessionToken,
} from "@/lib/auth";
import { sendVerificationMail } from "@/lib/account-mail";

export const runtime = "nodejs";

/**
 * Bestätigungs-Mail erneut senden (nur mit Session, nur solange das
 * Konto unbestätigt ist). Antwortet ehrlich mit dem Versandstatus:
 * „sent" oder „pending" (Versand noch nicht eingerichtet).
 */
export async function POST(req: Request) {
  if (!rateLimit("resend-verify:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  const user = await findUser(session.email);
  if (!user) {
    return NextResponse.json({ ok: false, error: "Account not found." }, { status: 404 });
  }
  if (isEmailVerified(user)) {
    return NextResponse.json({ ok: true, alreadyVerified: true, mailStatus: "sent" });
  }
  const mailStatus = await sendVerificationMail(user);
  return NextResponse.json({ ok: true, mailStatus });
}
