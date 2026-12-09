import { createHash, randomBytes } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

/**
 * Persönliche API-Tokens für „Works with Claude" (Masterplan Kap. 11,
 * Ausbau-Stufe B). Sicherheits-Regeln:
 * - Das Klartext-Token wird genau EINMAL bei der Erstellung gezeigt.
 * - Gespeichert wird nur der SHA-256-Hash (plus Metadaten) — aus dem
 *   Speicher lässt sich kein gültiges Token rekonstruieren.
 * - Tokens sind jederzeit widerrufbar; Widerruf löscht Hash + Index.
 * - Stufe B waren die Lese-Endpunkte; Stufe D ergänzt Entwürfe und
 *   freigegebene Aktionen (lib/claude-actions.ts) — mit denselben
 *   Leitplanken wie in der App (Kap. 11.2: Budget-/Score-Limits
 *   gelten ausnahmslos, auch über den Assistenten).
 */

export type ApiTokenMeta = {
  id: string;
  name: string;
  createdAt: string;
  lastUsedAt: string | null;
};

type StoredToken = ApiTokenMeta & { hash: string };
type TokenFile = { tokens: StoredToken[] };

const MAX_TOKENS_PER_USER = 5;

function hashToken(plaintext: string): string {
  return createHash("sha256").update(plaintext).digest("hex");
}

function userKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `apitokens/user/${digest}.json`;
}

function indexKey(hash: string): string {
  return `apitokens/hash/${hash}.json`;
}

function tmpPath(key: string): string {
  return path.join(os.tmpdir(), `myulo-${key.replace(/\//g, "-")}`);
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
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

async function writeJson(key: string, value: unknown): Promise<void> {
  const body = JSON.stringify(value);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(key, body, {
      access: "private",
      contentType: "application/json",
      allowOverwrite: true,
    });
    return;
  }
  await fs.writeFile(tmpPath(key), body, "utf8");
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
    // Löschen ist best-effort; der Nutzer-Eintrag ist die Sperr-Quelle.
  }
}

async function loadFile(email: string): Promise<TokenFile> {
  return (await readJson<TokenFile>(userKey(email))) ?? { tokens: [] };
}

export async function listApiTokens(email: string): Promise<ApiTokenMeta[]> {
  const file = await loadFile(email);
  return file.tokens.map(({ id, name, createdAt, lastUsedAt }) => ({
    id,
    name,
    createdAt,
    lastUsedAt,
  }));
}

export async function createApiToken(
  email: string,
  name: string,
): Promise<{ token: string; meta: ApiTokenMeta } | { error: string }> {
  const file = await loadFile(email);
  if (file.tokens.length >= MAX_TOKENS_PER_USER) {
    return { error: `At most ${MAX_TOKENS_PER_USER} tokens per account.` };
  }
  const plaintext = `myulo_${randomBytes(24).toString("hex")}`;
  const meta: ApiTokenMeta = {
    id: randomBytes(8).toString("hex"),
    name: name.trim().slice(0, 60) || "Claude",
    createdAt: new Date().toISOString(),
    lastUsedAt: null,
  };
  const hash = hashToken(plaintext);
  file.tokens.push({ ...meta, hash });
  await writeJson(userKey(email), file);
  await writeJson(indexKey(hash), { email: email.trim().toLowerCase(), id: meta.id });
  return { token: plaintext, meta };
}

export async function revokeApiToken(
  email: string,
  id: string,
): Promise<boolean> {
  const file = await loadFile(email);
  const target = file.tokens.find((t) => t.id === id);
  if (!target) return false;
  file.tokens = file.tokens.filter((t) => t.id !== id);
  await writeJson(userKey(email), file);
  await deleteKey(indexKey(target.hash));
  return true;
}

/** Token prüfen → Besitzer. Aktualisiert lastUsedAt (best-effort). */
export async function verifyApiToken(
  plaintext: string,
): Promise<{ email: string; id: string } | null> {
  if (!plaintext.startsWith("myulo_") || plaintext.length < 20) return null;
  const hash = hashToken(plaintext);
  const index = await readJson<{ email: string; id: string }>(indexKey(hash));
  if (!index) return null;
  const file = await loadFile(index.email);
  const stored = file.tokens.find((t) => t.id === index.id);
  if (!stored || stored.hash !== hash) return null;
  stored.lastUsedAt = new Date().toISOString();
  void writeJson(userKey(index.email), file).catch(() => undefined);
  return index;
}
