import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  loadAgentSettings,
  saveAgentSettings,
  type AgentMode,
  type AgentSettings,
} from "@/lib/agent";

export const runtime = "nodejs";

/**
 * Agent-Einstellungen des eingeloggten Nutzers lesen/speichern.
 * Validierung serverseitig: Score 50–98, Limit 1–20, Modus auto|approval,
 * Sitzungen nur boolesche Werte.
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET() {
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  const settings = await loadAgentSettings(user.email);
  return NextResponse.json({ ok: true, settings });
}

export async function POST(req: Request) {
  if (!rateLimit("agent:" + clientIp(req), 30, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  let payload: Partial<AgentSettings>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const current = await loadAgentSettings(user.email);
  const next: AgentSettings = { ...current };

  if (typeof payload.enabled === "boolean") next.enabled = payload.enabled;
  if (typeof payload.minScore === "number" && Number.isFinite(payload.minScore)) {
    next.minScore = Math.min(98, Math.max(50, Math.round(payload.minScore)));
  }
  if (
    typeof payload.dailyLimit === "number" &&
    Number.isFinite(payload.dailyLimit)
  ) {
    next.dailyLimit = Math.min(20, Math.max(1, Math.round(payload.dailyLimit)));
  }
  if (payload.mode === "auto" || payload.mode === "approval") {
    next.mode = payload.mode as AgentMode;
  }
  if (payload.sessions && typeof payload.sessions === "object") {
    const clean: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(payload.sessions)) {
      if (typeof v === "boolean" && k.length <= 40) clean[k] = v;
    }
    next.sessions = clean;
  }
  next.updatedAt = new Date().toISOString();

  await saveAgentSettings(next);
  return NextResponse.json({ ok: true, settings: next });
}
