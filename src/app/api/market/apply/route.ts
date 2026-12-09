import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  allApplications,
  createApplication,
  findJob,
  loadMarketStore,
} from "@/lib/market";

export const runtime = "nodejs";

/**
 * Ein-Klick-Bewerbung auf einen Direkt-Job (Phase 2):
 * Die Bewerbung geht aus dem bestehenden Profil raus — kein Formular,
 * kein Anschreiben-Editor. Sie landet im Postfach des Clients und in
 * den „Applications" des Freelancers. Doppelt bewerben geht nicht.
 */

export async function POST(req: Request) {
  if (!rateLimit("apply:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: { jobId?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (!payload.jobId) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const store = await loadMarketStore();
  const job = findJob(store, payload.jobId);
  if (!job || job.status !== "open") {
    return NextResponse.json(
      { ok: false, error: "This job is no longer open." },
      { status: 404 },
    );
  }
  const email = user.email.trim().toLowerCase();
  if (job.clientEmail === email) {
    return NextResponse.json(
      { ok: false, error: "This is your own posting." },
      { status: 400 },
    );
  }
  const already = allApplications(store).some(
    (a) => a.jobId === job.id && a.freelancerEmail === email,
  );
  if (already) {
    return NextResponse.json(
      { ok: false, error: "You have already applied to this job." },
      { status: 409 },
    );
  }

  const application = await createApplication(job, {
    email: user.email,
    name: user.name,
  });
  return NextResponse.json({ ok: true, application });
}
