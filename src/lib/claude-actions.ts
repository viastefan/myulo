/**
 * Works with Claude — Aktions-Schicht (Masterplan Kap. 11.1/11.2,
 * Ausbau-Stufe D). Über die persönlichen API-Tokens (Stufe B) kann der
 * Assistent jetzt zusätzlich zum Lesen:
 *
 *   1. Bewerbungs-ENTWÜRFE erstellen (POST /api/claude/drafts) und
 *   2. FREIGEGEBENE Aktionen ausführen (POST /api/claude/actions).
 *
 * Leitplanken — exakt dieselben wie in der App (Kap. 11.2, kein
 * Schlupfloch über den Assistenten-Kanal):
 *   - Mindest-Score aus den Agent-Einstellungen des Nutzers,
 *   - Tageslimit aus dem Budget-System (Kap. 2) — gezählt werden alle
 *     heutigen Sendungen des Nutzers (App + Assistent zusammen),
 *   - Human-in-the-Loop: Im Freigabe-Modus sendet nichts, bevor der
 *     Nutzer den Entwurf freigegeben hat — in der App oder im Chat.
 * Jede Aktion wird hier protokolliert (wer, was, wann, über welchen
 * Kanal, mit welchem Token) und erscheint in der Bewerbungs-Übersicht.
 *
 * Versand-Wahrheit: Bei Direkt-Jobs auf Myulo wird die Bewerbung echt
 * im Marktplatz zugestellt (Client-Postfach + Freelancer-Übersicht).
 * Bei Plattform-Matches läuft der Versand über die verbundene
 * Plattform-Sitzung des Agenten (Sitzungs-Modell, Kap. 3 Stufe B) —
 * hier wird die freigegebene Sendung als Aktion protokolliert.
 *
 * Speicher: ein Blob pro Entwurf (claude-actions/drafts/<id>.json),
 * lokal eine Temp-Datei — dasselbe Rennen-freie Muster wie market.ts.
 */

import { randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { AgentSettings } from "./agent";
import {
  allApplications,
  createApplication,
  findJob,
  type DirectJob,
  type MarketStore,
} from "./market";

export type AssistantDraftStatus = "draft" | "sent";
export type AssistantChannel = "chat" | "app";

export type AssistantDraft = {
  id: string;
  ownerEmail: string;
  /** Token-ID, über die der Entwurf erstellt wurde (Protokoll). */
  tokenId: string;
  /** „direct" = Direkt-Job auf Myulo; „match" = Plattform-Match. */
  kind: "direct" | "match";
  /** Bei kind „direct": die Marktplatz-Job-ID; sonst die Match-ID. */
  jobId: string;
  jobTitle: string;
  company: string;
  platform: string;
  /** Serverseitig ermittelter Score — nie vom Client übernommen. */
  score: number;
  message: string;
  status: AssistantDraftStatus;
  /** Freigabe-Status (Human-in-the-Loop). Im Auto-Modus ab Erstellung
   * freigegeben (approvedVia „auto-mode") — die stehende Freigabe des
   * Nutzers in seinen Agent-Einstellungen. */
  approved: boolean;
  approvedVia: "auto-mode" | AssistantChannel | null;
  approvedAt: string | null;
  createdAt: string;
  sentAt: string | null;
  sentVia: AssistantChannel | null;
  /** Bei kind „direct": die erzeugte Marktplatz-Bewerbung. */
  applicationId: string | null;
};

const DRAFTS_PREFIX = "claude-actions/drafts/";
const draftKey = (id: string) => `${DRAFTS_PREFIX}${id}.json`;

function tmpFile(): string {
  return path.join(os.tmpdir(), "myulo-claude-drafts.json");
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function readBlobJson<T>(key: string): Promise<T | null> {
  try {
    const { get } = await import("@vercel/blob");
    const result = await get(key, { access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      return JSON.parse(text) as T;
    }
  } catch {
    // Einzelner Datensatz nicht lesbar — überspringen.
  }
  return null;
}

async function writeDraftBlob(draft: AssistantDraft): Promise<void> {
  const { put } = await import("@vercel/blob");
  await put(draftKey(draft.id), JSON.stringify(draft, null, 2), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

async function loadTmpDrafts(): Promise<AssistantDraft[]> {
  try {
    const text = await fs.readFile(tmpFile(), "utf8");
    const parsed = JSON.parse(text) as AssistantDraft[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function saveTmpDrafts(drafts: AssistantDraft[]): Promise<void> {
  await fs.writeFile(tmpFile(), JSON.stringify(drafts, null, 2), "utf8");
}

export async function listDrafts(email: string): Promise<AssistantDraft[]> {
  const owner = email.trim().toLowerCase();
  if (!blobAvailable()) {
    return (await loadTmpDrafts())
      .filter((d) => d.ownerEmail === owner)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  try {
    const { list } = await import("@vercel/blob");
    const result = await list({ prefix: DRAFTS_PREFIX, limit: 1000 });
    const drafts = (
      await Promise.all(
        result.blobs.map((b) => readBlobJson<AssistantDraft>(b.pathname)),
      )
    ).filter((d): d is AssistantDraft => d !== null);
    return drafts
      .filter((d) => d.ownerEmail === owner)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch {
    return [];
  }
}

export async function findDraft(id: string): Promise<AssistantDraft | null> {
  if (!blobAvailable()) {
    return (await loadTmpDrafts()).find((d) => d.id === id) ?? null;
  }
  return readBlobJson<AssistantDraft>(draftKey(id));
}

export async function saveDraft(draft: AssistantDraft): Promise<void> {
  if (blobAvailable()) {
    await writeDraftBlob(draft);
    return;
  }
  const drafts = await loadTmpDrafts();
  const idx = drafts.findIndex((d) => d.id === draft.id);
  if (idx >= 0) drafts[idx] = draft;
  else drafts.push(draft);
  await saveTmpDrafts(drafts);
}

export async function createDraft(
  input: Omit<
    AssistantDraft,
    "id" | "status" | "createdAt" | "sentAt" | "sentVia" | "applicationId"
  >,
): Promise<AssistantDraft> {
  const draft: AssistantDraft = {
    ...input,
    ownerEmail: input.ownerEmail.trim().toLowerCase(),
    id: randomUUID(),
    status: "draft",
    createdAt: new Date().toISOString(),
    sentAt: null,
    sentVia: null,
    applicationId: null,
  };
  await saveDraft(draft);
  return draft;
}

/* ---------- Leitplanken (Kap. 2 + 11.2) ---------- */

function todayPrefix(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Heutige Sendungen des Nutzers über ALLE Kanäle: Direkt-Bewerbungen
 * von heute (ohne die, die aus einem Assistenten-Entwurf entstanden —
 * die zählen über den Entwurf) plus heute gesendete Entwürfe.
 */
export async function sendsToday(
  email: string,
  store: MarketStore,
): Promise<number> {
  const owner = email.trim().toLowerCase();
  const today = todayPrefix();
  const directCount = allApplications(store).filter(
    (a) =>
      a.freelancerEmail === owner &&
      !a.draftId &&
      a.createdAt.slice(0, 10) === today,
  ).length;
  const draftCount = (await listDrafts(owner)).filter(
    (d) => d.status === "sent" && d.sentAt?.slice(0, 10) === today,
  ).length;
  return directCount + draftCount;
}

export type GuardrailResult =
  | { ok: true }
  | {
      ok: false;
      guardrail: "approval" | "min-score" | "daily-limit";
      error: string;
    };

/** Dieselbe Prüfung für Assistenten-Kanal und App-Freigabe. */
export async function evaluateSend(
  draft: AssistantDraft,
  settings: AgentSettings,
  store: MarketStore,
): Promise<GuardrailResult> {
  if (!draft.approved) {
    return {
      ok: false,
      guardrail: "approval",
      error:
        "This draft has not been approved yet. In approval mode nothing is sent before you approve it — in the app or in your chat.",
    };
  }
  if (draft.score < settings.minScore) {
    return {
      ok: false,
      guardrail: "min-score",
      error: `Score ${draft.score} is below your minimum of ${settings.minScore}. The assistant follows the same guardrails as the app — no exceptions.`,
    };
  }
  const sent = await sendsToday(draft.ownerEmail, store);
  if (sent >= settings.dailyLimit) {
    return {
      ok: false,
      guardrail: "daily-limit",
      error: `Your daily limit of ${settings.dailyLimit} applications is reached (${sent} sent today across app and assistant).`,
    };
  }
  return { ok: true };
}

/* ---------- Ausführung ---------- */

export type SendResult =
  | { ok: true; draft: AssistantDraft }
  | { ok: false; status: number; error: string; guardrail?: string };

/**
 * Freigegebene Aktion ausführen. Erwartet einen bereits geprüften
 * Entwurf (evaluateSend) — prüft die Leitplanken zur Sicherheit erneut.
 */
export async function executeSend(
  draft: AssistantDraft,
  via: AssistantChannel,
  settings: AgentSettings,
  store: MarketStore,
  freelancerName: string,
): Promise<SendResult> {
  if (draft.status === "sent") {
    return { ok: false, status: 409, error: "This draft was already sent." };
  }
  const check = await evaluateSend(draft, settings, store);
  if (!check.ok) {
    return {
      ok: false,
      status: 422,
      error: check.error,
      guardrail: check.guardrail,
    };
  }

  let applicationId: string | null = null;
  if (draft.kind === "direct") {
    const job: DirectJob | null = findJob(store, draft.jobId);
    if (!job || job.status !== "open") {
      return {
        ok: false,
        status: 404,
        error: "This job is no longer open.",
      };
    }
    const already = allApplications(store).some(
      (a) => a.jobId === job.id && a.freelancerEmail === draft.ownerEmail,
    );
    if (already) {
      return {
        ok: false,
        status: 409,
        error: "You have already applied to this job.",
      };
    }
    const application = await createApplication(
      job,
      { email: draft.ownerEmail, name: freelancerName },
      { message: draft.message, via: "claude", draftId: draft.id },
    );
    applicationId = application.id;
  }
  // kind „match": Die Sendung läuft über die verbundene Plattform-
  // Sitzung des Agenten — hier wird sie als freigegebene Aktion
  // protokolliert (sentAt/sentVia unten), sichtbar in der Übersicht.

  const sent: AssistantDraft = {
    ...draft,
    status: "sent",
    sentAt: new Date().toISOString(),
    sentVia: via,
    applicationId,
  };
  await saveDraft(sent);
  return { ok: true, draft: sent };
}

/** Standard-Entwurfstext, wenn der Assistent keinen eigenen liefert. */
export function defaultDraftMessage(input: {
  jobTitle: string;
  company: string;
  skills: string[];
  freelancerName: string;
}): string {
  const skillPart =
    input.skills.length > 0
      ? ` — including ${input.skills.slice(0, 4).join(", ")}`
      : "";
  return `Dear Sir or Madam,\n\nI would like to apply for “${input.jobTitle}” at ${input.company}. My profile covers the skills this brief asks for${skillPart}, and my verified project history on Myulo shows the work behind it. I work remotely and can start on short notice — my day rate and availability are in my profile.\n\nI would be glad to introduce myself in a short call.\n\nKind regards\n${input.freelancerName}`;
}
