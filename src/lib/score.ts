/**
 * DIE Score-Engine von Myulo — ein System für alle Score-Quellen
 * (Demo-Matches, Live-Matching /api/match, Direkt-Jobs, Bewerbungen,
 * Profil-Score). Kapitel 13 im Masterplan beschreibt das System;
 * diese Datei ist seine verbindliche Umsetzung.
 *
 * Zwei Richtungen, dieselben Bausteine:
 *  - Job-Score: Wie gut passt dieser Job zu diesem Freelancer?
 *  - Freelancer-Score: Wie gut passt dieser Freelancer zu diesem Job?
 *
 * Sechs benannte Komponenten, feste Gewichtung (Summe 100):
 *  Skills 30 · Erfahrung & Trust Record 20 · Verfügbarkeit 15 ·
 *  Budget 15 · Zuverlässigkeit 10 · Sprache & Region 10.
 *
 * Dazu der Flow-Faktor (Kap. 13.4): Er verändert den Score NICHT —
 * er ordnet die Verteilung unter Gleichauf-Liegenden (Band ±5)
 * fair: Wer zuletzt weniger Anfragen bekam, steht vorne. Die
 * Qualitäts-Schwelle bleibt unantastbar — verteilt wird nur unter
 * Passenden. Leitlinie: „Score ist Entscheidungshilfe, kein
 * Versprechen."
 */

import type { Lang } from "./i18n";
import { demoAiUsage, type AiUsage } from "./ai-efficiency";

export type Bi = { de: string; en: string };
export const bi = (de: string, en: string): Bi => ({ de, en });
export const pickBi = (lang: Lang, v: Bi): string => v[lang];

export type ScoreComponentKey =
  | "skills"
  | "trust"
  | "availability"
  | "budget"
  | "reliability"
  | "locale";

export type ScoreComponent = {
  key: ScoreComponentKey;
  label: Bi;
  hint: Bi;
  weight: number;
};

export const SCORE_COMPONENTS: ScoreComponent[] = [
  {
    key: "skills",
    label: bi("Skills-Passung", "Skills fit"),
    hint: bi(
      "Geforderte Skills gegen bestätigte Skills im Profil",
      "Required skills against confirmed skills in the profile",
    ),
    weight: 30,
  },
  {
    key: "trust",
    label: bi("Erfahrung & Trust Record", "Experience & Trust Record"),
    hint: bi(
      "Verifizierte Projekte, Jahre, bestätigte Historie",
      "Verified projects, years, confirmed history",
    ),
    weight: 20,
  },
  {
    key: "availability",
    label: bi("Verfügbarkeit & Start", "Availability & start"),
    hint: bi(
      "Starttermin und Arbeitsmodell gegen die Verfügbarkeit",
      "Start date and working model against availability",
    ),
    weight: 15,
  },
  {
    key: "budget",
    label: bi("Budget-Passung", "Budget fit"),
    hint: bi(
      "Gebotener Satz gegen die gespeicherte Spanne",
      "Offered rate against the stored range",
    ),
    weight: 15,
  },
  {
    key: "reliability",
    label: bi(
      "Zuverlässigkeit & Antwortverhalten",
      "Reliability & response behaviour",
    ),
    hint: bi(
      "Antwortquote und -tempo, eingehaltene Zusagen — über Zeit",
      "Response rate and speed, kept commitments — over time",
    ),
    weight: 10,
  },
  {
    key: "locale",
    label: bi("Sprache & Region", "Language & region"),
    hint: bi(
      "Arbeitssprache und EU-Region des Projekts",
      "Working language and EU region of the project",
    ),
    weight: 10,
  },
];

export type ScorePart = {
  key: ScoreComponentKey;
  value: number; // 0–100
  weight: number; // Prozent
};

export type ScoreLimiter = {
  key: ScoreComponentKey;
  /** Punkte, die diese Komponente am Gesamtergebnis kostet. */
  lost: number;
  note: Bi;
};

export type ScoreBreakdown = {
  total: number;
  parts: ScorePart[];
  /** Die größten Abzüge zuerst — „Warum nicht höher?" */
  limiters: ScoreLimiter[];
  /** Harter Ausschluss hat gedeckelt (z. B. auf 30). */
  capped: boolean;
};

const DEFAULT_LIMITER_NOTES: Record<ScoreComponentKey, Bi> = {
  skills: bi(
    "Nicht alle geforderten Skills sind im Profil bestätigt.",
    "Not every required skill is confirmed in the profile.",
  ),
  trust: bi(
    "Die verifizierte Historie ist hier noch dünn.",
    "The verified history is still thin here.",
  ),
  availability: bi(
    "Start oder Arbeitsmodell passen nicht ganz zur Verfügbarkeit.",
    "Start or working model does not fully match the availability.",
  ),
  budget: bi(
    "Der gebotene Satz liegt unter der gespeicherten Spanne.",
    "The offered rate sits below the stored range.",
  ),
  reliability: bi(
    "Antwortverhalten ist noch nicht über Zeit belegt.",
    "Response behaviour is not yet proven over time.",
  ),
  locale: bi(
    "Sprache oder Region passen nur teilweise.",
    "Language or region only partly match.",
  ),
};

/**
 * Aus Komponenten-Werten (0–100) den Gesamtscore bauen:
 * gewichtetes Mittel, Limiter = verlorene Punkte je Komponente.
 * `cap` deckelt das Ergebnis (harte Ausschlüsse, z. B. 30).
 */
export function buildBreakdown(
  values: Partial<Record<ScoreComponentKey, number>>,
  opts?: {
    cap?: number;
    notes?: Partial<Record<ScoreComponentKey, Bi>>;
  },
): ScoreBreakdown {
  const parts: ScorePart[] = SCORE_COMPONENTS.map((c) => ({
    key: c.key,
    value: Math.max(0, Math.min(100, Math.round(values[c.key] ?? 0))),
    weight: c.weight,
  }));
  let total = parts.reduce((sum, p) => sum + (p.value * p.weight) / 100, 0);
  const capped = opts?.cap !== undefined && total > opts.cap;
  if (opts?.cap !== undefined) total = Math.min(total, opts.cap);
  const limiters: ScoreLimiter[] = parts
    .map((p) => ({
      key: p.key,
      lost: Math.round(((100 - p.value) * p.weight) / 100),
      note: opts?.notes?.[p.key] ?? DEFAULT_LIMITER_NOTES[p.key],
    }))
    .filter((l) => l.lost >= 2)
    .sort((a, b) => b.lost - a.lost)
    .slice(0, 2);
  return { total: Math.round(total), parts, limiters, capped };
}

export function componentLabel(key: ScoreComponentKey): Bi {
  return SCORE_COMPONENTS.find((c) => c.key === key)?.label ?? { de: key, en: key };
}

/** Stärkste Komponente eines Breakdowns (für die Karten-Markierung). */
export function topPart(b: ScoreBreakdown): ScorePart {
  return [...b.parts].sort((a, c) => c.value - a.value)[0];
}

/* ---------------- Flow-Faktor (konstanter Flow) ---------------- */

/** Toleranzband: Scores innerhalb von ±5 gelten als gleichauf. */
export const FLOW_BAND = 5;

/**
 * Faire Reihenfolge unter Gleichauf-Liegenden: Innerhalb eines
 * Score-Bandes steht vorne, wer in den letzten 7 Tagen WENIGER
 * Anfragen bekam. Der Score selbst bleibt unangetastet — sortiert
 * wird nur die Verteilung. Neue/ruhende Profile (0 Anfragen) stehen
 * im Band vorne: fairer Einstieg statt null Sichtbarkeit.
 */
export function flowOrder<T extends { score: number; flowRequests: number }>(
  items: T[],
): T[] {
  return [...items].sort((a, b) => {
    const bandA = Math.floor(a.score / FLOW_BAND);
    const bandB = Math.floor(b.score / FLOW_BAND);
    if (bandA !== bandB) return bandB - bandA;
    if (a.flowRequests !== b.flowRequests)
      return a.flowRequests - b.flowRequests;
    return b.score - a.score;
  });
}

/* ---------------- Demo-Datensätze (als Demo gekennzeichnet) ---------------- */

/** Verifizierter Datensatz des Marktplatz-Demo-Freelancers. */
export const demoMarketFreelancer = {
  name: "Demo-Freelancer",
  email: "demo@myulo.de",
  skills: ["React", "TypeScript", "Next.js", "Node.js", "Tailwind CSS"],
  rateDay: 720,
  verifiedProjects: 9,
  verifiedYears: 6,
  responseRate: 0.94,
  medianResponseHours: 3,
  requestsLast7Days: 2,
  availableFrom: "now",
  /** Selbstauskunft zur KI-Arbeitsweise — Basis des AI Efficiency
   *  Score (lib/ai-efficiency.ts, Kap. 19 im Masterplan). */
  aiUsage: demoAiUsage as AiUsage | null,
};

/** Neutraler Datensatz für Profile ohne Historie (fairer Einstieg). */
export const newFreelancerRecord = {
  skills: [] as string[],
  rateDay: 0,
  verifiedProjects: 0,
  verifiedYears: 0,
  responseRate: 0,
  medianResponseHours: 0,
  requestsLast7Days: 0,
  availableFrom: "now",
  /** Keine Selbstauskunft — der AI Efficiency Score zeigt neutrale
   *  Startwerte und kennzeichnet sie als solche. */
  aiUsage: null as AiUsage | null,
};

/**
 * Freelancer-Score (Client-Sicht): derselbe Baukasten, gespiegelt
 * auf einen konkreten Job. `job` braucht nur die Felder, die der
 * Score liest — so bleibt die Funktion frei von Store-Imports.
 */
export function scoreFreelancerForJob(
  job: {
    skills: string[];
    budgetMin: number;
    budgetMax: number;
    remote: string;
    duration: string;
  },
  freelancer: {
    skills: string[];
    rateDay: number;
    verifiedProjects: number;
    verifiedYears: number;
    responseRate: number;
    requestsLast7Days: number;
  },
): ScoreBreakdown {
  const wanted = job.skills.map((s) => s.toLowerCase());
  const matched = freelancer.skills.filter((s) =>
    wanted.includes(s.toLowerCase()),
  );
  const skills =
    wanted.length > 0 ? Math.round((matched.length / wanted.length) * 100) : 50;

  const trust =
    freelancer.verifiedProjects === 0
      ? 35
      : Math.min(
          98,
          55 +
            freelancer.verifiedProjects * 4 +
            Math.min(10, freelancer.verifiedYears),
        );

  const remote = job.remote.toLowerCase();
  const availability = remote.startsWith("remote")
    ? 95
    : remote.includes("hybrid")
      ? 70
      : 50;

  const budget =
    freelancer.rateDay === 0
      ? 70
      : freelancer.rateDay <= job.budgetMax
        ? freelancer.rateDay >= job.budgetMin
          ? 95
          : 80
        : Math.max(
            25,
            Math.round((job.budgetMax / freelancer.rateDay) * 100) - 10,
          );

  const reliability =
    freelancer.responseRate === 0
      ? 70 // neutraler Startwert — noch keine Daten, kein Malus
      : Math.round(freelancer.responseRate * 100);

  const locale = remote.startsWith("remote") ? 92 : 78;

  return buildBreakdown(
    { skills, trust, availability, budget, reliability, locale },
    {
      notes: {
        skills: bi(
          `${matched.length} von ${wanted.length} geforderten Skills bestätigt.`,
          `${matched.length} of ${wanted.length} required skills confirmed.`,
        ),
      },
    },
  );
}

/* ---------------- Profil-Score (Freelancer-Sicht auf sich selbst) ---------------- */

export type ProfileLevel = { label: Bi; min: number };

export const PROFILE_LEVELS: ProfileLevel[] = [
  { label: bi("Im Aufbau", "Getting started"), min: 0 },
  { label: bi("Solide", "Solid"), min: 55 },
  { label: bi("Stark", "Strong"), min: 70 },
  { label: bi("Spitzenfeld", "Top tier"), min: 85 },
];

export function profileLevel(total: number): ProfileLevel {
  return [...PROFILE_LEVELS].reverse().find((l) => total >= l.min) ??
    PROFILE_LEVELS[0];
}

export type ProfileLever = {
  label: Bi;
  /** Geschätzter Gewinn an Gesamtpunkten, wenn der Hebel erledigt ist. */
  gain: number;
  done: boolean;
};

export type ProfileScore = {
  breakdown: ScoreBreakdown;
  level: ProfileLevel;
  levers: ProfileLever[];
  flowRequests: number;
};

/**
 * Profil-Score aus dem (lokalen) Profil-Formular + dem verifizierten
 * Datensatz. Die Hebel sind die 2–3 wirksamsten nächsten Schritte —
 * sie ändern sich mit dem Formularstand, damit der Fortschritt
 * erlebbar ist.
 */
export function computeProfileScore(input: {
  skills: string[]; // bestätigte Skills
  hasRate: boolean;
  hasStart: boolean;
  remoteFlexible: boolean; // hybrid/vor Ort möglich
  industries: number;
  verifiedProjects: number;
  responseRate: number; // 0 = keine Daten
  requestsLast7Days: number;
  hasPhoto: boolean;
  hasReferences: boolean;
}): ProfileScore {
  const skillsCount = input.skills.length;
  const values: Record<ScoreComponentKey, number> = {
    skills: skillsCount === 0 ? 15 : Math.min(100, 45 + skillsCount * 11),
    trust:
      input.verifiedProjects === 0
        ? input.hasReferences
          ? 45
          : 30
        : Math.min(
            98,
            55 + input.verifiedProjects * 4 + (input.hasReferences ? 5 : 0),
          ),
    availability: input.hasStart ? (input.remoteFlexible ? 92 : 85) : 40,
    budget: input.hasRate ? 82 : 35,
    reliability: input.responseRate === 0 ? 70 : Math.round(input.responseRate * 100),
    locale: 88,
  };
  const breakdown = buildBreakdown(values);

  const levers: ProfileLever[] = [
    {
      label: bi(
        "Verfügbarkeit aktuell halten",
        "Keep your availability up to date",
      ),
      gain: 5,
      done: input.hasStart,
    },
    {
      label: bi("Tagessatz eintragen", "Add your day rate"),
      gain: 5,
      done: input.hasRate,
    },
    {
      label: bi(
        "Mindestens fünf Skills bestätigen",
        "Confirm at least five skills",
      ),
      gain: 6,
      done: skillsCount >= 5,
    },
    {
      label: bi(
        "Referenzen zum Trust Record hinzufügen",
        "Add references to your Trust Record",
      ),
      gain: 4,
      done: input.hasReferences,
    },
    {
      label: bi("Profilfoto hinzufügen", "Add a profile photo"),
      gain: 2,
      done: input.hasPhoto,
    },
    {
      label: bi(
        "Antwortzeit unter einem Tag halten",
        "Keep your response time under a day",
      ),
      gain: 3,
      done: input.responseRate >= 0.9,
    },
  ]
    .filter((l) => !l.done)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3);

  return {
    breakdown,
    level: profileLevel(breakdown.total),
    levers,
    flowRequests: input.requestsLast7Days,
  };
}
