import {
  createHmac,
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

export const SESSION_COOKIE = "myulo_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 Tage

/**
 * Session-Secret (Härtung, Masterplan Kap. 16): Erste Wahl ist
 * AUTH_SECRET. Fehlt es, wird das Secret aus dem serverseitigen
 * BLOB_READ_WRITE_TOKEN abgeleitet — stabil über alle Instanzen,
 * nicht erratbar, kein neues Secret nötig. Ein hartcodierter Fallback
 * wäre öffentlich bekannt (stand im Code) und damit wertlos; er ist
 * entfernt. Nur lokal (Dev, ohne Blob) gilt ein fester Dev-Wert.
 * Empfehlung bleibt: eigenes AUTH_SECRET in Vercel setzen.
 */
const SECRET = (() => {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const blobToken = process.env.BLOB_READ_WRITE_TOKEN;
  if (blobToken) {
    return createHash("sha256")
      .update(`myulo-session:${blobToken}`)
      .digest("hex");
  }
  if (process.env.NODE_ENV === "production") {
    console.warn(
      "[auth] Neither AUTH_SECRET nor BLOB_READ_WRITE_TOKEN is set — using a per-process random secret; sessions will not survive restarts.",
    );
    return randomBytes(32).toString("hex");
  }
  return "myulo-dev-secret";
})();

export type UserRole = "freelancer" | "client";

export type SessionUser = { email: string; name: string; role: UserRole };

export type StoredUser = {
  name: string;
  email: string;
  /**
   * Altbestand aus der Passwort-Ära: Wird seit dem passwortlosen
   * Login (9. Dez. 2026) weder gesetzt noch geprüft — der Login läuft
   * ausschließlich über Einmal-Codes per E-Mail. Das Feld bleibt im
   * Typ, damit alte Datensätze weiter lesbar sind.
   */
  passwordHash?: string;
  createdAt: string;
  /** Rolle im Marktplatz; fehlt sie (Alt-Konten), gilt „freelancer". */
  role?: UserRole;
  /**
   * E-Mail-Bestätigung (Masterbrand-Update): ISO-Zeitpunkt der
   * Bestätigung. `null` = Registrierung erzeugt, Bestätigung steht
   * aus. FEHLT das Feld (Bestandskonten vor diesem Update), gilt das
   * Konto als bestätigt — niemand wird nachträglich ausgesperrt.
   */
  emailVerifiedAt?: string | null;
  /**
   * Versandstatus der letzten Konto-Mail (Bestätigung/Login-Code):
   * „sent" = Resend hat angenommen, „pending" = Versand steht aus
   * (kein gültiger RESEND_API_KEY) — der Link wurde erzeugt, der
   * Zustand wird ehrlich geführt statt Erfolg vorzutäuschen.
   */
  mailStatus?: "sent" | "pending";
};

/** Bestätigt = Feld gesetzt ODER Bestandskonto ohne Feld. */
export function isEmailVerified(user: StoredUser | null): boolean {
  if (!user) return false;
  return user.emailVerifiedAt !== null;
}

/**
 * Demo-Konto – wird auf der Login-Seite offen ausgewiesen und ist per
 * 1-Klick-Demo-Zugang (/api/auth/demo) erreichbar; ein Passwort gibt
 * es nicht mehr.
 */
export const DEMO_USER: StoredUser = {
  name: "Demo-Freelancer",
  email: "demo@myulo.de",
  createdAt: "2026-12-08T00:00:00.000Z",
  role: "freelancer",
};

/** Client-Demo – zeigt die Auftraggeber-Seite des Marktplatzes (Phase 2). */
export const CLIENT_DEMO_USER: StoredUser = {
  name: "Demo-Client",
  email: "client@myulo.de",
  createdAt: "2026-12-09T00:00:00.000Z",
  role: "client",
};

/**
 * Stefan's personal test account — built in like the demo account, so
 * it works without the Blob store; it is also the admin account for
 * /app/admin. Der Zugang läuft wie überall über den E-Mail-Code auf
 * die hinterlegte Adresse bzw. die Admin-Adresse unten.
 */
export const TEST_USER: StoredUser = {
  name: "Stefan Dirnberger",
  email: "stefan@myulo.de",
  createdAt: "2026-12-08T00:00:00.000Z",
  role: "freelancer",
};

/** Accounts that may open the admin area (Stefan only). */
const ADMIN_EMAILS = new Set([
  TEST_USER.email,
  "stefandirnberger@viawen.com",
]);

export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.has(email.trim().toLowerCase());
}

/* ---------- Passwort (nur Inhaber-Konto, 10. Dez. 2026) ----------
 * Der Passwort-Login existiert AUSSCHLIESSLICH für die Admin-Konten
 * (Stefan): Solange der Mailversand (RESEND_API_KEY) fehlt, kann er
 * sich sonst gar nicht anmelden. Aktiviert wird das Passwort über
 * /api/auth/activate mit einem Schlüssel, den nur Stefan kennt
 * (Env-Var OWNER_SETUP_KEY, von ihm selbst in Vercel gesetzt — er
 * steht in keinem Code und in keinem Chat). Für alle anderen Konten
 * bleibt der Login passwortlos per Code. Hash: scrypt + Salt. */

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(
  password: string,
  stored: string | undefined,
): boolean {
  if (!stored || !stored.startsWith("scrypt:")) return false;
  const parts = stored.split(":");
  if (parts.length !== 3) return false;
  try {
    const salt = Buffer.from(parts[1], "hex");
    const expected = Buffer.from(parts[2], "hex");
    if (expected.length !== 64) return false;
    const actual = scryptSync(password, salt, 64);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

/* ---------- Session-Token (HMAC-signiert, kein Fremd-Paket nötig) ---------- */

function sign(payload: string): string {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      email: user.email,
      name: user.name,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(
  token: string | undefined,
): SessionUser | null {
  if (!token) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (!data.email || !data.exp || data.exp < Date.now() / 1000) return null;
    return {
      email: data.email,
      name: data.name || data.email,
      role: data.role === "client" ? "client" : "freelancer",
    };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
    secure: process.env.NODE_ENV === "production",
  };
}

/* ---------- Nutzer-Speicher: privater Vercel Blob (lokal: Temp-Datei) ---------- */

function userKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `users/${digest}.json`;
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function userTmpPath(email: string): string {
  return path.join(os.tmpdir(), `myulo-${userKey(email).replace(/\//g, "-")}`);
}

export async function findUser(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_USER.email) return DEMO_USER;
  if (normalized === TEST_USER.email) return TEST_USER;
  if (normalized === CLIENT_DEMO_USER.email) return CLIENT_DEMO_USER;
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      // useCache: false (Bugfix 9. Dez. 2026, wie in api-tokens.ts):
      // Der Nutzer-Datensatz wird unter demselben Pfadnamen
      // überschrieben (saveUser) — CDN-Cache-Lesen (Default von
      // get()) würde veraltete Stände liefern.
      const result = await get(userKey(normalized), {
        access: "private",
        useCache: false,
      });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      const text = await new Response(result.stream).text();
      return JSON.parse(text) as StoredUser;
    }
    // Lokaler Fallback ohne Blob (wie lib/auth-tokens.ts): Temp-Datei.
    return JSON.parse(
      await fs.readFile(userTmpPath(normalized), "utf8"),
    ) as StoredUser;
  } catch {
    return null;
  }
}

/** Nutzer-Datensatz schreiben (Blob; lokal Temp-Datei). */
async function writeUser(user: StoredUser): Promise<void> {
  const body = JSON.stringify(user, null, 2);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(userKey(user.email), body, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  // Atomar schreiben (Temp-Datei + Rename) wie in den Token-Libs —
  // kein Leser sieht einen halb geschriebenen Datensatz.
  const target = userTmpPath(user.email);
  const staging = `${target}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(staging, body, "utf8");
  await fs.rename(staging, target);
}

/**
 * Konto anlegen (passwortlos): Der erste erfolgreiche Code-Login mit
 * einer neuen E-Mail legt das Konto an. Die Adresse gilt damit als
 * bestätigt — der Code beweist den Postfach-Zugriff.
 */
export async function createUser(
  name: string,
  email: string,
  role: UserRole = "freelancer",
): Promise<StoredUser> {
  const user: StoredUser = {
    name,
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString(),
    role,
    emailVerifiedAt: new Date().toISOString(),
  };
  await writeUser(user);
  return user;
}

/** Nutzer-Datensatz zurückschreiben (Bestätigung, Mail-Status). */
export async function saveUser(user: StoredUser): Promise<void> {
  await writeUser(user);
}

/** E-Mail als bestätigt markieren (Verifizierungs-Link wurde eingelöst). */
export async function markEmailVerified(email: string): Promise<boolean> {
  const user = await findUser(email);
  if (!user || isEmailVerified(user)) return Boolean(user);
  user.emailVerifiedAt = new Date().toISOString();
  await saveUser(user);
  return true;
}

/**
 * Code-Login beweist den Postfach-Zugriff: Eine noch offene
 * E-Mail-Bestätigung eines Bestandskontos gilt damit als erledigt
 * (Migration der Passwort-Konten in den passwortlosen Login).
 */
export async function markVerifiedViaCodeLogin(user: StoredUser): Promise<void> {
  if (isEmailVerified(user) || isBuiltInEmail(user.email)) return;
  user.emailVerifiedAt = new Date().toISOString();
  await saveUser(user).catch(() => undefined);
}

/** Versandstatus der letzten Konto-Mail vermerken (ehrliche Führung). */
export async function noteMailStatus(
  email: string,
  status: "sent" | "pending",
): Promise<void> {
  const user = await findUser(email);
  if (!user || user.mailStatus === status) return;
  user.mailStatus = status;
  await saveUser(user).catch(() => undefined);
}

/** Eingebaute Konten (Demo/Test) sind keine echten Registrierungen. */
export function isBuiltInEmail(email: string): boolean {
  const n = email.trim().toLowerCase();
  return (
    n === DEMO_USER.email || n === TEST_USER.email || n === CLIENT_DEMO_USER.email
  );
}

/** Nutzer-Datensatz endgültig löschen (Konto-Löschung, DSGVO). */
export async function deleteUserRecord(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  if (blobAvailable()) {
    const { del } = await import("@vercel/blob");
    await del(userKey(normalized)).catch(() => undefined);
    return;
  }
  await fs.unlink(userTmpPath(normalized)).catch(() => undefined);
}
