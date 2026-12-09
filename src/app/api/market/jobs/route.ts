import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  createJob,
  findJob,
  loadMarketStore,
  setJobStatus,
  type DirectJobCategory,
} from "@/lib/market";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";

export const runtime = "nodejs";

/**
 * Direkt-Jobs des Marktplatzes (Phase 2):
 * POST = neuen Job posten (jeder eingeloggte Nutzer, gedacht für Clients),
 * PATCH = eigenes Posting öffnen/schließen.
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanBudget(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return null;
  return Math.min(10000, Math.max(0, Math.round(n)));
}

export async function POST(req: Request) {
  if (!rateLimit("jobs-post:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const title = cleanText(payload.title, 120);
  const description = cleanText(payload.description, 2000);
  const company = cleanText(payload.company, 80) || user.name;
  const duration = cleanText(payload.duration, 60);
  const remote = cleanText(payload.remote, 60) || "Remote";
  const category: DirectJobCategory =
    payload.category === "quick" ? "quick" : "project";
  // Projektkategorie (Filterprofil): nur bekannte Schlüssel übernehmen.
  const field: CategoryKey | undefined = CATEGORIES.some(
    (c) => c.key === payload.field,
  )
    ? (payload.field as CategoryKey)
    : undefined;
  const budgetMin = cleanBudget(payload.budgetMin);
  const budgetMax = cleanBudget(payload.budgetMax);
  const skills = (typeof payload.skills === "string" ? payload.skills : "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 8);

  if (title.length < 3) {
    return NextResponse.json(
      { ok: false, error: "Please give the job a title." },
      { status: 400 },
    );
  }
  if (description.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please describe briefly what needs doing." },
      { status: 400 },
    );
  }
  if (!duration) {
    return NextResponse.json(
      { ok: false, error: "Please state how long it runs (e.g. “2 days”)." },
      { status: 400 },
    );
  }
  if (budgetMin === null || budgetMax === null || budgetMax < budgetMin) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid day-rate range." },
      { status: 400 },
    );
  }
  if (skills.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Please name at least one skill." },
      { status: 400 },
    );
  }

  const job = await createJob({
    title,
    description,
    company,
    clientName: user.name,
    clientEmail: user.email,
    budgetMin,
    budgetMax,
    skills,
    category,
    field,
    duration,
    remote,
  });
  return NextResponse.json({ ok: true, job });
}

export async function PATCH(req: Request) {
  if (!rateLimit("jobs-patch:" + clientIp(req), 20, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: { id?: string; status?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  if (!payload.id || (payload.status !== "open" && payload.status !== "closed")) {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const store = await loadMarketStore();
  const job = findJob(store, payload.id);
  if (!job) {
    return NextResponse.json({ ok: false, error: "Job not found." }, { status: 404 });
  }
  if (job.clientEmail !== user.email.trim().toLowerCase()) {
    return NextResponse.json(
      { ok: false, error: "This posting belongs to another account." },
      { status: 403 },
    );
  }
  await setJobStatus(store, job, payload.status);
  return NextResponse.json({ ok: true });
}
