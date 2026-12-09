/**
 * Aktive Zusammenarbeiten (9. Dez. 2026) — für die Leiste oben im
 * Dashboard (Vorbild Festag: oben steht immer, wer mit wem
 * zusammenarbeitet). Abgeleitet AUSSCHLIESSLICH aus echten
 * Marktplatz-Daten (lib/market.ts): echte Bewerbungen und echte
 * Client-Anfragen echter Konten. Seed-/Beispiel-Daten (seed: true)
 * zählen NICHT als Zusammenarbeit und werden herausgefiltert.
 */

import {
  allApplications,
  allJobs,
  type MarketStore,
} from "./market";

export type Collaboration = {
  id: string;
  /** Gegenüber: Firmen-/Anzeigename (Freelancer-Sicht) bzw. Freelancer-Name (Client-Sicht). */
  partnerName: string;
  /** Projekt-/Jobtitel der Zusammenarbeit. */
  projectTitle: string;
  /** Kurzer Status in der Sprache der Ansicht (wird in der Komponente gesetzt). */
  kind: "application-out" | "application-in" | "request-in" | "request-out";
  createdAt: string;
};

function byNewest(a: Collaboration, b: Collaboration): number {
  return b.createdAt.localeCompare(a.createdAt);
}

/** Freelancer-Sicht: eigene echte Bewerbungen + erhaltene Client-Anfragen. */
export function collaborationsForFreelancer(
  store: MarketStore,
  emailRaw: string,
): Collaboration[] {
  const email = emailRaw.trim().toLowerCase();
  const jobsById = new Map(allJobs(store).map((j) => [j.id, j]));
  const items: Collaboration[] = [];

  for (const app of allApplications(store)) {
    if (app.seed) continue;
    if (app.freelancerEmail.trim().toLowerCase() !== email) continue;
    const job = jobsById.get(app.jobId);
    items.push({
      id: `app-${app.id}`,
      partnerName: job?.company ?? app.company,
      projectTitle: app.jobTitle,
      kind: "application-out",
      createdAt: app.createdAt,
    });
  }
  for (const req of store.requests) {
    if (req.freelancerEmail.trim().toLowerCase() !== email) continue;
    items.push({
      id: `req-${req.id}`,
      partnerName: req.clientName,
      projectTitle: req.category,
      kind: "request-in",
      createdAt: req.createdAt,
    });
  }
  return items.sort(byNewest);
}

/** Client-Sicht: erhaltene echte Bewerbungen + eigene gesendete Anfragen. */
export function collaborationsForClient(
  store: MarketStore,
  emailRaw: string,
): Collaboration[] {
  const email = emailRaw.trim().toLowerCase();
  const ownJobIds = new Set(
    allJobs(store)
      .filter((j) => j.clientEmail.trim().toLowerCase() === email)
      .map((j) => j.id),
  );
  const items: Collaboration[] = [];

  for (const app of allApplications(store)) {
    if (app.seed) continue;
    if (!ownJobIds.has(app.jobId)) continue;
    items.push({
      id: `app-${app.id}`,
      partnerName: app.freelancerName,
      projectTitle: app.jobTitle,
      kind: "application-in",
      createdAt: app.createdAt,
    });
  }
  for (const req of store.requests) {
    if (req.clientEmail.trim().toLowerCase() !== email) continue;
    items.push({
      id: `req-${req.id}`,
      partnerName: req.freelancerName,
      projectTitle: req.category,
      kind: "request-out",
      createdAt: req.createdAt,
    });
  }
  return items.sort(byNewest);
}
