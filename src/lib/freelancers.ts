/**
 * Freelancer-Pool für den Client-Chat (Stufe C): sofort verfügbare
 * Profile, aus denen der Chat passende Freelancer vorschlägt. Seed-
 * Personas über alle Kategorien — der Demo-Freelancer ist der echte
 * Demo-Account (demo@myulo.de), damit eine Direkt-Anfrage auch im
 * Demo-Postfach des Freelancers landet.
 */

import { demoAiUsage, type AiUsage } from "./ai-efficiency";

export type PoolFreelancer = {
  id: string;
  name: string;
  email: string;
  role: { de: string; en: string };
  skills: string[];
  rateDay: number;
  verifiedProjects: number;
  verifiedYears: number;
  responseRate: number;
  medianResponseHours: number;
  requestsLast7Days: number;
  availableFrom: "now" | "week";
  place: string;
  /** Selbstauskunft zur KI-Arbeitsweise — Basis des AI Efficiency
   *  Score, den Clients bei jedem Vorschlag sehen (Kap. 19). */
  aiUsage: AiUsage;
};

export const freelancerPool: PoolFreelancer[] = [
  {
    id: "pool-demo",
    name: "Demo-Freelancer",
    email: "demo@myulo.de",
    role: { de: "Senior Frontend Developer", en: "Senior frontend developer" },
    skills: ["React", "TypeScript", "Next.js", "Node.js", "Tailwind CSS"],
    rateDay: 720,
    verifiedProjects: 9,
    verifiedYears: 6,
    responseRate: 0.94,
    medianResponseHours: 3,
    requestsLast7Days: 2,
    availableFrom: "now",
    place: "Remote · Bayern",
    aiUsage: demoAiUsage,
  },
  {
    id: "pool-design",
    name: "Mara Lindqvist",
    email: "mara@myulo.de",
    role: { de: "UI/UX-Designerin", en: "UI/UX designer" },
    skills: ["Figma", "UI Design", "UX Design", "Design System", "Branding"],
    rateDay: 640,
    verifiedProjects: 14,
    verifiedYears: 7,
    responseRate: 0.97,
    medianResponseHours: 2,
    requestsLast7Days: 5,
    availableFrom: "now",
    place: "Remote · Berlin",
    aiUsage: {
      aiShare: "most",
      firstShotRate: 72,
      avgIterations: 2,
      tools: ["claude", "chatgpt", "mcp"],
      contextStyle: "structured",
      reworkRate: 10,
    },
  },
  {
    id: "pool-backend",
    name: "Jonas Berger",
    email: "jonas@myulo.de",
    role: { de: "Backend Developer", en: "Backend developer" },
    skills: ["Node.js", "PostgreSQL", "API Design", "Docker", "TypeScript"],
    rateDay: 780,
    verifiedProjects: 11,
    verifiedYears: 8,
    responseRate: 0.9,
    medianResponseHours: 5,
    requestsLast7Days: 1,
    availableFrom: "week",
    place: "Remote · Hamburg",
    aiUsage: {
      aiShare: "most",
      firstShotRate: 68,
      avgIterations: 3,
      tools: ["claude-code", "cursor", "copilot", "mcp", "agents"],
      contextStyle: "structured",
      reworkRate: 12,
    },
  },
  {
    id: "pool-umzug",
    name: "Timo Wagner",
    email: "timo@myulo.de",
    role: { de: "Umzugshelfer mit Transporter", en: "Mover with van" },
    skills: ["Führerschein Klasse B", "Möbelmontage", "Körperliche Belastbarkeit", "Transport"],
    rateDay: 240,
    verifiedProjects: 22,
    verifiedYears: 4,
    responseRate: 0.98,
    medianResponseHours: 1,
    requestsLast7Days: 6,
    availableFrom: "now",
    place: "München",
    aiUsage: {
      aiShare: "some",
      firstShotRate: 55,
      avgIterations: 3,
      tools: ["chatgpt"],
      contextStyle: "ad-hoc",
      reworkRate: 15,
    },
  },
  {
    id: "pool-text",
    name: "Elena Petrova",
    email: "elena@myulo.de",
    role: { de: "Übersetzerin DE–EN", en: "Translator DE–EN" },
    skills: ["Übersetzung DE–EN", "Fachtexte IT", "CAT-Tools", "Lektorat"],
    rateDay: 390,
    verifiedProjects: 17,
    verifiedYears: 9,
    responseRate: 0.96,
    medianResponseHours: 4,
    requestsLast7Days: 0,
    availableFrom: "now",
    place: "Remote · Wien",
    aiUsage: {
      aiShare: "half",
      firstShotRate: 74,
      avgIterations: 2,
      tools: ["claude", "chatgpt"],
      contextStyle: "mixed",
      reworkRate: 6,
    },
  },
  {
    id: "pool-reinigung",
    name: "Sandra Krüger",
    email: "sandra@myulo.de",
    role: { de: "Reinigungsprofi", en: "Cleaning professional" },
    skills: ["Büroreinigung", "Grundreinigung", "Zuverlässigkeit"],
    rateDay: 190,
    verifiedProjects: 8,
    verifiedYears: 3,
    responseRate: 0.92,
    medianResponseHours: 6,
    requestsLast7Days: 3,
    availableFrom: "week",
    place: "Landshut",
    aiUsage: {
      aiShare: "some",
      firstShotRate: 48,
      avgIterations: 4,
      tools: ["chatgpt"],
      contextStyle: "ad-hoc",
      reworkRate: 20,
    },
  },
];
