/**
 * Trust Record (Ausbau-Stufe A): die verifizierte Projekt-Historie eines
 * Freelancers — Myulos Vertrauens-Kern („Proof, not promises").
 *
 * Ehrlichkeits-Regel: „Verifiziert" steht nur dort, wo ein Nachweis
 * hinterlegt ist (Plattform-Bestätigung, abgeschlossener Auftrag mit
 * Quelle). Alles andere heißt sichtbar „selbst angegeben" — nie wird
 * aus einer Selbstauskunft still ein Nachweis.
 */

export type TrustProject = {
  id: string;
  title: string;
  /** Quelle/Plattform, über die das Projekt lief. */
  source: string;
  period: string;
  skills: string[];
  status: "verified" | "self-reported";
  /** Art des Nachweises (nur bei verified), zweisprachig kurz. */
  proof?: { de: string; en: string };
};

export type TrustRecord = {
  projects: TrustProject[];
  /** Gesamtzahl verifizierter Projekte (die Liste zeigt die jüngsten). */
  verifiedTotal: number;
  yearsActive: number;
};

/** Demo-Historie des Demo-Freelancers (demo@myulo.de) — 9 verifizierte
 *  Projekte insgesamt, hier die jüngsten Einträge + ein selbst
 *  angegebener, damit der Unterschied sichtbar bleibt. */
export const demoTrustRecord: TrustRecord = {
  verifiedTotal: 9,
  yearsActive: 6,
  projects: [
    {
      id: "tr-1",
      title: "Checkout-Relaunch für einen Online-Shop",
      source: "freelancermap",
      period: "Sep – Nov 2026",
      skills: ["React", "TypeScript", "Next.js"],
      status: "verified",
      proof: {
        de: "Abschluss auf freelancermap bestätigt",
        en: "Completion confirmed on freelancermap",
      },
    },
    {
      id: "tr-2",
      title: "Dashboard für eine Logistik-Plattform",
      source: "GULP",
      period: "Jun – Aug 2026",
      skills: ["React", "Node.js"],
      status: "verified",
      proof: {
        de: "Abschluss über GULP bestätigt",
        en: "Completion confirmed via GULP",
      },
    },
    {
      id: "tr-3",
      title: "Buchungs-Widget für eine Praxis-Website",
      source: "Myulo Direct",
      period: "Mai 2026",
      skills: ["Next.js", "Tailwind CSS"],
      status: "verified",
      proof: {
        de: "Direktauftrag über Myulo abgeschlossen",
        en: "Direct job completed on Myulo",
      },
    },
    {
      id: "tr-4",
      title: "Interne Reporting-API",
      source: "Malt",
      period: "Feb – Apr 2026",
      skills: ["Node.js", "TypeScript"],
      status: "verified",
      proof: {
        de: "Abschluss auf Malt bestätigt",
        en: "Completion confirmed on Malt",
      },
    },
    {
      id: "tr-5",
      title: "Portfolio-Website für eine Kanzlei",
      source: "Direktauftrag",
      period: "Jan 2026",
      skills: ["Webdesign", "Next.js"],
      status: "self-reported",
    },
  ],
};

const emptyRecord: TrustRecord = { projects: [], verifiedTotal: 0, yearsActive: 0 };

/** Trust Record zu einer E-Mail (Demo-Persona; sonst ehrlich leer). */
export function trustRecordFor(email: string): TrustRecord {
  return email.trim().toLowerCase() === "demo@myulo.de"
    ? demoTrustRecord
    : emptyRecord;
}

export function trustSummary(record: TrustRecord): {
  verified: number;
  selfReported: number;
  sources: string[];
} {
  return {
    verified: record.verifiedTotal,
    selfReported: record.projects.filter((p) => p.status === "self-reported")
      .length,
    sources: Array.from(new Set(record.projects.map((p) => p.source))),
  };
}
