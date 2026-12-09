/**
 * Speicher für das Alert-Modell (Phase 1):
 * Einwilligung + aus eigenen Alerts ausgewertete Matches, pro Nutzer.
 *
 * Speicherweg wie bei den Registrierungen: privater Vercel Blob.
 * Ohne Blob-Token (lokale Entwicklung) fällt der Speicher auf eine
 * Temp-Datei zurück – dann ist nichts persistent, aber alles testbar.
 */

import { createHash, randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { Match } from "./data";

export type AlertConsent = {
  active: boolean;
  /** Zeitpunkt der Einwilligung (ISO), null wenn widerrufen/nie erteilt. */
  at: string | null;
};

export type AlertStore = {
  email: string;
  consent: AlertConsent;
  matches: Match[];
};

function storeKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `alerts/${digest}.json`;
}

function tmpFile(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return path.join(os.tmpdir(), `myulo-alerts-${digest}.json`);
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function emptyStore(email: string): AlertStore {
  return {
    email: email.trim().toLowerCase(),
    consent: { active: false, at: null },
    matches: [],
  };
}

export async function loadAlertStore(email: string): Promise<AlertStore> {
  const normalized = email.trim().toLowerCase();
  if (blobAvailable()) {
    try {
      const { get } = await import("@vercel/blob");
      const result = await get(storeKey(normalized), { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as AlertStore;
        return {
          email: normalized,
          consent: parsed.consent ?? { active: false, at: null },
          matches: Array.isArray(parsed.matches) ? parsed.matches : [],
        };
      }
    } catch {
      // Fällt unten auf den leeren Store zurück.
    }
    return emptyStore(normalized);
  }
  try {
    const text = await fs.readFile(tmpFile(normalized), "utf8");
    const parsed = JSON.parse(text) as AlertStore;
    return {
      email: normalized,
      consent: parsed.consent ?? { active: false, at: null },
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
    };
  } catch {
    return emptyStore(normalized);
  }
}

/** Alert-Daten eines Kontos endgültig löschen (Konto-Löschung). */
export async function deleteAlertStore(email: string): Promise<void> {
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

export async function saveAlertStore(store: AlertStore): Promise<void> {
  const payload = JSON.stringify(store, null, 2);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(storeKey(store.email), payload, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
    });
    return;
  }
  await fs.writeFile(tmpFile(store.email), payload, "utf8");
}

export async function setAlertConsent(
  email: string,
  active: boolean,
): Promise<AlertStore> {
  const store = await loadAlertStore(email);
  store.consent = {
    active,
    at: active ? new Date().toISOString() : null,
  };
  await saveAlertStore(store);
  return store;
}

export async function addAlertMatch(
  email: string,
  match: Omit<Match, "id">,
): Promise<Match> {
  const store = await loadAlertStore(email);
  const saved: Match = { ...match, id: `alert-${randomUUID()}` };
  store.matches = [saved, ...store.matches].slice(0, 100);
  await saveAlertStore(store);
  return saved;
}
