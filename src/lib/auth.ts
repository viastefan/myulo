import { createHmac, createHash, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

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
  passwordHash: string;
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
   * Versandstatus der letzten Konto-Mail (Bestätigung/Reset):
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

/** Demo-Konto – wird auf der Login-Seite offen ausgewiesen. */
export const DEMO_USER: StoredUser = {
  name: "Demo-Freelancer",
  email: "demo@myulo.de",
  // Passwort: myulo-demo (nur gehasht hinterlegt, Hash wird zur Laufzeit geprüft)
  passwordHash: "",
  createdAt: "2026-12-08T00:00:00.000Z",
  role: "freelancer",
};
export const DEMO_PASSWORD = "myulo-demo";

/** Client-Demo – zeigt die Auftraggeber-Seite des Marktplatzes (Phase 2). */
export const CLIENT_DEMO_USER: StoredUser = {
  name: "Demo-Client",
  email: "client@myulo.de",
  passwordHash: "",
  createdAt: "2026-12-09T00:00:00.000Z",
  role: "client",
};
export const CLIENT_DEMO_PASSWORD = "myulo-client";

/**
 * Stefan's personal test account — built in like the demo account, so it
 * works without the Blob store. Only he gets the password (via the report);
 * it is also the admin account for /app/admin.
 */
export const TEST_USER: StoredUser = {
  name: "Stefan Dirnberger",
  email: "stefan@myulo.de",
  passwordHash: "",
  createdAt: "2026-12-08T00:00:00.000Z",
  role: "freelancer",
};
export const TEST_PASSWORD = "Myulo-Stefan-2026!";

/** Accounts that may open the admin area (Stefan only). */
const ADMIN_EMAILS = new Set([
  TEST_USER.email,
  "stefandirnberger@viawen.com",
]);

export function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.has(email.trim().toLowerCase());
}

/* ---------- Passwort-Hashing (scrypt, Salz pro Nutzer) ---------- */

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const derived = (await scryptAsync(password, salt, 64)) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return (
    derived.length === expected.length && timingSafeEqual(derived, expected)
  );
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

/* ---------- Nutzer-Speicher: privater Vercel Blob ---------- */

function userKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `users/${digest}.json`;
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function findUser(email: string): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (normalized === DEMO_USER.email) {
    if (!DEMO_USER.passwordHash) {
      DEMO_USER.passwordHash = await hashPassword(DEMO_PASSWORD);
    }
    return DEMO_USER;
  }
  if (normalized === TEST_USER.email) {
    if (!TEST_USER.passwordHash) {
      TEST_USER.passwordHash = await hashPassword(TEST_PASSWORD);
    }
    return TEST_USER;
  }
  if (normalized === CLIENT_DEMO_USER.email) {
    if (!CLIENT_DEMO_USER.passwordHash) {
      CLIENT_DEMO_USER.passwordHash = await hashPassword(CLIENT_DEMO_PASSWORD);
    }
    return CLIENT_DEMO_USER;
  }
  if (!blobAvailable()) return null;
  try {
    const { get } = await import("@vercel/blob");
    const result = await get(userKey(normalized), { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return JSON.parse(text) as StoredUser;
  } catch {
    return null;
  }
}

export async function createUser(
  name: string,
  email: string,
  password: string,
  role: UserRole = "freelancer",
): Promise<StoredUser> {
  const user: StoredUser = {
    name,
    email: email.trim().toLowerCase(),
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
    role,
    emailVerifiedAt: null,
  };
  if (!blobAvailable()) {
    throw new Error("blob-unavailable");
  }
  const { put } = await import("@vercel/blob");
  await put(userKey(user.email), JSON.stringify(user, null, 2), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
  });
  return user;
}

/** Nutzer-Datensatz zurückschreiben (Bestätigung, Passwort, Mail-Status). */
export async function saveUser(user: StoredUser): Promise<void> {
  if (!blobAvailable()) throw new Error("blob-unavailable");
  const { put } = await import("@vercel/blob");
  await put(userKey(user.email), JSON.stringify(user, null, 2), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

/** E-Mail als bestätigt markieren (Verifizierungs-Link wurde eingelöst). */
export async function markEmailVerified(email: string): Promise<boolean> {
  const user = await findUser(email);
  if (!user || isEmailVerified(user)) return Boolean(user);
  user.emailVerifiedAt = new Date().toISOString();
  await saveUser(user);
  return true;
}

/** Neues Passwort setzen (Reset-Flow) — Hash frisch mit neuem Salz. */
export async function updateUserPassword(
  email: string,
  newPassword: string,
): Promise<boolean> {
  const user = await findUser(email);
  if (!user) return false;
  user.passwordHash = await hashPassword(newPassword);
  // Ein erfolgreicher Reset beweist den Postfach-Zugriff — eine noch
  // offene Bestätigung gilt damit als erledigt.
  if (!isEmailVerified(user)) {
    user.emailVerifiedAt = new Date().toISOString();
  }
  await saveUser(user);
  return true;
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
  if (!blobAvailable()) return;
  const { del } = await import("@vercel/blob");
  await del(userKey(email)).catch(() => undefined);
}
