/**
 * Shared types + sample data for the AI features
 * (profile parsing, matching, application draft, live demo).
 */

export type AiProfile = {
  name?: string;
  skills: Array<{ name: string; years: number | null }>;
  /** Day rate in EUR — for matching also the floor, if minRateDay is missing. */
  rateDay: number | null;
  minRateDay?: number | null;
  location: string;
  /** "remote" | "hybrid" | "onsite" | "" */
  remote: string;
  /** Radius in km for occasional on-site meetings (optional). */
  radiusKm?: number | null;
  industries: string[];
  /** Free text, e.g. "now" or "from February 1, 2027" */
  availability: string;
  exclusions?: string[];
  contact?: string;
};

export type MatchResult = {
  score: number;
  reason: string;
  strengths: string[];
  gaps: string[];
  caps: string[];
  /** Vollständiger Breakdown der zentralen Score-Engine (lib/score.ts). */
  breakdown?: import("./score").ScoreBreakdown;
};

/** Sample profile for demo and dashboard (the founder's real profile). */
export const sampleProfile: AiProfile = {
  name: "Stefan Dirnberger",
  skills: [
    { name: "React", years: 7 },
    { name: "TypeScript", years: 6 },
    { name: "Next.js", years: 4 },
    { name: "Node.js", years: 6 },
    { name: "UI/Web design", years: 7 },
  ],
  rateDay: 160,
  minRateDay: 160,
  location: "Kumhausen near Landshut, Bavaria",
  remote: "remote",
  radiusKm: 0,
  industries: ["FinTech", "E-Commerce", "SaaS"],
  availability: "from January 2027",
  exclusions: ["no permanent employment", "no projects under 3 months"],
  contact: "github.com/viastefan · forma-si.de/projekte",
};

/** Sample job post for the live demo and tests. */
export const sampleJobText = `Senior React Developer — Client Platform, FinTech

For the further development of our client platform we are looking, from January 2027, for an experienced React developer for 6 months with an option to extend.

Tasks:
- Migrating the existing platform to React 19 / Next.js (App Router)
- Building and maintaining a component-based design system
- Integrating payment and KYC providers via REST

Requirements:
- At least 5 years of experience with React and TypeScript
- Very good knowledge of Next.js and server-side rendering
- Experience in FinTech or payments is a plus

Frame:
- 100% remote (EU)
- Start: January 2027, runtime 6 months
- Day rate up to €850 (all-in)`;
