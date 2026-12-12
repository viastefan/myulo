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

import { randomUUID } from "crypto";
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
  /** Einheitliche Filter-Kategorie (lib/categories.ts); wird aus den Skills abgeleitet, wenn nicht gesetzt. */
  field?: CategoryKey;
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
  /** Kanal der Bewerbung: fehlt = Ein-Klick in der App; „claude" =
   * über Works with Claude ausgeführt (Stufe D, Kap. 11) — in der
   * Bewerbungs-Übersicht sichtbar gekennzeichnet. */
  via?: "claude";
  /** Bei via „claude": der Assistenten-Entwurf, aus dem sie entstand. */
  draftId?: string;
};

/**
 * Team-Anfrage (Masterplan Kap. 20.8, Phase 1): die ehrliche Grundlage
 * der Team-Aufträge, solange es noch keine automatische Zusammenstellung
 * gibt. Clients merken ein Vorhaben vor (kind „client"), Freelancer
 * hinterlegen ihr Interesse als Mitwirkende (kind „freelancer"). Status
 * ist immer „Vorgemerkt" — kein Team-Vorschlag, kein Projekt-Raum,
 * keine erfundene Besetzung.
 */
export type TeamRequest = {
  id: string;
  kind: "client" | "freelancer";
  email: string;
  name: string;
  /** Das Vorhaben in den Worten des Clients (nur kind „client"). */
  project: string;
  /** Gewünschte Team-Größe (nur kind „client"; 0 bei Freelancern). */
  teamSize: number;
  /** Gewünschte Rollen (Client) bzw. eigene Rollen/Skills (Freelancer), Freitext. */
  roles: string;
  /** Startfenster als Freitext („ab Januar", „in 4 Wochen" …). */
  start: string;
  status: "Vorgemerkt";
  createdAt: string;
};

export type MarketStore = {
  jobs: DirectJob[];
  applications: DirectApplication[];
  requests: ClientRequest[];
  teamRequests: TeamRequest[];
};

/**
 * Direkt-Anfrage eines Clients an einen Freelancer (Client-Chat,
 * Stufe C): die umgekehrte Bewerbung — sie landet im Postfach des
 * Freelancers wie eine eingehende Anfrage.
 */
export type ClientRequest = {
  id: string;
  clientEmail: string;
  clientName: string;
  freelancerEmail: string;
  freelancerName: string;
  /** Der Bedarf in den Worten des Clients (aus dem Chat). */
  need: string;
  /** Stufe E: true, wenn `need` ein strukturiertes Briefing ist
   *  (Aufgabe/Kategorie/Skills/Budget/Start/Ort/Dauer als Zeilen). */
  briefing?: boolean;
  category: string;
  budgetMax: number;
  start: string;
  status: "Sent";
  createdAt: string;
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
    field: "web",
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
    field: "web",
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
    field: "web",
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
    field: "backend",
    duration: "6 weeks",
    remote: "Hybrid, Hamburg",
    status: "open",
    createdAt: "2026-12-07T09:00:00.000Z",
    seed: true,
  },
  // Nicht-IT-Seeds (Paket „Alle Freelancer-Jobs“): Die Kategorie-Welt ist
  // über IT hinaus offen — Score-System gilt unverändert für alle.
  {
    id: "seed-quick-umzug",
    title: "Umzugshelfer mit Führerschein für Wohnungsumzug in München",
    description:
      "Wir ziehen am Samstag eine 3-Zimmer-Wohnung innerhalb von München um (Sendling → Schwabing). Gesucht: ein zuverlässiger Helfer mit Führerschein Klasse B, der den Transporter fährt und beim Tragen und der Möbelmontage hilft. Verpflegung und Trinkgeld inklusive.",
    company: "Familie Berger, München",
    clientName: "Demo client",
    clientEmail: "seed-client-4@myulo.de",
    budgetMin: 200,
    budgetMax: 280,
    skills: ["Führerschein Klasse B", "Möbelmontage", "Körperliche Belastbarkeit"],
    category: "quick",
    field: "umzug",
    duration: "1 day",
    remote: "On-site, Munich",
    status: "open",
    createdAt: "2026-12-09T09:15:00.000Z",
    seed: true,
  },
  {
    id: "seed-project-reinigung",
    title: "Büroreinigung zweimal pro Woche (Landshut)",
    description:
      "Unser Büro (ca. 240 m², 12 Arbeitsplätze, Küche, zwei Sanitärbereiche) braucht eine zuverlässige Reinigungskraft, zweimal pro Woche abends nach 18 Uhr. Material wird gestellt. Langfristige Zusammenarbeit gewünscht, Rechnung oder Minijob — beides möglich.",
    company: "Kanzlei am Isartor, Landshut",
    clientName: "Demo client",
    clientEmail: "seed-client-5@myulo.de",
    budgetMin: 160,
    budgetMax: 220,
    skills: ["Büroreinigung", "Zuverlässigkeit"],
    category: "project",
    field: "reinigung",
    duration: "2 days / week, ongoing",
    remote: "On-site, Landshut",
    status: "open",
    createdAt: "2026-12-08T16:40:00.000Z",
    seed: true,
  },
  {
    id: "seed-quick-messe",
    title: "Messebetreuung für drei Tage auf der Fachmesse in München",
    description:
      "Für unseren Stand auf einer Fachmesse suchen wir eine freundliche Betreuung: Besucher empfangen, Gespräche führen, Leads erfassen. Englisch sicher, Erfahrung als Hostess oder im Service willkommen. Einweisung am ersten Morgen, Outfit wird gestellt.",
    company: "Maschinenbau GmbH, Augsburg",
    clientName: "Demo client",
    clientEmail: "seed-client-6@myulo.de",
    budgetMin: 220,
    budgetMax: 300,
    skills: ["Messebetreuung", "Englisch", "Gastgeber-Erfahrung"],
    category: "quick",
    field: "events",
    duration: "3 days",
    remote: "On-site, Munich",
    status: "open",
    createdAt: "2026-12-09T06:50:00.000Z",
    seed: true,
  },
  {
    id: "seed-project-uebersetzung",
    title: "Fachübersetzung DE → EN für unsere Produktdokumentation",
    description:
      "Unsere Produktdokumentation (ca. 180 Seiten, IT-/Software-Kontext) soll von Deutsch nach Englisch übersetzt werden — fachlich sauber, terminologisch konsistent, mit CAT-Tool. Zeitraum zwei Wochen, vollständig remote, Rückfragen direkt an unser Produktteam.",
    company: "Softwarehaus, Regensburg",
    clientName: "Demo client",
    clientEmail: "seed-client-7@myulo.de",
    budgetMin: 350,
    budgetMax: 450,
    skills: ["Übersetzung DE–EN", "Fachtexte IT", "CAT-Tools"],
    category: "project",
    field: "text",
    duration: "2 weeks",
    remote: "Remote",
    status: "open",
    createdAt: "2026-12-08T12:20:00.000Z",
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

/* ---------- Score: zentrale Engine (lib/score.ts) ----------
 * Direkt-Jobs werden mit denselben sechs Komponenten bewertet wie
 * alle anderen Matches — Teilwerte kommen aus der Engine, nicht aus
 * einer eigenen Formel. Profil-Basis = der Demo-Freelancer-Datensatz. */

import {
  buildBreakdown,
  demoMarketFreelancer,
  type ScoreBreakdown,
} from "./score";
import { categoryForSkills, type CategoryKey } from "./categories";

/**
 * Score-Memo (Performance): Listen-Ansichten bewerten dieselben Jobs
 * bei jedem Request neu — das Ergebnis hängt nur an den Job-Feldern,
 * also wird es pro Inhalts-Stand einmal gerechnet und wiederverwendet
 * (Score-Berechnung entdoppelt). Schlüssel = alle score-relevanten
 * Felder; ändert sich ein Job, ändert sich der Schlüssel.
 */
const scoreMemo = new Map<
  string,
  { score: number; reason: string; breakdown: ScoreBreakdown }
>();

export function scoreDirectJob(job: DirectJob): {
  score: number;
  reason: string;
  breakdown: ScoreBreakdown;
} {
  const memoKey = [
    job.id,
    job.skills.join(","),
    job.remote,
    job.budgetMin,
    job.budgetMax,
    job.seed ? "seed" : "live",
    job.category,
    job.duration,
  ].join("|");
  const hit = scoreMemo.get(memoKey);
  if (hit) return hit;
  const result = computeDirectJobScore(job);
  if (scoreMemo.size > 500) scoreMemo.clear();
  scoreMemo.set(memoKey, result);
  return result;
}

function computeDirectJobScore(job: DirectJob): {
  score: number;
  reason: string;
  breakdown: ScoreBreakdown;
} {
  const wanted = job.skills.map((s) => s.toLowerCase());
  const matched = demoMarketFreelancer.skills.filter((s) =>
    wanted.includes(s.toLowerCase()),
  );
  const ratio = wanted.length > 0 ? matched.length / wanted.length : 0;
  const remote = job.remote.toLowerCase();

  const breakdown = buildBreakdown({
    skills: Math.round(ratio * 100),
    // Client-Seite des Trust Record: Seed-Clients sind als Demo
    // etabliert markiert, neue Clients starten mit einem Basiswert.
    trust: job.seed ? 82 : 68,
    availability: remote.startsWith("remote")
      ? 95
      : remote.includes("hybrid")
        ? 65
        : 45,
    budget:
      job.budgetMax >= 700
        ? 92
        : job.budgetMax >= 600
          ? 78
          : job.budgetMax >= 500
            ? 60
            : 38,
    reliability: job.seed ? 88 : 75,
    locale: remote.startsWith("remote") ? 92 : 78,
  });

  const skillPart =
    matched.length > 0
      ? `${matched.join(", ")} from your profile match${matched.length === 1 ? "es" : ""} the brief`
      : "The brief sits next to your core stack";
  const timePart =
    job.category === "quick"
      ? `a quick job (${job.duration}) that fits between projects`
      : `a ${job.duration} engagement`;
  const reason = `Posted directly on Myulo. ${skillPart} — ${timePart}, day rate €${job.budgetMin}–€${job.budgetMax} inside your range.`;
  return { score: breakdown.total, reason, breakdown };
}

/** Direkt-Job in die gemeinsame Match-Form bringen. */
export function directJobToMatch(
  job: DirectJob,
  appliedJobIds: Set<string>,
): Match {
  const { score, reason, breakdown } = scoreDirectJob(job);
  return {
    id: `direct-${job.id}`,
    title: job.title,
    company: job.company,
    meta: `${job.remote} · ${job.duration} · €${job.budgetMin}–€${job.budgetMax} / day`,
    platform: "Myulo",
    score,
    breakdown,
    reason,
    status: appliedJobIds.has(job.id) ? "Sent" : "New",
    jobText: job.description,
    rateLabel:
      job.budgetMin > 0 && job.budgetMin < job.budgetMax
        ? `€${job.budgetMin}–${job.budgetMax}`
        : `€${job.budgetMax}`,
    skills: job.skills,
    facts: {
      budget: `€${job.budgetMin}–€${job.budgetMax} / day`,
      duration: job.duration,
      place: job.remote,
    },
    category: job.field ?? categoryForSkills(job.skills),
    origin: "direct",
    directJobId: job.id,
    quick: job.category === "quick",
  };
}

/* ---------- Persistenz ----------
 * Ein Blob pro Job und pro Bewerbung (market/jobs/<id>.json,
 * market/applications/<id>.json) — dasselbe Muster wie Nutzer- und
 * Agent-Daten. Bewusst KEINE gemeinsame Store-Datei: Deren
 * Read-Modify-Write auf einem Pfad hat auf Produktion Daten verloren
 * (zeitversetzt gelesene, veraltete Stände haben neuere überschrieben).
 * Neue Pfade sind schreib-einmalig und damit frei von diesem Rennen;
 * nur der Status eines Jobs überschreibt seinen eigenen Pfad (Inhalt
 * ändert sich sonst nie). Lokal (ohne Blob-Token) liegt alles in einer
 * tmp-Datei — ein Prozess, kein Rennen. */

const JOBS_PREFIX = "market/jobs/";
const APPS_PREFIX = "market/applications/";
const REQUESTS_PREFIX = "market/requests/";
const TEAM_REQUESTS_PREFIX = "market/team-requests/";
const jobKey = (id: string) => `${JOBS_PREFIX}${id}.json`;
const appKey = (id: string) => `${APPS_PREFIX}${id}.json`;
const requestKey = (id: string) => `${REQUESTS_PREFIX}${id}.json`;
const teamRequestKey = (id: string) => `${TEAM_REQUESTS_PREFIX}${id}.json`;

function tmpFile(): string {
  return path.join(os.tmpdir(), "myulo-market-store.json");
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function emptyStore(): MarketStore {
  return { jobs: [], applications: [], requests: [], teamRequests: [] };
}

async function readBlobJson<T>(key: string): Promise<T | null> {
  try {
    const { get } = await import("@vercel/blob");
    const result = await get(key, { access: "private" });
    if (result && result.statusCode === 200 && result.stream) {
      const text = await new Response(result.stream).text();
      return JSON.parse(text) as T;
    }
  } catch {
    // Einzelner Datensatz nicht lesbar — überspringen statt alles zu verlieren.
  }
  return null;
}

async function writeBlobJson(key: string, value: unknown): Promise<void> {
  const { put } = await import("@vercel/blob");
  await put(key, JSON.stringify(value, null, 2), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
  });
}

async function loadTmpStore(): Promise<MarketStore> {
  try {
    const text = await fs.readFile(tmpFile(), "utf8");
    const parsed = JSON.parse(text) as MarketStore;
    return {
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
      teamRequests: Array.isArray(parsed.teamRequests) ? parsed.teamRequests : [],
    };
  } catch {
    return emptyStore();
  }
}

async function saveTmpStore(store: MarketStore): Promise<void> {
  await fs.writeFile(tmpFile(), JSON.stringify(store, null, 2), "utf8");
}

/**
 * Lese-Cache (Performance, Masterbrand-Update): Der Blob-Stand wird
 * pro Instanz für 20 s wiederverwendet, statt bei jedem Request alle
 * Job-/Bewerbungs-/Anfrage-Blobs einzeln zu laden. Schreibpfade
 * invalidieren den Cache sofort; andere Instanzen sehen Änderungen
 * spätestens nach Ablauf der 20 s (für den Marktplatz-MVP tragbar).
 */
const MARKET_CACHE_TTL_MS = 20_000;
let marketCache: { at: number; store: MarketStore } | null = null;

export function invalidateMarketCache(): void {
  marketCache = null;
}

export async function loadMarketStore(): Promise<MarketStore> {
  if (!blobAvailable()) return loadTmpStore();
  if (marketCache && Date.now() - marketCache.at < MARKET_CACHE_TTL_MS) {
    return marketCache.store;
  }
  try {
    const { list } = await import("@vercel/blob");
    const [jobList, appList, requestList, teamRequestList] = await Promise.all([
      list({ prefix: JOBS_PREFIX, limit: 1000 }),
      list({ prefix: APPS_PREFIX, limit: 1000 }),
      list({ prefix: REQUESTS_PREFIX, limit: 1000 }),
      list({ prefix: TEAM_REQUESTS_PREFIX, limit: 1000 }),
    ]);
    const jobs = (
      await Promise.all(
        jobList.blobs.map((b) => readBlobJson<DirectJob>(b.pathname)),
      )
    ).filter((j): j is DirectJob => j !== null);
    const applications = (
      await Promise.all(
        appList.blobs.map((b) => readBlobJson<DirectApplication>(b.pathname)),
      )
    ).filter((a): a is DirectApplication => a !== null);
    const requests = (
      await Promise.all(
        requestList.blobs.map((b) => readBlobJson<ClientRequest>(b.pathname)),
      )
    ).filter((r): r is ClientRequest => r !== null);
    const teamRequests = (
      await Promise.all(
        teamRequestList.blobs.map((b) => readBlobJson<TeamRequest>(b.pathname)),
      )
    ).filter((t): t is TeamRequest => t !== null);
    const store = { jobs, applications, requests, teamRequests };
    marketCache = { at: Date.now(), store };
    return store;
  } catch {
    return emptyStore();
  }
}

/**
 * Alle Marktplatz-Daten eines Kontos endgültig löschen (DSGVO,
 * Konto-Löschung): eigene Jobs (als Client), eigene Bewerbungen
 * (als Freelancer) und Direkt-Anfragen in beiden Rollen.
 */
export async function deleteMarketDataForUser(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  const ownsJob = (j: DirectJob) => j.clientEmail === normalized;
  const ownsApp = (a: DirectApplication) => a.freelancerEmail === normalized;
  const ownsReq = (r: ClientRequest) =>
    r.clientEmail === normalized || r.freelancerEmail === normalized;
  const ownsTeamReq = (t: TeamRequest) => t.email === normalized;
  if (blobAvailable()) {
    const store = await loadMarketStore();
    const { del } = await import("@vercel/blob");
    const keys = [
      ...store.jobs.filter(ownsJob).map((j) => jobKey(j.id)),
      ...store.applications.filter(ownsApp).map((a) => appKey(a.id)),
      ...store.requests.filter(ownsReq).map((r) => requestKey(r.id)),
      ...(store.teamRequests ?? []).filter(ownsTeamReq).map((t) => teamRequestKey(t.id)),
    ];
    await Promise.all(keys.map((k) => del(k).catch(() => undefined)));
    invalidateMarketCache();
    return;
  }
  const store = await loadTmpStore();
  store.jobs = store.jobs.filter((j) => !ownsJob(j));
  store.applications = store.applications.filter((a) => !ownsApp(a));
  store.requests = (store.requests ?? []).filter((r) => !ownsReq(r));
  store.teamRequests = (store.teamRequests ?? []).filter((t) => !ownsTeamReq(t));
  await saveTmpStore(store);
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
  const job: DirectJob = {
    ...input,
    id: randomUUID(),
    status: "open",
    createdAt: new Date().toISOString(),
  };
  if (blobAvailable()) {
    // Neuer Pfad, kein vorheriges Lesen nötig — kein Schreib-Rennen.
    await writeBlobJson(jobKey(job.id), job);
    invalidateMarketCache();
    return job;
  }
  const store = await loadTmpStore();
  store.jobs.push(job);
  await saveTmpStore(store);
  return job;
}

export async function setJobStatus(
  store: MarketStore,
  job: DirectJob,
  status: "open" | "closed",
): Promise<void> {
  const updated: DirectJob = { ...job, status };
  if (blobAvailable()) {
    // Überschreibt nur den eigenen Pfad des Jobs (auch für Seed-Jobs:
    // deren Override-Kopie liegt dann unter ihrer Seed-ID).
    await writeBlobJson(jobKey(job.id), updated);
    invalidateMarketCache();
    return;
  }
  const idx = store.jobs.findIndex((j) => j.id === job.id);
  if (idx >= 0) {
    store.jobs[idx] = updated;
  } else {
    store.jobs.push(updated);
  }
  await saveTmpStore(store);
}

export async function createApplication(
  job: DirectJob,
  freelancer: { email: string; name: string },
  opts?: { message?: string; via?: "claude"; draftId?: string },
): Promise<DirectApplication> {
  const application: DirectApplication = {
    id: randomUUID(),
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    freelancerEmail: freelancer.email.trim().toLowerCase(),
    freelancerName: freelancer.name,
    message:
      opts?.message ??
      "Applied with one click from my Myulo profile — my skills, day rate and verified project history are attached to this application.",
    status: "Sent",
    createdAt: new Date().toISOString(),
    ...(opts?.via ? { via: opts.via } : {}),
    ...(opts?.draftId ? { draftId: opts.draftId } : {}),
  };
  if (blobAvailable()) {
    await writeBlobJson(appKey(application.id), application);
    invalidateMarketCache();
    return application;
  }
  const store = await loadTmpStore();
  store.applications.push(application);
  await saveTmpStore(store);
  return application;
}

/** Alle Direkt-Anfragen, neueste zuerst. */
export function allRequests(store: MarketStore): ClientRequest[] {
  return [...(store.requests ?? [])].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function createClientRequest(
  input: Omit<ClientRequest, "id" | "createdAt" | "status">,
): Promise<ClientRequest> {
  const request: ClientRequest = {
    ...input,
    freelancerEmail: input.freelancerEmail.trim().toLowerCase(),
    id: randomUUID(),
    status: "Sent",
    createdAt: new Date().toISOString(),
  };
  if (blobAvailable()) {
    await writeBlobJson(requestKey(request.id), request);
    invalidateMarketCache();
    return request;
  }
  const store = await loadTmpStore();
  store.requests = [...(store.requests ?? []), request];
  await saveTmpStore(store);
  return request;
}

/** Alle Team-Anfragen (Kap. 20.8), neueste zuerst. */
export function allTeamRequests(store: MarketStore): TeamRequest[] {
  return [...(store.teamRequests ?? [])].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export async function createTeamRequest(
  input: Omit<TeamRequest, "id" | "createdAt" | "status">,
): Promise<TeamRequest> {
  const request: TeamRequest = {
    ...input,
    email: input.email.trim().toLowerCase(),
    id: randomUUID(),
    status: "Vorgemerkt",
    createdAt: new Date().toISOString(),
  };
  if (blobAvailable()) {
    await writeBlobJson(teamRequestKey(request.id), request);
    invalidateMarketCache();
    return request;
  }
  const store = await loadTmpStore();
  store.teamRequests = [...(store.teamRequests ?? []), request];
  await saveTmpStore(store);
  return request;
}
