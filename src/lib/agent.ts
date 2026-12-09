/**
 * Einstellungen des Myulo-Agenten, pro Nutzer:
 * Der Agent arbeitet in der eigenen, eingeloggten Sitzung des Nutzers,
 * sammelt live Projekte, scored sie und bewirbt sich — innerhalb der
 * Leitplanken, die der Nutzer hier setzt (An/Aus, Mindest-Score,
 * Tageslimit, Modus: automatisch oder Freigabe).
 *
 * Speicherweg wie bei den Alerts: privater Vercel Blob, lokal Temp-Datei.
 */

import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import os from "os";

export type AgentMode = "auto" | "approval";

export type AgentSettings = {
  email: string;
  /** Master-Schalter: Der Nutzer schaltet den Agenten selbst aktiv ein. */
  enabled: boolean;
  /** Mindest-Score, ab dem der Agent sich bewerben darf (50–98). */
  minScore: number;
  /** Tageslimit für Bewerbungen (Standard 5). */
  dailyLimit: number;
  /** auto = direkt bewerben; approval = jeder Entwurf wartet auf Freigabe. */
  mode: AgentMode;
  /** Plattform-IDs, deren Sitzung der Nutzer verbunden hat. */
  sessions: Record<string, boolean>;
  updatedAt: string | null;
};

export const AGENT_DEFAULTS: Omit<AgentSettings, "email" | "updatedAt"> = {
  enabled: false,
  minScore: 80,
  dailyLimit: 5,
  mode: "auto",
  sessions: {},
};

function storeKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `agent/${digest}.json`;
}

function tmpFile(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return path.join(os.tmpdir(), `myulo-agent-${digest}.json`);
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function loadAgentSettings(
  email: string,
): Promise<AgentSettings> {
  const normalized = email.trim().toLowerCase();
  const fallback: AgentSettings = {
    email: normalized,
    ...AGENT_DEFAULTS,
    sessions: {},
    updatedAt: null,
  };
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      const result = await get(storeKey(normalized), { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        return { ...fallback, ...(JSON.parse(text) as AgentSettings) };
      }
      return fallback;
    }
    const text = await fs.readFile(tmpFile(normalized), "utf8");
    return { ...fallback, ...(JSON.parse(text) as AgentSettings) };
  } catch {
    return fallback;
  }
}

/** Agent-Einstellungen eines Kontos endgültig löschen (Konto-Löschung). */
export async function deleteAgentSettings(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    if (blobAvailable()) {
      const { del } = await import("@vercel/blob");
      await del(storeKey(normalized));
      return;
    }
    await fs.unlink(tmpFile(normalized));
  } catch {
    // Bereits weg — Zielzustand erreicht.
  }
}

export async function saveAgentSettings(
  settings: AgentSettings,
): Promise<void> {
  const body = JSON.stringify(settings);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(storeKey(settings.email), body, {
      access: "private",
      contentType: "application/json",
      allowOverwrite: true,
    });
    return;
  }
  await fs.writeFile(tmpFile(settings.email), body, "utf8");
}
