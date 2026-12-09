import { NextResponse } from "next/server";
import { authenticateToken } from "@/lib/claude-auth";
import { loadAgentSettings } from "@/lib/agent";
import { findUser, DEMO_USER } from "@/lib/auth";
import {
  executeSend,
  findDraft,
  saveDraft,
} from "@/lib/claude-actions";
import { loadMarketStore } from "@/lib/market";

export const runtime = "nodejs";

/**
 * Works with Claude — Stufe D (Kap. 11.1/11.2): freigegebene Aktionen
 * ausführen. POST { draftId, action: „approve" | „send" }.
 *
 * - „approve" = die Freigabe des Nutzers im Chat (Human-in-the-Loop —
 *   die Freigabe darf in der App ODER im Chat erfolgen, Kap. 11.2).
 *   Sie wird mit Zeitstempel und Kanal protokolliert.
 * - „send" läuft nur durch dieselben Leitplanken wie in der App:
 *   Freigabe-Status, Mindest-Score, Tageslimit (Budget-System).
 *   Verstöße werden mit 422 + Grund abgelehnt — der Assistent ist
 *   ein Kanal, kein Schlupfloch.
 */
export async function POST(req: Request) {
  const auth = await authenticateToken(req, "write");
  if ("response" in auth) return auth.response;
  const { owner } = auth;

  let payload: { draftId?: string; action?: string };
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
  const action = payload.action;
  if (!draftId || (action !== "approve" && action !== "send")) {
    return NextResponse.json(
      { ok: false, error: "draftId and action (approve|send) are required." },
      { status: 400 },
    );
  }

  const draft = await findDraft(draftId);
  if (!draft || draft.ownerEmail !== owner.email) {
    return NextResponse.json(
      { ok: false, error: "Draft not found." },
      { status: 404 },
    );
  }
  if (draft.status === "sent") {
    return NextResponse.json(
      { ok: false, error: "This draft was already sent." },
      { status: 409 },
    );
  }

  if (action === "approve") {
    if (draft.approved) {
      return NextResponse.json({
        ok: true,
        draft: { id: draft.id, approved: true, approvedVia: draft.approvedVia },
      });
    }
    const approved = {
      ...draft,
      approved: true,
      approvedVia: "chat" as const,
      approvedAt: new Date().toISOString(),
    };
    await saveDraft(approved);
    return NextResponse.json({
      ok: true,
      draft: { id: approved.id, approved: true, approvedVia: "chat" },
    });
  }

  // action === „send"
  const [settings, store] = await Promise.all([
    loadAgentSettings(owner.email),
    loadMarketStore(),
  ]);
  const user = await findUser(owner.email);
  const freelancerName =
    user?.name ??
    (owner.email === DEMO_USER.email ? DEMO_USER.name : owner.email);

  const result = await executeSend(draft, "chat", settings, store, freelancerName);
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
