import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAgentSettings } from "@/lib/agent";
import {
  executeSend,
  findDraft,
  saveDraft,
  type AssistantDraft,
} from "@/lib/claude-actions";
import { loadMarketStore } from "@/lib/market";

export const runtime = "nodejs";

/**
 * Freigabe direkt in der App (Bewerbungs-Übersicht): Der Klick auf
 * „Freigeben & senden" IST die Freigabe des Nutzers (Human-in-the-
 * Loop, Kap. 11.2 — Freigabe in der App oder im Chat). Danach gelten
 * dieselben Leitplanken wie überall: Mindest-Score + Tageslimit
 * werden auch hier serverseitig geprüft, nie nur im UI.
 */
export async function POST(req: Request) {
  if (!rateLimit("claude-actions:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }

  let payload: { draftId?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const draftId =
    typeof payload.draftId === "string" ? payload.draftId.trim() : "";
  if (!draftId) {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const found = await findDraft(draftId);
  if (!found || found.ownerEmail !== user.email.trim().toLowerCase()) {
    return NextResponse.json(
      { ok: false, error: "Draft not found." },
      { status: 404 },
    );
  }
  if (found.status === "sent") {
    return NextResponse.json(
      { ok: false, error: "This draft was already sent." },
      { status: 409 },
    );
  }

  // Der Klick ist die Freigabe — protokolliert als „app".
  let draft: AssistantDraft = found;
  if (!draft.approved) {
    draft = {
      ...draft,
      approved: true,
      approvedVia: "app",
      approvedAt: new Date().toISOString(),
    };
    await saveDraft(draft);
  }

  const [settings, store] = await Promise.all([
    loadAgentSettings(user.email),
    loadMarketStore(),
  ]);
  const result = await executeSend(draft, "app", settings, store, user.name);
  if (!result.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: result.error,
        ...(result.guardrail ? { guardrail: result.guardrail } : {}),
      },
      { status: result.status },
    );
  }
  return NextResponse.json({
    ok: true,
    draft: {
      id: result.draft.id,
      status: result.draft.status,
      sentAt: result.draft.sentAt,
      sentVia: result.draft.sentVia,
      applicationId: result.draft.applicationId,
    },
  });
}
