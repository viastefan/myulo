import { createHash, randomBytes, randomInt, timingSafeEqual } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

/**
 * Einmal-Tokens für die E-Mail-Bestätigung (Masterbrand-Backend-Update)
 * und die Login-Codes des passwortlosen Logins. Sicherheits-Regeln wie
 * bei den API-Tokens (lib/api-tokens.ts):
 * - Das Klartext-Token steht nur im Link der Mail.
 * - Gespeichert wird nur der SHA-256-Hash als Dateiname + Metadaten.
 * - Einlösen = verbrauchen: Der Eintrag wird beim ersten gültigen
 *   Zugriff gelöscht (Einmal-Verwendung), Ablauf steht im Datensatz
 *   (Bestätigung 7 Tage — setzt der Aufrufer).
 * - Speicher: privater Vercel Blob; lokal (ohne Token) Temp-Datei.
 */

export type AuthTokenPurpose = "verify";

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
  // Lokaler Fallback atomar (Temp-Datei + Rename) wie in api-tokens.
  const target = tmpPath(key);
  const staging = `${target}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(staging, body, "utf8");
  await fs.rename(staging, target);
}

async function readJson<T>(key: string): Promise<T | null> {
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      // useCache: false (Bugfix 9. Dez. 2026, wie in api-tokens.ts):
      // Login-Code-Datensätze werden unter demselben Pfadnamen
      // überschrieben (Versuchszähler) — CDN-Cache-Lesen würde
      // veraltete Stände liefern.
      const result = await get(key, { access: "private", useCache: false });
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

/* ---------- Login-Codes (passwortloser Login, 9. Dez. 2026) ---------- */

/**
 * 6-stellige Einmal-Codes statt Passwort. Regeln:
 * - Pro E-Mail ist genau EIN Code aktiv — eine neue Anforderung
 *   ersetzt den alten (Schlüssel = Hash der E-Mail).
 * - Gespeichert wird nur der SHA-256-Hash des Codes (an die E-Mail
 *   gebunden), nie der Klartext; der Code steht ausschließlich in
 *   der Mail — keine Ausgabe in Logs oder API-Antworten.
 * - 10 Minuten gültig, Einmal-Verwendung, max. 5 Eingabe-Versuche —
 *   danach ist der Datensatz gelöscht und ein neuer Code nötig.
 */

export const LOGIN_CODE_TTL_MS = 10 * 60_000;
const LOGIN_CODE_MAX_ATTEMPTS = 5;

type StoredLoginCode = {
  email: string;
  codeHash: string;
  exp: number; // Unix-ms
  attempts: number;
};

function loginCodeKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `logincodes/${digest}.json`;
}

function hashLoginCode(email: string, code: string): string {
  return createHash("sha256")
    .update(`myulo-login-code:${email.trim().toLowerCase()}:${code}`)
    .digest("hex");
}

/** Neuen Code erzeugen; Klartext geht ausschließlich in die Mail. */
export async function createLoginCode(email: string): Promise<string> {
  const normalized = email.trim().toLowerCase();
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const stored: StoredLoginCode = {
    email: normalized,
    codeHash: hashLoginCode(normalized, code),
    exp: Date.now() + LOGIN_CODE_TTL_MS,
    attempts: 0,
  };
  await writeJson(loginCodeKey(normalized), stored);
  return code;
}

/**
 * Code prüfen: gültig + nicht abgelaufen + Versuche übrig →
 * Datensatz wird gelöscht (Einmal-Verwendung) und `true` geliefert.
 * Jeder Fehlversuch zählt mit; nach 5 Fehlversuchen ist der Code tot.
 */
export async function verifyLoginCode(
  email: string,
  code: string,
): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const clean = (code ?? "").replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return false;
  const key = loginCodeKey(normalized);
  const stored = await readJson<StoredLoginCode>(key);
  if (!stored || stored.email !== normalized) return false;
  if (stored.exp < Date.now() || stored.attempts >= LOGIN_CODE_MAX_ATTEMPTS) {
    await deleteKey(key);
    return false;
  }
  const expected = Buffer.from(stored.codeHash, "hex");
  const actual = Buffer.from(hashLoginCode(normalized, clean), "hex");
  if (expected.length === actual.length && timingSafeEqual(expected, actual)) {
    await deleteKey(key);
    return true;
  }
  stored.attempts += 1;
  if (stored.attempts >= LOGIN_CODE_MAX_ATTEMPTS) {
    await deleteKey(key);
  } else {
    await writeJson(key, stored);
  }
  return false;
}
