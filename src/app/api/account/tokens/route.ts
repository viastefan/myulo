import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  createApiToken,
  listApiTokens,
  revokeApiToken,
} from "@/lib/api-tokens";

export const runtime = "nodejs";

/**
 * Verwaltung der persönlichen API-Tokens (Works with Claude, Kap. 11).
 * Nur mit Session; das Klartext-Token verlässt den Server genau einmal
 * (in der POST-Antwort) und wird nirgends gespeichert.
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

function limited(req: Request): NextResponse | null {
  if (!rateLimit("account-tokens:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  return null;
}

export async function GET(req: Request) {
  const stop = limited(req);
  if (stop) return stop;
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  return NextResponse.json({ ok: true, tokens: await listApiTokens(user.email) });
}

export async function POST(req: Request) {
  const stop = limited(req);
  if (stop) return stop;
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: { name?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const result = await createApiToken(user.email, payload.name ?? "Claude");
  if ("error" in result) {
    return NextResponse.json({ ok: false, error: result.error }, { status: 400 });
  }
  return NextResponse.json({ ok: true, token: result.token, meta: result.meta });
}

export async function DELETE(req: Request) {
  const stop = limited(req);
  if (stop) return stop;
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: { id?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (!payload.id) {
    return NextResponse.json({ ok: false, error: "Missing token id." }, { status: 400 });
  }
  const revoked = await revokeApiToken(user.email, payload.id);
  return NextResponse.json({ ok: revoked }, { status: revoked ? 200 : 404 });
}
