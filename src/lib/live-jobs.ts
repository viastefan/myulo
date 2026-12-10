/**
 * Live-Jobs aus öffentlichen Feeds (10. Dez. 2026):
 * Myulo holt echte, aktuelle Projekte von den Plattformen, die einen
 * öffentlichen Feed OHNE Login und OHNE API-Key anbieten:
 *  - Freelancer.com — öffentliche Projects-API (projects/active)
 *  - RemoteOK — öffentliche API (Attribution: Quelle + Original-Link
 *    stehen auf jeder Karte, wie von RemoteOK verlangt)
 *  - We Work Remotely — öffentlicher RSS-Feed (Programming)
 *
 * Alle anderen Plattformen haben keinen solchen Feed: Ihre Jobs
 * kommen weiter über das Alert-Modell aus der EIGENEN Sitzung des
 * Freelancers (lib/connections.ts) — es wird nichts gescraped und
 * nichts erfunden. Schlägt ein Feed fehl, bleiben seine letzten
 * Jobs im Store; der Fehler steht ehrlich im Quellen-Status.
 *
 * Aktualisierung: Lazy-Refresh beim ersten Seitenaufruf, wenn der
 * Stand älter als 3 h ist, plus Vercel Cron als täglicher Backstop
 * (vercel.json — häufigere Crons wären plan-abhängig). Speicher:
 * privater Vercel Blob, lokal Temp-Datei (Muster wie lib/market.ts).
 */

import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { AiProfile } from "./ai";
import type { Match } from "./data";
import {
  buildMeta,
  scoreAlertRuleBased,
  type ParsedAlert,
} from "./alert-parse";
import { categoryForSkills } from "./categories";
import { extractSkillsFromText } from "./profiles";

export type LiveJob = {
  /** Quellen-ID, z. B. „freelancer-com:40860271". */
  id: string;
  /** Plattform-ID aus platforms.json. */
  platformId: string;
  /** Anzeige-Name der Plattform. */
  platform: string;
  title: string;
  company: string;
  description: string;
  skills: string[];
  /** Budget-Anzeige in Original-Währung, z. B. „€250–750". */
  budgetLabel?: string;
  /** Tagessatz-Äquivalent in EUR (nur Stunden-Projekte) — Score-Basis. */
  rateDay: number | null;
  /** Anzeige des Satzes, z. B. „€120 / Tag". */
  rateLabel?: string;
  remoteMode: "remote" | "hybrid" | "onsite" | "";
  location: string;
  durationLabel?: string;
  link: string;
  publishedAt: string; // ISO
  language: string;
};

export type LiveSourceStatus = {
  id: string;
  ok: boolean;
  count: number;
  error?: string;
  at: string;
};

export type LiveJobsStore = {
  updatedAt: string | null;
  jobs: LiveJob[];
  sources: LiveSourceStatus[];
};

const STORE_KEY = "livejobs/store.json";
const STALE_MS = 3 * 60 * 60_000;
const MAX_JOBS = 350;
/** 1 EUR in USD (Freelancer.com liefert exchange_rate als USD-Wert
 *  einer Währungs-Einheit; EUR selbst steht bei ~1,079). */
const EUR_USD = 1.079;

function tmpFile(): string {
  return path.join(os.tmpdir(), "myulo-livejobs-store.json");
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function emptyStore(): LiveJobsStore {
  return { updatedAt: null, jobs: [], sources: [] };
}

let storeCache: { at: number; store: LiveJobsStore } | null = null;

export async function loadLiveJobsStore(): Promise<LiveJobsStore> {
  if (storeCache && Date.now() - storeCache.at < 60_000) {
    return storeCache.store;
  }
  let store = emptyStore();
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      const result = await get(STORE_KEY, {
        access: "private",
        useCache: false,
      });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as LiveJobsStore;
        store = {
          updatedAt: parsed.updatedAt ?? null,
          jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
          sources: Array.isArray(parsed.sources) ? parsed.sources : [],
        };
      }
    } else {
      const text = await fs.readFile(tmpFile(), "utf8");
      const parsed = JSON.parse(text) as LiveJobsStore;
      store = {
        updatedAt: parsed.updatedAt ?? null,
        jobs: Array.isArray(parsed.jobs) ? parsed.jobs : [],
        sources: Array.isArray(parsed.sources) ? parsed.sources : [],
      };
    }
  } catch {
    store = emptyStore();
  }
  storeCache = { at: Date.now(), store };
  return store;
}

async function saveLiveJobsStore(store: LiveJobsStore): Promise<void> {
  const body = JSON.stringify(store, null, 2);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(STORE_KEY, body, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
  } else {
    await fs.writeFile(tmpFile(), body, "utf8");
  }
  storeCache = { at: Date.now(), store };
}

/* ---------------- Helfer ---------------- */

function stripHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function decodeXmlEntities(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");
}

async function fetchText(url: string, timeoutMs = 20_000): Promise<string> {
  const res = await fetch(url, {
    headers: {
      "user-agent":
        "MyuloBot/1.0 (+https://myulo.de; public feed reader)",
      accept: "application/json, application/rss+xml, text/xml, */*",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function moneyLabel(
  min: number | null | undefined,
  max: number | null | undefined,
  sign: string,
): string | undefined {
  const fmt = (n: number) =>
    n >= 1000 ? `${Math.round(n / 100) / 10}k`.replace(".0k", "k") : `${Math.round(n)}`;
  if (min != null && max != null && max > min) return `${sign}${fmt(min)}–${fmt(max)}`;
  if (max != null) return `${sign}${fmt(max)}`;
  if (min != null) return `${sign}${fmt(min)}`;
  return undefined;
}

/* ---------------- Quelle 1: Freelancer.com ---------------- */

type FlProject = {
  id: number;
  title?: string;
  preview_description?: string;
  description?: string;
  jobs?: { name: string }[] | null;
  budget?: { minimum?: number; maximum?: number } | null;
  currency?: { code?: string; sign?: string; exchange_rate?: number } | null;
  type?: string;
  time_submitted?: number;
  seo_url?: string;
  language?: string;
  local?: boolean;
};

async function fetchFreelancerCom(): Promise<LiveJob[]> {
  const jobs: LiveJob[] = [];
  const seen = new Set<string>();
  // Drei Seiten à 100 — die neuesten aktiven Projekte. Sprachen
  // EN/DE (Zielgruppe DACH/EU), Rest fällt als Qualitätsfilter raus.
  for (const offset of [0, 100, 200]) {
    const url = `https://www.freelancer.com/api/projects/0.1/projects/active/?limit=100&offset=${offset}&job_details=true`;
    const text = await fetchText(url);
    const data = JSON.parse(text) as {
      result?: { projects?: FlProject[] };
    };
    const projects = data.result?.projects ?? [];
    if (projects.length === 0) break;
    for (const p of projects) {
      const id = `freelancer-com:${p.id}`;
      if (seen.has(id) || !p.title) continue;
      seen.add(id);
      const lang = (p.language ?? "").toLowerCase();
      if (lang && lang !== "en" && lang !== "de") continue;
      const submitted = (p.time_submitted ?? 0) * 1000;
      if (!submitted || Date.now() - submitted > 21 * 24 * 3600_000) continue;
      const rate = p.currency?.exchange_rate ?? null;
      const toEur = (amount: number) =>
        rate != null ? (amount * rate) / EUR_USD : amount;
      const min = p.budget?.minimum ?? null;
      const max = p.budget?.maximum ?? null;
      const sign = p.currency?.sign ?? "€";
      const hourly = p.type === "hourly";
      // Qualitäts-Untergrenze (Spam-Tier fliegt raus): Stunden-Projekte
      // unter ~8 €/Std. bzw. Festpreise unter ~30 € Gesamtbudget sind
      // für die Zielgruppe keine echten Aufträge.
      if (max != null) {
        const maxEur = toEur(max);
        if (hourly && maxEur < 8) continue;
        if (!hourly && maxEur < 30) continue;
      }
      let rateDay: number | null = null;
      let rateLabel: string | undefined;
      if (hourly && min != null && max != null) {
        rateDay = Math.round(toEur((min + max) / 2) * 8);
        rateLabel = `€${rateDay}`;
      }
      const skills = (p.jobs ?? [])
        .map((j) => j.name)
        .filter(Boolean)
        .slice(0, 8);
      jobs.push({
        id,
        platformId: "freelancer-com",
        platform: "Freelancer.com",
        // Manche Poster beginnen den Titel mit „#" — reine Deko
        // aus dem Feed, wird für die Karte entfernt.
        title: p.title.trim().replace(/^#+\s*/, ""),
        company: "Freelancer.com client",
        description: stripHtml(p.description || p.preview_description || "").slice(0, 4_000),
        skills,
        budgetLabel: moneyLabel(min, max, sign)
          ? `${moneyLabel(min, max, sign)}${hourly ? " / hr" : ""}`
          : undefined,
        rateDay,
        rateLabel,
        remoteMode: p.local ? "" : "remote",
        location: p.local ? "" : "Remote",
        link: `https://www.freelancer.com/projects/${p.seo_url ?? ""}`,
        publishedAt: new Date(submitted).toISOString(),
        language: lang || "en",
      });
    }
  }
  return jobs;
}

/* ---------------- Quelle 2: RemoteOK ---------------- */

type RokJob = {
  id?: number | string;
  position?: string;
  company?: string;
  tags?: string[];
  location?: string;
  salary_min?: number;
  salary_max?: number;
  url?: string;
  description?: string;
  date?: string;
};

async function fetchRemoteOk(): Promise<LiveJob[]> {
  const text = await fetchText("https://remoteok.com/api");
  const data = JSON.parse(text) as RokJob[];
  const jobs: LiveJob[] = [];
  for (const j of data) {
    if (!j || typeof j !== "object" || !j.position || !j.id) continue;
    const published = j.date ? new Date(j.date).getTime() : 0;
    if (!published || Date.now() - published > 30 * 24 * 3600_000) continue;
    const description = stripHtml(j.description ?? "").slice(0, 4_000);
    const skills = extractSkillsFromText(
      `${j.position} ${(j.tags ?? []).join(" ")} ${description.slice(0, 1_500)}`,
    ).slice(0, 8);
    const salary =
      j.salary_min || j.salary_max
        ? `${moneyLabel(j.salary_min, j.salary_max, "$")} / year`
        : undefined;
    jobs.push({
      id: `remoteok:${j.id}`,
      platformId: "remoteok",
      platform: "RemoteOK",
      title: j.position.trim(),
      company: (j.company ?? "RemoteOK client").trim(),
      description,
      skills,
      budgetLabel: salary,
      rateDay: null,
      remoteMode: "remote",
      location: (j.location ?? "Remote").trim() || "Remote",
      link: j.url ?? "https://remoteok.com",
      publishedAt: new Date(published).toISOString(),
      language: "en",
    });
    if (jobs.length >= 60) break;
  }
  return jobs;
}

/* ---------------- Quelle 3: We Work Remotely (RSS) ---------------- */

function rssField(block: string, tag: string): string {
  const m = block.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`));
  return m ? decodeXmlEntities(m[1]).trim() : "";
}

async function fetchWeWorkRemotely(): Promise<LiveJob[]> {
  const xml = await fetchText(
    "https://weworkremotely.com/categories/remote-programming-jobs.rss",
  );
  const jobs: LiveJob[] = [];
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  for (const block of items) {
    const rawTitle = rssField(block, "title");
    const link = rssField(block, "link");
    const pub = rssField(block, "pubDate");
    const description = stripHtml(rssField(block, "description")).slice(0, 4_000);
    if (!rawTitle || !link) continue;
    const published = pub ? new Date(pub).getTime() : 0;
    if (!published || Date.now() - published > 30 * 24 * 3600_000) continue;
    // Titel-Format des Feeds: „Firma: Rolle".
    const sep = rawTitle.indexOf(": ");
    const company = sep > 0 ? rawTitle.slice(0, sep) : "We Work Remotely client";
    const title = sep > 0 ? rawTitle.slice(sep + 2) : rawTitle;
    const idMatch = link.match(/(\d+)\s*$/);
    const skills = extractSkillsFromText(
      `${title} ${description.slice(0, 1_500)}`,
    ).slice(0, 8);
    jobs.push({
      id: `we-work-remotely:${idMatch ? idMatch[1] : link}`,
      platformId: "we-work-remotely",
      platform: "We Work Remotely",
      title,
      company,
      description,
      skills,
      rateDay: null,
      remoteMode: "remote",
      location: "Remote",
      link,
      publishedAt: new Date(published).toISOString(),
      language: "en",
    });
    if (jobs.length >= 40) break;
  }
  return jobs;
}

/* ---------------- Refresh ---------------- */

const SOURCES: { id: string; run: () => Promise<LiveJob[]> }[] = [
  { id: "freelancer-com", run: fetchFreelancerCom },
  { id: "remoteok", run: fetchRemoteOk },
  { id: "we-work-remotely", run: fetchWeWorkRemotely },
];

let refreshInFlight: Promise<LiveJobsStore> | null = null;

/**
 * Alle Quellen neu laden. Fällt eine Quelle aus, bleiben ihre
 * bisherigen Jobs im Store (mit Fehler-Status) — ein toter Feed
 * löscht keine echten Jobs.
 */
export async function refreshLiveJobs(): Promise<LiveJobsStore> {
  if (refreshInFlight) return refreshInFlight;
  refreshInFlight = (async () => {
    const previous = await loadLiveJobsStore();
    const results = await Promise.allSettled(SOURCES.map((s) => s.run()));
    const now = new Date().toISOString();
    const byId = new Map<string, LiveJob>();
    for (const j of previous.jobs) byId.set(j.id, j);
    const sources: LiveSourceStatus[] = [];
    results.forEach((result, i) => {
      const source = SOURCES[i];
      if (result.status === "fulfilled") {
        // Frische Jobs der Quelle ersetzen ihre alten vollständig.
        for (const j of previous.jobs) {
          if (j.platformId === source.id) byId.delete(j.id);
        }
        for (const j of result.value) byId.set(j.id, j);
        sources.push({ id: source.id, ok: true, count: result.value.length, at: now });
      } else {
        const kept = previous.jobs.filter(
          (j) => j.platformId === source.id,
        ).length;
        sources.push({
          id: source.id,
          ok: false,
          count: kept,
          error:
            result.reason instanceof Error
              ? result.reason.message
              : "Feed error",
          at: now,
        });
      }
    });
    const jobs = [...byId.values()]
      .sort((a, b) => (a.publishedAt < b.publishedAt ? 1 : -1))
      .slice(0, MAX_JOBS);
    const store: LiveJobsStore = { updatedAt: now, jobs, sources };
    await saveLiveJobsStore(store);
    return store;
  })();
  try {
    return await refreshInFlight;
  } finally {
    refreshInFlight = null;
  }
}

/** Store laden; wenn älter als 3 h (oder leer), vorher aktualisieren. */
export async function ensureLiveJobsFresh(): Promise<LiveJobsStore> {
  const store = await loadLiveJobsStore();
  const age = store.updatedAt
    ? Date.now() - new Date(store.updatedAt).getTime()
    : Infinity;
  if (age > STALE_MS || store.jobs.length === 0) {
    try {
      return await refreshLiveJobs();
    } catch {
      return store;
    }
  }
  return store;
}

/** Plattform-IDs, für die es einen automatischen Live-Feed gibt. */
export const LIVE_FEED_PLATFORM_IDS = new Set(SOURCES.map((s) => s.id));

/** Live-Jobs eines Stores bewerten, beste zuerst, Anzeige-Kappung:
 *  Der Feed bleibt eine kuratierte Auswahl statt einer 350er-Liste —
 *  Filter + Suche der Match-Ansicht arbeiten auf dieser Auswahl. */
export function liveMatchesFor(
  jobs: LiveJob[],
  profile: AiProfile,
  limit: number,
): Match[] {
  return jobs
    .map((j) => liveJobToMatch(j, profile))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/* ---------------- Score + Match-Form ---------------- */

/** Live-Job gegen ein Profil bewerten und in die Match-Form bringen
 *  (dieselbe regelbasierte Engine wie für Alert-Jobs). */
export function liveJobToMatch(job: LiveJob, profile: AiProfile): Match {
  const parsed: ParsedAlert = {
    title: job.title,
    platform: job.platform,
    company: job.company,
    rateDay: job.rateDay,
    rateLabel: job.rateLabel ?? "",
    skills: job.skills,
    startLabel: "",
    startDate: null,
    startBeforeAvailability: false,
    location: job.location,
    remoteMode: job.remoteMode,
    durationLabel: job.durationLabel ?? "",
    link: job.link,
    needsReview: false,
  };
  const jobText = `${job.title}\n\n${job.description}`.slice(0, 8_000);
  const scored = scoreAlertRuleBased(parsed, jobText, profile);
  const metaParts = [buildMeta(parsed)];
  if (job.budgetLabel && !job.rateLabel) metaParts.push(job.budgetLabel);
  return {
    id: `live-${job.id}`,
    title: job.title,
    company: job.company,
    meta: metaParts.filter(Boolean).join(" · ") || "Remote",
    platform: job.platform,
    score: scored.score,
    breakdown: scored.breakdown,
    reason: scored.reason,
    status: "New",
    jobText,
    origin: "live",
    link: job.link,
    category: categoryForSkills(job.skills),
    rateLabel: job.rateLabel,
    skills: job.skills,
    facts: {
      budget: job.budgetLabel,
      duration: job.durationLabel,
      place: job.location || undefined,
    },
  };
}
