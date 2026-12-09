import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

/**
 * Einmal-Tokens für E-Mail-Bestätigung und Passwort-Reset
 * (Masterbrand-Backend-Update). Sicherheits-Regeln wie bei den
 * API-Tokens (lib/api-tokens.ts):
 * - Das Klartext-Token steht nur im Link der Mail.
 * - Gespeichert wird nur der SHA-256-Hash als Dateiname + Metadaten.
 * - Einlösen = verbrauchen: Der Eintrag wird beim ersten gültigen
 *   Zugriff gelöscht (Einmal-Verwendung), Ablauf steht im Datensatz
 *   (Bestätigung 7 Tage, Reset 60 Minuten — setzt der Aufrufer).
 * - Speicher: privater Vercel Blob; lokal (ohne Token) Temp-Datei.
 */

export type AuthTokenPurpose = "verify" | "reset";

type StoredAuthToken = {
  email: string;
  purpose: AuthTokenPurpose;
  exp: number; // Unix-ms
};

function tokenKey(plaintext: string): string {
  const digest = createHash("sha256").update(plaintext).digest("hex");
  return `authtokens/${digest}.json`;
}

function tmpPath(key: string): string {
  return path.join(os.tmpdir(), `myulo-${key.replace(/\//g, "-")}`);
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function writeJson(key: string, value: unknown): Promise<void> {
  const body = JSON.stringify(value);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(key, body, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.writeFile(tmpPath(key), body, "utf8");
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      const result = await get(key, { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        return JSON.parse(await new Response(result.stream).text()) as T;
      }
      return null;
    }
    return JSON.parse(await fs.readFile(tmpPath(key), "utf8")) as T;
  } catch {
    return null;
  }
}

async function deleteKey(key: string): Promise<void> {
  try {
    if (blobAvailable()) {
      const { del } = await import("@vercel/blob");
      await del(key);
      return;
    }
    await fs.unlink(tmpPath(key));
  } catch {
    // Bereits weg — für die Einmal-Logik gleichwertig.
  }
}

/** Neues Token erzeugen; Klartext geht ausschließlich in die Mail. */
export async function createAuthToken(
  email: string,
  purpose: AuthTokenPurpose,
  ttlMs: number,
): Promise<string> {
  const plaintext = randomBytes(32).toString("hex");
  const stored: StoredAuthToken = {
    email: email.trim().toLowerCase(),
    purpose,
    exp: Date.now() + ttlMs,
  };
  await writeJson(tokenKey(plaintext), stored);
  return plaintext;
}

/**
 * Token einlösen: gültig + richtiger Zweck + nicht abgelaufen →
 * E-Mail des Besitzers, Eintrag wird gelöscht (Einmal-Verwendung).
 * Sonst null.
 */
export async function consumeAuthToken(
  plaintext: string,
  purpose: AuthTokenPurpose,
): Promise<string | null> {
  if (!plaintext || plaintext.length < 32) return null;
  const key = tokenKey(plaintext);
  const stored = await readJson<StoredAuthToken>(key);
  if (!stored) return null;
  if (stored.purpose !== purpose || stored.exp < Date.now()) {
    if (stored.exp < Date.now()) await deleteKey(key);
    return null;
  }
  await deleteKey(key);
  return stored.email;
}
