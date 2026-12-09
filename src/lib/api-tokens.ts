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

/**
 * Einzel-Datensatz pro Token (eigener Schlüssel, Fix Teil 2,
 * 9. Dez. 2026): Die geteilte Nutzer-Datei bleibt ein
 * Read-Modify-Write-Risiko, solange mehrere Server-Instanzen
 * parallel schreiben (Fluid) — eine Instanz-Sperre allein reicht
 * nicht, das hat der Live-Race-Test gezeigt (1 von 5 parallelen
 * Anlagen ging verloren). Deshalb trägt jeder Token zusätzlich
 * seinen EIGENEN Datensatz: Anlegen schreibt einen neuen Schlüssel
 * (kein Überschreiben fremder Einträge möglich), Widerruf
 * überschreibt nur diesen Datensatz mit revoked: true. verifyApiToken
 * prüft ZUERST diesen Datensatz; die Nutzer-Datei ist nur noch
 * Fallback für Alt-Tokens ohne Einzel-Datensatz (und die Liste).
 * lastUsedAt steht weiterhin nur im Hash-Index — der Prüfpfad
 * schreibt NIE in den Einzel-Datensatz, sonst könnte ein
 * verzögerter Schreibzugriff einen Widerruf zurückdrehen.
 */
type TokenRecord = {
  id?: string;
  email: string;
  hash: string;
  name: string;
  createdAt: string;
  revoked?: boolean;
};

/** Einzel-Datensätze liegen UNTER dem Nutzer-Präfix — so kann die
 * Token-Liste per Prefix-Listing (Blob `list` bzw. Temp-Verzeichnis)
 * alle Datensätze eines Kontos aufzählen, ohne je eine geteilte
 * Datei lesen zu müssen. */
function recordPrefix(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `apitokens/user/${digest}/tokens/`;
}

function recordKey(email: string, id: string): string {
  return `${recordPrefix(email)}${id}.json`;
}

/** Alt-Schlüssel aus der ersten Fix-Stufe (wenige Stunden alt) —
 * bleibt als Lese-Fallback bestehen. */
function legacyRecordKey(id: string): string {
  return `apitokens/token/${id}.json`;
}

async function readRecord(
  email: string,
  id: string,
): Promise<TokenRecord | null> {
  return (
    (await readJson<TokenRecord>(recordKey(email, id))) ??
    (await readJson<TokenRecord>(legacyRecordKey(id)))
  );
}

/** Alle Einzel-Datensätze eines Kontos aufzählen (ohne geteilte
 * Datei): Blob per Prefix-Listing, lokal über das Temp-Verzeichnis. */
async function listRecords(email: string): Promise<TokenRecord[]> {
  const prefix = recordPrefix(email);
  try {
    if (blobAvailable()) {
      const { list } = await import("@vercel/blob");
      const result = await list({ prefix, limit: 1000 });
      const records = await Promise.all(
        result.blobs.map(async (b) => {
          const r = await readJson<TokenRecord>(b.pathname);
          if (r && !r.id) {
            r.id = b.pathname.split("/").pop()?.replace(/\.json$/, "");
          }
          return r;
        }),
      );
      return records.filter((r): r is TokenRecord => r !== null);
    }
    const dir = os.tmpdir();
    const names = await fs.readdir(dir);
    const dashedPrefix = `myulo-${prefix.replace(/\//g, "-")}`;
    const mine = names.filter(
      (n) => n.startsWith(dashedPrefix) && !n.includes(".tmp"),
    );
    const records = await Promise.all(
      mine.map(async (n) => {
        try {
          const r = JSON.parse(
            await fs.readFile(path.join(dir, n), "utf8"),
          ) as TokenRecord;
          if (!r.id) {
            r.id = n.slice(dashedPrefix.length).replace(/\.json$/, "");
          }
          return r;
        } catch {
          return null;
        }
      }),
    );
    return records.filter((r): r is TokenRecord => r !== null);
  } catch {
    return [];
  }
}

/** Index-Eintrag pro Token-Hash. Trägt auch lastUsedAt — bewusst
 * NICHT in der Nutzer-Datei: verifyApiToken schreibt bei jedem
 * Zugriff hierher, und ein Schreibzugriff auf die Nutzer-Datei aus
 * dem Lese-Pfad konnte einen Widerruf durch einen veralteten Stand
 * wieder überschreiben (Race, beim Stufe-D-Livecheck gefunden). */
type TokenIndex = { email: string; id: string; lastUsedAt?: string | null };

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
      // useCache: false ist hier PFLICHT (Bugfix 9. Dez. 2026): Die
      // Token-Dateien werden bei Anlegen/Widerruf unter DEMSELBEN
      // Pfadnamen überschrieben, und get() liest standardmäßig aus
      // dem CDN-Cache (useCache: true) — ein frisch angelegtes Token
      // war damit in der gelesenen Nutzer-Datei noch nicht enthalten
      // und wurde als „Invalid or missing API token" abgelehnt, bis
      // der Cache irgendwann nachzog (Alt-Tokens liefen längst).
      // Origin-Lesen garantiert den aktuellen Stand — auch für den
      // Widerruf (ein widerrufenes Token darf nicht aus dem Cache
      // weiterleben).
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
  // Lokaler Fallback atomar: erst in eine Temp-Datei schreiben und
  // dann umbenennen — ein paralleler Leser sieht nie eine halb
  // geschriebene Datei.
  const target = tmpPath(key);
  const staging = `${target}.${process.pid}.${randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(staging, body, "utf8");
  await fs.rename(staging, target);
}

/**
 * Read-Modify-Write auf der geteilten Nutzer-Token-Datei
 * serialisieren (Race-Entschärfung, 9. Dez. 2026): Anlegen und
 * Widerrufen lesen die GANZE Datei, ändern sie und schreiben sie
 * zurück. Liefen zwei solcher Vorgänge auf demselben Konto parallel
 * (Demo-Konto wird von allen Testern geteilt!), konnte der später
 * schreibende Vorgang einen gerade angelegten Token-Eintrag mit
 * seinem veralteten Stand wieder überschreiben — der Index-Eintrag
 * blieb bestehen, das Token war in der Datei weg → 401. Die Kette
 * unten reiht alle Schreibvorgänge pro Konto innerhalb dieser
 * Instanz hintereinander; loadFile() läuft dabei immer INNERHALB
 * der Sperre und liest (dank useCache: false) den frischesten
 * Stand. Instanzübergreifend bleibt Blob eventual-konsistent —
 * dafür sorgt der frische Origin-Read im Prüfpfad.
 */
const userWriteChains = new Map<string, Promise<unknown>>();

function withUserWriteLock<T>(
  email: string,
  fn: () => Promise<T>,
): Promise<T> {
  const key = email.trim().toLowerCase();
  const prev = userWriteChains.get(key) ?? Promise.resolve();
  const run = prev.then(fn, fn);
  userWriteChains.set(
    key,
    run.then(
      () => undefined,
      () => undefined,
    ),
  );
  return run;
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

/** Index-Eintrag ungültig machen (Tombstone). Sicherer als ein
 * Delete über den Pfadnamen: Der Eintrag bleibt adressierbar und
 * sagt eindeutig „widerrufen" — kein Cache-/Race-Fenster, in dem ein
 * alter Stand das Token wieder gültig wirken lässt. */
async function tombstoneIndex(hash: string, id: string): Promise<void> {
  await writeJson(indexKey(hash), { email: "", id, revoked: true });
}

async function loadFile(email: string): Promise<TokenFile> {
  return (await readJson<TokenFile>(userKey(email))) ?? { tokens: [] };
}

export async function listApiTokens(email: string): Promise<ApiTokenMeta[]> {
  // Quelle 1: die Einzel-Datensätze (per Prefix aufgezählt,
  // rennfrei). Quelle 2: die Nutzer-Datei für Alt-Tokens ohne
  // Datensatz. Widerrufene Datensätze fliegen raus, selbst wenn
  // die Nutzer-Datei den Eintrag (Rennen) noch zeigt; Datensätze,
  // deren Datei-Eintrag in einem Rennen verloren ging, erscheinen
  // trotzdem — die Liste ist damit gegen beide Richtungen dicht.
  const [file, records] = await Promise.all([
    loadFile(email),
    listRecords(email),
  ]);
  const revokedIds = new Set(
    records.filter((r) => r.revoked && r.id).map((r) => r.id as string),
  );
  const byId = new Map<string, { name: string; createdAt: string; hash: string; lastUsedAt: string | null }>();
  for (const t of file.tokens) {
    if (revokedIds.has(t.id)) continue;
    byId.set(t.id, { name: t.name, createdAt: t.createdAt, hash: t.hash, lastUsedAt: t.lastUsedAt });
  }
  for (const r of records) {
    if (r.revoked || !r.id || byId.has(r.id)) continue;
    byId.set(r.id, { name: r.name, createdAt: r.createdAt, hash: r.hash, lastUsedAt: null });
  }
  const entries = await Promise.all(
    [...byId.entries()].map(async ([id, v]) => {
      const index = await readJson<TokenIndex>(indexKey(v.hash));
      return {
        id,
        name: v.name,
        createdAt: v.createdAt,
        lastUsedAt: index?.lastUsedAt ?? v.lastUsedAt,
      };
    }),
  );
  return entries.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function createApiToken(
  email: string,
  name: string,
): Promise<{ token: string; meta: ApiTokenMeta } | { error: string }> {
  return withUserWriteLock(email, async () => {
    const file = await loadFile(email);
    // Limit gegen die Vereinigungsmenge aus Datei + Datensätzen
    // prüfen — ein im Rennen verlorener Datei-Eintrag darf kein
    // sechstes Token durchrutschen lassen.
    const records = await listRecords(email);
    const activeIds = new Set(file.tokens.map((t) => t.id));
    for (const r of records) {
      if (!r.revoked && r.id) activeIds.add(r.id);
    }
    if (activeIds.size >= MAX_TOKENS_PER_USER) {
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
    // Einzel-Datensatz ZUERST: Ab hier ist das Token prüfbar und
    // in der Liste auffindbar, auch wenn der Nutzer-Datei-
    // Schreibzugriff danach in einem instanzübergreifenden
    // Rennen untergeht.
    await writeJson(recordKey(email, meta.id), {
      id: meta.id,
      email: email.trim().toLowerCase(),
      hash,
      name: meta.name,
      createdAt: meta.createdAt,
    } satisfies TokenRecord);
    file.tokens.push({ ...meta, hash });
    await writeJson(userKey(email), file);
    await writeJson(indexKey(hash), {
      email: email.trim().toLowerCase(),
      id: meta.id,
      lastUsedAt: null,
    } satisfies TokenIndex);
    return { token: plaintext, meta };
  });
}

/** Alle Tokens eines Kontos endgültig entfernen (Konto-Löschung):
 *  Nutzer-Datei löschen + jeden Index-Eintrag tombstonen, damit kein
 *  Token die Löschung überlebt. */
/** Einzel-Datensatz als widerrufen markieren (eigener Schlüssel,
 * kein Read-Modify-Write auf geteilten Dateien). */
async function revokeRecord(id: string, email: string, hash: string): Promise<void> {
  const existing = await readRecord(email, id);
  const body = {
    id,
    email,
    hash,
    name: existing?.name ?? "",
    createdAt: existing?.createdAt ?? "",
    revoked: true,
  } satisfies TokenRecord;
  await writeJson(recordKey(email, id), body);
  // Alt-Schlüssel aus der ersten Fix-Stufe sicherheitshalber
  // ebenfalls als widerrufen markieren, falls dort ein Datensatz liegt.
  if (await readJson<TokenRecord>(legacyRecordKey(id))) {
    await writeJson(legacyRecordKey(id), body);
  }
}

export async function deleteAllApiTokens(email: string): Promise<void> {
  return withUserWriteLock(email, async () => {
    const file = await loadFile(email);
    for (const t of file.tokens) {
      await revokeRecord(t.id, email.trim().toLowerCase(), t.hash);
      await tombstoneIndex(t.hash, t.id);
      await deleteKey(indexKey(t.hash));
    }
    try {
      if (blobAvailable()) {
        const { del } = await import("@vercel/blob");
        await del(userKey(email));
      } else {
        await fs.unlink(tmpPath(userKey(email)));
      }
    } catch {
      // Bereits weg — Zielzustand erreicht.
    }
  });
}

export async function revokeApiToken(
  email: string,
  id: string,
): Promise<boolean> {
  return withUserWriteLock(email, async () => {
    const file = await loadFile(email);
    const target = file.tokens.find((t) => t.id === id);
    // Fallback: Steht der Eintrag (nach einem verlorenen
    // Schreib-Rennen) nicht in der Nutzer-Datei, entscheidet der
    // Einzel-Datensatz — sonst ließe sich ein gültiges Token nie
    // widerrufen.
    const record = target
      ? null
      : await readRecord(email, id);
    const hash = target?.hash ?? (record && !record.revoked ? record.hash : null);
    if (!hash) return false;
    // Widerruf ZUERST im Einzel-Datensatz (der Prüfpfad liest ihn
    // vor der Nutzer-Datei), dann die Alt-Strukturen bereinigen.
    await revokeRecord(id, email.trim().toLowerCase(), hash);
    if (target) {
      file.tokens = file.tokens.filter((t) => t.id !== id);
      await writeJson(userKey(email), file);
    }
    await tombstoneIndex(hash, id);
    await deleteKey(indexKey(hash));
    return true;
  });
}

/**
 * Token prüfen → Besitzer. Sperr-Quelle ist der Einzel-Datensatz
 * des Tokens (revoked/Hash/Besitzer), für Alt-Tokens ohne
 * Datensatz die Nutzer-Datei. lastUsedAt wird NUR in den Index
 * geschrieben (best-effort), nie in Nutzer-Datei oder
 * Einzel-Datensatz: Ein veralteter Schreibzugriff von hier hat
 * sonst einen Widerruf überschrieben.
 */
export async function verifyApiToken(
  plaintext: string,
): Promise<{ email: string; id: string } | null> {
  if (!plaintext.startsWith("myulo_") || plaintext.length < 20) return null;
  const hash = hashToken(plaintext);
  const index = await readJson<TokenIndex>(indexKey(hash));
  if (!index || !index.email) return null;
  // Primärquelle: der Einzel-Datensatz des Tokens (eigener
  // Schlüssel, rennfrei). Existiert er, entscheidet er allein:
  // Hash + Besitzer müssen stimmen, revoked sperrt sofort.
  const record = await readRecord(index.email, index.id);
  if (record) {
    if (record.revoked || record.hash !== hash || record.email !== index.email) {
      return null;
    }
  } else {
    // Fallback für Alt-Tokens ohne Einzel-Datensatz: die
    // Nutzer-Datei ist die Sperr-Quelle (Stand vor dem Fix).
    const file = await loadFile(index.email);
    const stored = file.tokens.find((t) => t.id === index.id);
    if (!stored || stored.hash !== hash) return null;
  }
  void writeJson(indexKey(hash), {
    ...index,
    lastUsedAt: new Date().toISOString(),
  }).catch(() => undefined);
  return { email: index.email, id: index.id };
}
