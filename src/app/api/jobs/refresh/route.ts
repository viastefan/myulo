import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { timingSafeEqual } from "crypto";
import { SESSION_COOKIE, isAdminEmail, verifySessionToken } from "@/lib/auth";
import { loadLiveJobsStore, refreshLiveJobs } from "@/lib/live-jobs";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Live-Job-Feeds aktualisieren (Freelancer.com / RemoteOK /
 * We Work Remotely — öffentliche Feeds, keine Logins, keine Keys).
 * Aufrufwege:
 *  - Vercel Cron (vercel.json, alle 3 h): GET mit
 *    „Authorization: Bearer <CRON_SECRET>", sobald das Secret in
 *    Vercel gesetzt ist (Vercel sendet es dann automatisch).
 *  - Admin (Stefan) per POST aus der App heraus.
 *  - Solange kein CRON_SECRET gesetzt ist, ist der GET offen, aber
 *    wirkungsarm: Ein Refresh läuft höchstens alle 10 Minuten durch
 *    (Store-Zeitstempel), alles andere ist ein No-op mit Status.
 */

function cronAuthorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return true;
  const header = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(req: Request) {
  if (!cronAuthorized(req)) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized." },
      { status: 401 },
    );
  }
  const store = await loadLiveJobsStore();
  const ageMs = store.updatedAt
    ? Date.now() - new Date(store.updatedAt).getTime()
    : Infinity;
  if (ageMs < 10 * 60_000) {
    return NextResponse.json({
      ok: true,
      skipped: true,
      updatedAt: store.updatedAt,
      total: store.jobs.length,
      sources: store.sources,
    });
  }
  const fresh = await refreshLiveJobs();
  return NextResponse.json({
    ok: true,
    updatedAt: fresh.updatedAt,
    total: fresh.jobs.length,
    sources: fresh.sources,
  });
}

export async function POST(req: Request) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user || !isAdminEmail(user.email)) {
    return NextResponse.json(
      { ok: false, error: "Admin access required." },
      { status: 403 },
    );
  }
  const fresh = await refreshLiveJobs();
  return NextResponse.json({
    ok: true,
    updatedAt: fresh.updatedAt,
    total: fresh.jobs.length,
    sources: fresh.sources,
  });
}
