/**
 * Admin data access: everything flows into the same private Blob store —
 * waitlist entries (waitlist/…), registered users (users/…), alert stores
 * (alerts/…). This module only reads and aggregates them for the admin area.
 * Without a Blob token (local dev) it returns empty lists plus a flag, so
 * the admin page can say honestly that storage is not connected yet.
 */

import type { LeadSource } from "@/lib/source";

export type AdminWaitlistEntry = {
  name: string;
  email: string;
  ts: string;
  source?: LeadSource;
};
export type AdminUser = { name: string; email: string; createdAt: string };
export type AdminAlertUser = {
  email: string;
  consentActive: boolean;
  consentAt: string | null;
  matchCount: number;
  latestTitles: string[];
};

export type AdminData = {
  storageConnected: boolean;
  waitlist: AdminWaitlistEntry[];
  users: AdminUser[];
  alerts: AdminAlertUser[];
};

async function readBlobJson<T>(pathname: string): Promise<T | null> {
  try {
    const { get } = await import("@vercel/blob");
    const result = await get(pathname, { access: "private" });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const text = await new Response(result.stream).text();
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function loadAdminData(): Promise<AdminData> {
  const empty: AdminData = {
    storageConnected: false,
    waitlist: [],
    users: [],
    alerts: [],
  };
  if (!process.env.BLOB_READ_WRITE_TOKEN) return empty;

  try {
    const { list } = await import("@vercel/blob");

    const [waitlistBlobs, userBlobs, alertBlobs] = await Promise.all([
      list({ prefix: "waitlist/", limit: 1000 }),
      list({ prefix: "users/", limit: 1000 }),
      list({ prefix: "alerts/", limit: 1000 }),
    ]);

    const waitlist = (
      await Promise.all(
        waitlistBlobs.blobs.map((b) => readBlobJson<AdminWaitlistEntry>(b.pathname)),
      )
    )
      .filter((e): e is AdminWaitlistEntry => Boolean(e?.email))
      .sort((a, b) => (a.ts < b.ts ? 1 : -1));

    const users = (
      await Promise.all(
        userBlobs.blobs.map((b) =>
          readBlobJson<{ name: string; email: string; createdAt: string }>(b.pathname),
        ),
      )
    )
      .filter((u): u is AdminUser => Boolean(u?.email))
      // Never expose password hashes — only the public fields are mapped.
      .map((u) => ({ name: u.name, email: u.email, createdAt: u.createdAt }))
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

    const alerts = (
      await Promise.all(
        alertBlobs.blobs.map((b) =>
          readBlobJson<{
            email: string;
            consent?: { active: boolean; at: string | null };
            matches?: Array<{ title: string }>;
          }>(b.pathname),
        ),
      )
    )
      .filter((a) => Boolean(a?.email))
      .map((a) => ({
        email: a!.email,
        consentActive: Boolean(a!.consent?.active),
        consentAt: a!.consent?.at ?? null,
        matchCount: a!.matches?.length ?? 0,
        latestTitles: (a!.matches ?? []).slice(0, 3).map((m) => m.title),
      }))
      .sort((x, y) => y.matchCount - x.matchCount);

    return { storageConnected: true, waitlist, users, alerts };
  } catch {
    return empty;
  }
}
