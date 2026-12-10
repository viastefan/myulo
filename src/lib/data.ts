/**
 * Demo data for the web app (first MVP state).
 * Realistic sample projects — marked as demo data in the dashboard.
 * Will later be replaced by real alert evaluation.
 */

import { buildBreakdown, type ScoreBreakdown } from "./score";
import type { CategoryKey } from "./categories";

export type Match = {
  id: string;
  title: string;
  company: string;
  meta: string;
  platform: string;
  score: number;
  reason: string;
  status: "Draft ready" | "Sent" | "Reply received" | "New";
  /** Job post text (short version) — input for the AI draft generation. */
  jobText: string;
  /** Origin: "alert" = from the user's own platform alert; "direct" = posted directly on Myulo (Phase 2 marketplace); "live" = public platform feed (lib/live-jobs.ts). */
  origin?: "alert" | "direct" | "live";
  /** For direct jobs: the marketplace job id (one-click apply target). */
  directJobId?: string;
  /** For direct jobs: small, fast task ("Quick Job"). */
  quick?: boolean;
  /** Vollständiger Score-Breakdown der zentralen Engine (lib/score.ts):
   * sechs Komponenten mit Teilwerten, Gewichten und Limitern. */
  breakdown?: ScoreBreakdown;
  /** Einheitliche Filter-Kategorie (Mapping der Anbieter-Kategorien, lib/categories.ts). */
  category?: CategoryKey;
  /** Satz-Anker der Karte, z. B. „€780" oder „€720–800" (Einheit rendert die Ansicht). */
  rateLabel?: string;
  /** Qualifikationen/Skills des Jobs — Haken-Liste in der Detailansicht. */
  skills?: string[];
  /** Strukturierte Fakten für die Detailansicht (Budget · Dauer · Ort). */
  facts?: { budget?: string; duration?: string; place?: string };
  /** Link to the original job post (from the alert email). */
  link?: string;
  /** The parser could not detect everything — the user should check the details. */
  needsReview?: boolean;
};

export const demoMatches: Match[] = [
  {
    id: "m1",
    rateLabel: "€780",
    skills: ["React", "TypeScript", "Next.js", "Design System"],
    facts: { budget: "€780 / day", duration: "6 months", place: "Remote · Frankfurt" },
    title: "Senior React Developer",
    company: "FinTech, Frankfurt",
    meta: "Remote · Starts January · 6 months",
    platform: "freelancermap",
    category: "web",
    score: 94,
    breakdown: buildBreakdown({
      skills: 100, trust: 94, availability: 96, budget: 88, reliability: 90, locale: 90,
    }),
    reason:
      "The stack matches your profile 100% (React, TypeScript, Next.js), remote, the start fits your availability.",
    status: "Draft ready",
    jobText:
      "Senior React Developer for a FinTech in Frankfurt: migrating the client platform to React/Next.js, design system, integrating payment and KYC providers. 100% remote, starts January 2027, 6 months with an option to extend.",
  },
  {
    id: "m2",
    rateLabel: "€750",
    skills: ["Next.js", "TypeScript", "E-Commerce"],
    facts: { budget: "€750 / day", duration: "6 months", place: "Remote · Cologne" },
    title: "Next.js Frontend for E-Commerce Platform",
    company: "Retail group, Cologne",
    meta: "Remote · 6 months · Extension possible",
    platform: "GULP",
    category: "web",
    score: 89,
    breakdown: buildBreakdown({
      skills: 92, trust: 90, availability: 84, budget: 88, reliability: 90, locale: 84,
    }),
    reason:
      "Next.js and e-commerce experience from your profile. One point off: occasional on-site meetings in Cologne.",
    status: "Sent",
    jobText:
      "Next.js frontend developer for the e-commerce platform of a retail group in Cologne: developing the shop frontend with Next.js and TypeScript, performance optimisation. Remote with occasional on-site meetings in Cologne, 6 months, extension possible.",
  },
  {
    id: "m3",
    rateLabel: "€800",
    skills: ["TypeScript", "Node.js", "React", "API Design"],
    facts: { budget: "€800 / day", duration: "12 months", place: "Hybrid · Munich" },
    title: "TypeScript Fullstack — Platform Team",
    company: "SaaS provider, Munich",
    meta: "Hybrid Munich · Starts now · 12 months",
    platform: "Malt",
    category: "backend",
    score: 86,
    breakdown: buildBreakdown({
      skills: 95, trust: 92, availability: 58, budget: 92, reliability: 90, locale: 76,
    }),
    reason:
      "The fullstack stack fits, the runtime is attractive. Points off for the hybrid model — you stored “remote only”.",
    status: "Reply received",
    jobText:
      "TypeScript fullstack developer for the platform team of a SaaS provider in Munich: Node.js services and React frontend, API design. Hybrid model in Munich, starts now, 12 months.",
  },
  {
    id: "m4",
    rateLabel: "€640",
    skills: ["React", "TypeScript", "Design System", "UI Design"],
    facts: { budget: "€640 / day", duration: "4 months", place: "Remote · Hamburg" },
    title: "Frontend Developer for Design System",
    company: "Insurance, Hamburg",
    meta: "Remote · Starts February · 4 months",
    platform: "freelance.de",
    category: "design",
    score: 82,
    breakdown: buildBreakdown({
      skills: 88, trust: 90, availability: 90, budget: 45, reliability: 88, locale: 86,
    }),
    reason:
      "Design system and UI experience on record. Points off: the offered day rate is below your stored range.",
    status: "New",
    jobText:
      "Frontend developer for a design system at an insurance company in Hamburg: building and documenting a component library with React and TypeScript, close collaboration with UX design. 100% remote, starts February 2027, 4 months.",
  },
];

export type Application = {
  id: string;
  project: string;
  platform: string;
  sentAt: string;
  status: "Draft ready" | "Sent" | "Reply received" | "Rejected";
  note: string;
  draft?: string;
};

export const demoApplications: Application[] = [
  {
    id: "a1",
    project: "Senior React Developer",
    platform: "freelancermap",
    sentAt: "–",
    status: "Draft ready",
    note: "Draft created from the job post — the agent sends it inside your guardrails.",
    draft: `Dear Sir or Madam,

for your “Senior React Developer” project I bring exactly the experience your job post asks for: for seven years I have been building web applications with React and TypeScript, since 2023 as a freelance developer for clients in the DACH region.

Most recently I helped build a Next.js platform for a FinTech — including server-side rendering, integrating several payment and KYC providers and a component-based design system. That fits your plan to migrate your existing client platform to React: the architecture used there (App Router, React Query, strict TypeScript typing) matches the stack you describe.

I work fully remote from Bavaria, I am available from January and open to a runtime of six months with an option to extend. You will find my day rate of €160 in my profile; references and my GitHub account are at forma-si.de/projekte and github.com/viastefan.

I would be glad to introduce myself in a short call and show you relevant samples of my work.

Kind regards
Stefan Dirnberger`,
  },
  {
    id: "a2",
    project: "Next.js Frontend for E-Commerce Platform",
    platform: "GULP",
    sentAt: "Today, 9:12 am",
    status: "Sent",
    note: "Approved by you and sent via GULP.",
  },
  {
    id: "a3",
    project: "TypeScript Fullstack — Platform Team",
    platform: "Malt",
    sentAt: "Yesterday, 4:40 pm",
    status: "Reply received",
    note: "The provider would like to suggest a short introductory call.",
  },
  {
    id: "a4",
    project: "Vue.js Migration to Nuxt 3",
    platform: "Upwork",
    sentAt: "3 days ago",
    status: "Rejected",
    note: "The project was filled otherwise. The score was 71% — below your threshold, sent manually.",
  },
];

export type PlatformConnection = {
  name: string;
  projectsPerDay: string;
  status: string;
};

export const demoPlatforms: PlatformConnection[] = [
  { name: "GULP", projectsPerDay: "~40 new projects per day", status: "Connect via alert" },
  { name: "freelancermap", projectsPerDay: "~120 new projects per day", status: "Connect via alert" },
  { name: "Malt", projectsPerDay: "~25 new projects per day", status: "Connect via alert" },
  { name: "freelance.de", projectsPerDay: "~60 new projects per day", status: "Connect via alert" },
  { name: "Upwork", projectsPerDay: "international, filtered to DACH", status: "Connect via alert" },
  { name: "Fiverr", projectsPerDay: "Briefs instead of postings", status: "Connect via alert" },
];

/**
 * Demo earnings for the overview and the earnings area.
 * EXPLICITLY demo data (marked as such everywhere in the app) —
 * they only show what the area will look like with real projects.
 * Amounts in euros, aligned with the demo matches/applications above.
 */
export type DemoInvoice = {
  id: string;
  label: string;
  project: string;
  amount: number;
  due: string;
  status: "Open" | "Paid";
};

export const demoEarnings = {
  currentMonthLabel: "December 2026",
  currentMonth: 12480,
  outstanding: 4960,
  outstandingCount: 2,
  lastProject: {
    title: "Next.js Frontend for E-Commerce Platform",
    company: "Retail group, Cologne",
    amount: 8640,
    note: "€720 / day · 6 months runtime",
  },
  /** The last 6 months (demo). */
  monthly: [
    { label: "Jul", amount: 9120 },
    { label: "Aug", amount: 10480 },
    { label: "Sep", amount: 8960 },
    { label: "Oct", amount: 11200 },
    { label: "Nov", amount: 12160 },
    { label: "Dec", amount: 12480 },
  ],
  invoices: [
    {
      id: "r1",
      label: "Invoice 2026-041",
      project: "Senior React Developer · FinTech, Frankfurt",
      amount: 3200,
      due: "due Dec 12, 2026",
      status: "Open",
    },
    {
      id: "r2",
      label: "Invoice 2026-042",
      project: "TypeScript Fullstack — Platform Team · SaaS, Munich",
      amount: 1760,
      due: "due Dec 19, 2026",
      status: "Open",
    },
    {
      id: "r3",
      label: "Invoice 2026-039",
      project: "Next.js Frontend for E-Commerce Platform · Cologne",
      amount: 2880,
      due: "paid Nov 28, 2026",
      status: "Paid",
    },
    {
      id: "r4",
      label: "Invoice 2026-036",
      project: "Design system consulting · Insurance, Hamburg",
      amount: 2240,
      due: "paid Nov 14, 2026",
      status: "Paid",
    },
  ] as DemoInvoice[],
};

/** Demo profile strength for the overview (shown as demo in the app). */
export const demoProfileStrength = {
  percent: 86,
  done: ["Master profile created", "Skills and day rate stored", "Availability up to date"],
  open: ["Add references", "Add a profile photo"],
};
