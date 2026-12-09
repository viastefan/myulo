/**
 * Direkter Marktplatz (Phase 2 – Grundlagen):
 * Clients posten Jobs direkt auf Myulo (auch kleine, schnelle „Quick Jobs"),
 * Freelancer bewerben sich plattformintern mit einem Klick aus ihrem Profil.
 * Die Direkt-Jobs erscheinen in derselben Match-Ansicht wie die
 * aggregierten Plattform-Jobs — gekennzeichnet mit „Direct on Myulo".
 *
 * Speicherweg wie bei Alerts/Agent: privater Vercel Blob, lokal Temp-Datei.
 * Seed-Jobs liegen im Code (realistische Beispiele, als Demo erkennbar),
 * nutzererstellte Jobs und alle Bewerbungen im Store.
 */

import { createHash, randomUUID } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { Match } from "./data";

export type DirectJobCategory = "project" | "quick";

export type DirectJob = {
  id: string;
  title: string;
  description: string;
  /** Anzeigename des Auftraggebers (Firma / Projektlabel). */
  company: string;
  clientName: string;
  clientEmail: string;
  /** Tagessatz-Spanne in Euro. */
  budgetMin: number;
  budgetMax: number;
  skills: string[];
  category: DirectJobCategory;
  /** Freitext: „2 days", „6 weeks", „3 months" … */
  duration: string;
  /** Freitext: „Remote", „Hybrid, Munich" … */
  remote: string;
  status: "open" | "closed";
  createdAt: string;
  seed?: boolean;
};

export type DirectApplication = {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  freelancerEmail: string;
  freelancerName: string;
  message: string;
  status: "Sent";
  createdAt: string;
  seed?: boolean;
};

export type MarketStore = {
  jobs: DirectJob[];
  applications: DirectApplication[];
};

/* ---------- Seed-Daten: realistische Beispiel-Direktjobs ---------- */

export const CLIENT_DEMO_EMAIL = "client@myulo.de";

export const seedJobs: DirectJob[] = [
  {
    id: "seed-quick-checkout",
    title: "Fix a broken checkout flow",
    description:
      "Our WooCommerce checkout loses orders since the last plugin update: customers can pay, but the confirmation email and the order status never arrive. We need someone today or tomorrow who finds the cause and fixes it — no redesign, just a working checkout again.",
    company: "Online shop, Leipzig",
    clientName: "Demo client",
    clientEmail: "seed-client-1@myulo.de",
    budgetMin: 600,
    budgetMax: 750,
    skills: ["React", "TypeScript"],
    category: "quick",
    duration: "1–2 days",
    remote: "Remote",
    status: "open",
    createdAt: "2026-12-09T08:00:00.000Z",
    seed: true,
  },
  {
    id: "seed-project-logistics",
    title: "React dashboard for a logistics platform",
    description:
      "We are building the operations dashboard for our logistics platform: live shipment status, route views and a planning board for dispatchers. The API exists, the designs are ready — we need a senior React developer who builds the frontend with us over the next three months.",
    company: "Logistics startup, Munich",
    clientName: "Demo-Client",
    clientEmail: CLIENT_DEMO_EMAIL,
    budgetMin: 700,
    budgetMax: 850,
    skills: ["React", "TypeScript", "Next.js"],
    category: "project",
    duration: "3 months",
    remote: "Remote",
    status: "open",
    createdAt: "2026-12-08T10:00:00.000Z",
    seed: true,
  },
  {
    id: "seed-quick-widget",
    title: "Small booking widget for our practice website",
    description:
      "Our physiotherapy practice needs a small booking widget on the existing website: pick a treatment, pick a free slot, get a confirmation. The calendar runs on Google Calendar. Small, clean, finished this week if possible.",
    company: "Physio practice, Freiburg",
    clientName: "Demo client",
    clientEmail: "seed-client-2@myulo.de",
    budgetMin: 550,
    budgetMax: 700,
    skills: ["Next.js", "Tailwind CSS"],
    category: "quick",
    duration: "2–3 days",
    remote: "Remote",
    status: "open",
    createdAt: "2026-12-09T07:30:00.000Z",
    seed: true,
  },
  {
    id: "seed-project-api",
    title: "Node.js API for an internal reporting tool",
    description:
      "For an internal reporting tool we need a solid Node.js API: data imports from three sources, a small role model and scheduled PDF reports. Our own team covers the frontend. Start in January, about six weeks, two days a week on site in Hamburg are welcome but not required.",
    company: "Agency, Hamburg",
    clientName: "Demo client",
    clientEmail: "seed-client-3@myulo.de",
    budgetMin: 650,
    budgetMax: 800,
    skills: ["Node.js", "TypeScript"],
    category: "project",
    duration: "6 weeks",
    remote: "Hybrid, Hamburg",
    status: "open",
    createdAt: "2026-12-07T09:00:00.000Z",
    seed: true,
  },
];

/** Eine Seed-Bewerbung, damit das Client-Demo-Postfach nicht leer ist. */
export const seedApplications: DirectApplication[] = [
  {
    id: "seed-app-1",
    jobId: "seed-project-logistics",
    jobTitle: "React dashboard for a logistics platform",
    company: "Logistics startup, Munich",
    freelancerEmail: "demo@myulo.de",
    freelancerName: "Demo-Freelancer",
    message:
      "Applied with one click from my Myulo profile — my skills, day rate and verified project history are attached to this application.",
    status: "Sent",
    createdAt: "2026-12-09T08:24:00.000Z",
    seed: true,
  },
];

/* ---------- Score: dieselbe Profil-Basis wie die Demo-Matches ---------- */

const PROFILE_SKILLS = ["React", "TypeScript", "Next.js", "Node.js", "Tailwind CSS"];

export function scoreDirectJob(job: DirectJob): { score: number; reason: string } {
  const wanted = job.skills.map((s) => s.toLowerCase());
  const matched = PROFILE_SKILLS.filter((s) => wanted.includes(s.toLowerCase()));
  const ratio = wanted.length > 0 ? matched.length / wanted.length : 0;
  let score = 55 + Math.round(ratio * 35);
  if (job.budgetMax >= 700) score += 7;
  else if (job.budgetMax >= 600) score += 4;
  else if (job.budgetMax < 500) score -= 5;
  if (job.remote.toLowerCase().startsWith("remote")) score += 3;
  score = Math.max(40, Math.min(97, score));

  const skillPart =
    matched.length > 0
      ? `${matched.join(", ")} from your profile match${matched.length === 1 ? "es" : ""} the brief`
      : "The brief sits next to your core stack";
  const timePart =
    job.category === "quick"
      ? `a quick job (${job.duration}) that fits between projects`
      : `a ${job.duration} engagement`;
  const reason = `Posted directly on Myulo. ${skillPart} — ${timePart}, day rate €${job.budgetMin}–€${job.budgetMax} inside your range.`;
  return { score, reason };
}

/** Direkt-Job in die gemeinsame Match-Form bringen. */
export function directJobToMatch(
  job: DirectJob,
  appliedJobIds: Set<string>,
): Match {
  const { score, reason } = scoreDirectJob(job);
  return {
    id: `direct-${job.id}`,
    title: job.title,
    company: job.company,
    meta: `${job.remote} · ${job.duration} · €${job.budgetMin}–€${job.budgetMax} / day`,
    platform: "Myulo",
    score,
    reason,
    status: appliedJobIds.has(job.id) ? "Sent" : "New",
    jobText: job.description,
    origin: "direct",
    directJobId: job.id,
    quick: job.category === "quick",
  };
}

/* ---------- Persistenz ---------- */

const STORE_KEY = "market/store.json";

function tmpFile(): string {
  return path.join(os.tmpdir(), "myulo-market-store.json");
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function emptyStore(): MarketStore {
  return { jobs: [], applications: [] };
}

export async function loadMarketStore(): Promise<MarketStore> {
  if (blobAvailable()) {
    try {
      const { get } = await import("@vercel/blob");
      const result = await get(STORE_KEY, { access: "private" });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as MarketStore;
        return {
          jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
          applications: Array.isArray(parsed.applications)
            ? parsed.applications
            : [],
        };
      }
    } catch {
      // Fällt unten auf den leeren Store zurück.
    }
    return emptyStore();
  }
  try {
    const text = await fs.readFile(tmpFile(), "utf8");
    const parsed = JSON.parse(text) as MarketStore;
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    };
  } catch {
    return emptyStore();
  }
}

export async function saveMarketStore(store: MarketStore): Promise<void> {
  const body = JSON.stringify(store, null, 2);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(STORE_KEY, body, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.writeFile(tmpFile(), body, "utf8");
}

/** Alle Jobs: Seeds + Nutzer-Jobs (Nutzer-Version gewinnt bei gleicher ID). */
export function allJobs(store: MarketStore): DirectJob[] {
  const byId = new Map<string, DirectJob>();
  for (const j of seedJobs) byId.set(j.id, j);
  for (const j of store.jobs) byId.set(j.id, j);
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function allApplications(store: MarketStore): DirectApplication[] {
  const byId = new Map<string, DirectApplication>();
  for (const a of seedApplications) byId.set(a.id, a);
  for (const a of store.applications) byId.set(a.id, a);
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function findJob(store: MarketStore, id: string): DirectJob | null {
  return allJobs(store).find((j) => j.id === id) ?? null;
}

export async function createJob(
  input: Omit<DirectJob, "id" | "createdAt" | "status">,
): Promise<DirectJob> {
  const store = await loadMarketStore();
  const job: DirectJob = {
    ...input,
    id: randomUUID(),
    status: "open",
    createdAt: new Date().toISOString(),
  };
  store.jobs.push(job);
  await saveMarketStore(store);
  return job;
}

export async function setJobStatus(
  store: MarketStore,
  job: DirectJob,
  status: "open" | "closed",
): Promise<void> {
  const idx = store.jobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) {
    store.jobs[idx] = { ...store.jobs[idx], status };
  } else {
    // Seed-Job: als Override-Kopie in den Store übernehmen.
    store.jobs.push({ ...job, status, seed: true });
  }
  await saveMarketStore(store);
}

export async function createApplication(
  job: DirectJob,
  freelancer: { email: string; name: string },
): Promise<DirectApplication> {
  const store = await loadMarketStore();
  const application: DirectApplication = {
    id: randomUUID(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    freelancerEmail: freelancer.email.trim().toLowerCase(),
    freelancerName: freelancer.name,
    message:
      "Applied with one click from my Myulo profile — my skills, day rate and verified project history are attached to this application.",
    status: "Sent",
    createdAt: new Date().toISOString(),
  };
  store.applications.push(application);
  await saveMarketStore(store);
  return application;
}

/** Hash-Helfer (derzeit ungenutzt, für spätere Store-Schlüssel). */
export function emailDigest(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}
