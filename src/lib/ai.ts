/**
 * Gemeinsame Typen + Beispieldaten für die KI-Funktionen
 * (Profil-Parsing, Matching, Bewerbungsentwurf, Live-Demo).
 */

export type AiProfile = {
  name?: string;
  skills: Array<{ name: string; years: number | null }>;
  /** Tagessatz in EUR – beim Matching zugleich die Untergrenze, wenn minRateDay fehlt. */
  rateDay: number | null;
  minRateDay?: number | null;
  location: string;
  /** "remote" | "hybrid" | "onsite" | "" */
  remote: string;
  /** Umkreis in km für gelegentliche Termine vor Ort (optional). */
  radiusKm?: number | null;
  industries: string[];
  /** Freitext, z. B. "sofort" oder "ab 1. Februar 2027" */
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
};

/** Beispiel-Profil für Demo und Dashboard (echtes Profil des Gründers). */
export const sampleProfile: AiProfile = {
  name: "Stefan Dirnberger",
  skills: [
    { name: "React", years: 7 },
    { name: "TypeScript", years: 6 },
    { name: "Next.js", years: 4 },
    { name: "Node.js", years: 6 },
    { name: "UI-/Webdesign", years: 7 },
  ],
  rateDay: 160,
  minRateDay: 160,
  location: "Kumhausen bei Landshut, Bayern",
  remote: "remote",
  radiusKm: 0,
  industries: ["FinTech", "E-Commerce", "SaaS"],
  availability: "ab Januar 2027",
  exclusions: ["keine Festanstellung", "keine Projekte unter 3 Monaten"],
  contact: "github.com/viastefan · forma-si.de/projekte",
};

/** Beispiel-Ausschreibung für die Live-Demo und Tests. */
export const sampleJobText = `Senior React Developer (m/w/d) – Kundenplattform FinTech

Für die Weiterentwicklung unserer Kundenplattform suchen wir ab Januar 2027 einen erfahrenen React-Entwickler (m/w/d) für 6 Monate mit Option auf Verlängerung.

Aufgaben:
- Migration der bestehenden Plattform auf React 19 / Next.js (App Router)
- Aufbau und Pflege eines komponentenbasierten Design-Systems
- Anbindung von Zahlungs- und KYC-Dienstleistern per REST

Anforderungen:
- Mind. 5 Jahre Erfahrung mit React und TypeScript
- Sehr gute Kenntnisse in Next.js und serverseitigem Rendering
- Erfahrung im FinTech- oder Payment-Umfeld von Vorteil

Rahmen:
- 100 % Remote (EU)
- Start: Januar 2027, Laufzeit 6 Monate
- Tagessatz bis 850 € (all-in)`;
