/**
 * Demo-Daten für die Webapp (erster MVP-Stand).
 * Realistische Beispiel-Projekte – im Dashboard als Demo-Daten gekennzeichnet.
 * Wird später durch echte Alert-Auswertung ersetzt.
 */

export type Match = {
  id: string;
  title: string;
  company: string;
  meta: string;
  platform: string;
  score: number;
  reason: string;
  status: "Entwurf bereit" | "Gesendet" | "Antwort erhalten" | "Neu";
  /** Ausschreibungstext (Kurzfassung) – Eingabe für die KI-Entwurfserstellung. */
  jobText: string;
  /** Herkunft: aus dem eigenen Plattform-Alert des Nutzers ausgewertet. */
  origin?: "alert";
  /** Link zur Original-Ausschreibung (aus der Alert-Mail). */
  link?: string;
  /** Parser konnte nicht alles erkennen – Nutzer soll die Details prüfen. */
  needsReview?: boolean;
};

export const demoMatches: Match[] = [
  {
    id: "m1",
    title: "Senior React Developer (m/w/d)",
    company: "FinTech, Frankfurt",
    meta: "Remote · Start Januar · 6 Monate",
    platform: "freelancermap",
    score: 94,
    reason:
      "Stack deckt sich zu 100 % mit deinem Profil (React, TypeScript, Next.js), Remote, Start passt zu deiner Verfügbarkeit.",
    status: "Entwurf bereit",
    jobText:
      "Senior React Developer (m/w/d) für ein FinTech in Frankfurt: Migration der Kundenplattform auf React/Next.js, Design-System, Anbindung von Zahlungs- und KYC-Dienstleistern. 100 % Remote, Start Januar 2027, Laufzeit 6 Monate mit Verlängerungsoption.",
  },
  {
    id: "m2",
    title: "Next.js Frontend für E-Commerce-Plattform",
    company: "Handelsgruppe, Köln",
    meta: "Remote · 6 Monate · Verlängerung möglich",
    platform: "GULP",
    score: 89,
    reason:
      "Next.js und E-Commerce-Erfahrung aus deinem Profil. Ein Punkt Abzug: gelegentliche Termine vor Ort in Köln.",
    status: "Gesendet",
    jobText:
      "Next.js Frontend-Entwickler für die E-Commerce-Plattform einer Handelsgruppe in Köln: Weiterentwicklung des Shop-Frontends mit Next.js und TypeScript, Performance-Optimierung. Remote mit gelegentlichen Terminen vor Ort in Köln, Laufzeit 6 Monate, Verlängerung möglich.",
  },
  {
    id: "m3",
    title: "TypeScript Fullstack – Plattform-Team",
    company: "SaaS-Anbieter, München",
    meta: "Hybrid München · Start sofort · 12 Monate",
    platform: "Malt",
    score: 86,
    reason:
      "Fullstack-Stack passt, Laufzeit attraktiv. Abzug für Hybrid-Modell – du hast „nur remote“ hinterlegt.",
    status: "Antwort erhalten",
    jobText:
      "TypeScript Fullstack-Entwickler für das Plattform-Team eines SaaS-Anbieters in München: Node.js-Services und React-Frontend, API-Design. Hybrid-Modell in München, Start sofort, Laufzeit 12 Monate.",
  },
  {
    id: "m4",
    title: "Frontend-Entwicklerin für Design-System",
    company: "Versicherung, Hamburg",
    meta: "Remote · Start Februar · 4 Monate",
    platform: "freelance.de",
    score: 82,
    reason:
      "Design-System- und UI-Erfahrung vorhanden. Abzug: gesuchter Tagessatz liegt unter deiner hinterlegten Spanne.",
    status: "Neu",
    jobText:
      "Frontend-Entwicklerin für ein Design-System bei einer Versicherung in Hamburg: Aufbau und Dokumentation einer Komponentenbibliothek mit React und TypeScript, enge Zusammenarbeit mit UX-Design. 100 % Remote, Start Februar 2027, Laufzeit 4 Monate.",
  },
];

export type Application = {
  id: string;
  project: string;
  platform: string;
  sentAt: string;
  status: "Entwurf bereit" | "Gesendet" | "Antwort erhalten" | "Abgelehnt";
  note: string;
  draft?: string;
};

export const demoApplications: Application[] = [
  {
    id: "a1",
    project: "Senior React Developer (m/w/d)",
    platform: "freelancermap",
    sentAt: "–",
    status: "Entwurf bereit",
    note: "Entwurf aus der Ausschreibung erstellt – wartet auf deine Freigabe.",
    draft: `Guten Tag,

für Ihr Projekt „Senior React Developer (m/w/d)" bringe ich genau die Erfahrung mit, die in Ihrer Ausschreibung gefragt ist: Seit sieben Jahren entwickle ich Webanwendungen mit React und TypeScript, seit 2023 als selbstständiger Entwickler für Kunden im DACH-Raum.

Zuletzt habe ich für ein FinTech eine Next.js-Plattform mit aufgebaut – inklusive serverseitigem Rendering, Anbindung mehrerer Zahlungs- und KYC-Dienstleister und einem komponentenbasierten Design-System. Das passt zu Ihrem Vorhaben, die bestehende Kundenplattform auf React zu migrieren: Die dort eingesetzte Architektur (App Router, React Query, strikte TypeScript-Typisierung) entspricht Ihrem beschriebenen Stack.

Ich arbeite ausschließlich remote von Bayern aus, bin ab Januar verfügbar und für eine Laufzeit von sechs Monaten mit Verlängerungsoption offen. Meinen Tagessatz von 160 € entnehmen Sie meinem Profil; Referenzen und meinen GitHub-Account finden Sie unter forma-si.de/projekte bzw. github.com/viastefan.

Gerne stelle ich mich in einem kurzen Gespräch vor und zeige Ihnen relevante Arbeitsproben.

Mit freundlichen Grüßen
Stefan Dirnberger`,
  },
  {
    id: "a2",
    project: "Next.js Frontend für E-Commerce-Plattform",
    platform: "GULP",
    sentAt: "Heute, 09:12 Uhr",
    status: "Gesendet",
    note: "Von dir freigegeben und über GULP versendet.",
  },
  {
    id: "a3",
    project: "TypeScript Fullstack – Plattform-Team",
    platform: "Malt",
    sentAt: "Gestern, 16:40 Uhr",
    status: "Antwort erhalten",
    note: "Der Anbieter möchte ein kurzes Kennenlern-Gespräch vorschlagen.",
  },
  {
    id: "a4",
    project: "Vue.js Migration auf Nuxt 3",
    platform: "Upwork",
    sentAt: "Vor 3 Tagen",
    status: "Abgelehnt",
    note: "Projekt wurde anderweitig besetzt. Score lag bei 71 % – unter deiner Schwelle, manuell gesendet.",
  },
];

export type PlatformConnection = {
  name: string;
  projectsPerDay: string;
  status: string;
};

export const demoPlatforms: PlatformConnection[] = [
  { name: "GULP", projectsPerDay: "ca. 40 neue Projekte/Tag", status: "Per Alert verbinden" },
  { name: "freelancermap", projectsPerDay: "ca. 120 neue Projekte/Tag", status: "Per Alert verbinden" },
  { name: "Malt", projectsPerDay: "ca. 25 neue Projekte/Tag", status: "Per Alert verbinden" },
  { name: "freelance.de", projectsPerDay: "ca. 60 neue Projekte/Tag", status: "Per Alert verbinden" },
  { name: "Upwork", projectsPerDay: "international, gefiltert auf DACH", status: "Per Alert verbinden" },
  { name: "Fiverr", projectsPerDay: "Briefings statt Ausschreibungen", status: "Per Alert verbinden" },
];

/**
 * Demo-Einnahmen für Übersicht und Einnahmen-Bereich.
 * AUSDRÜCKLICH Demo-Daten (in der App überall als solche gekennzeichnet) –
 * sie zeigen nur, wie der Bereich mit echten Projekten aussehen wird.
 * Beträge in Euro, abgestimmt auf die Demo-Matches/-Bewerbungen oben.
 */
export type DemoInvoice = {
  id: string;
  label: string;
  project: string;
  amount: number;
  due: string;
  status: "Offen" | "Bezahlt";
};

export const demoEarnings = {
  currentMonthLabel: "Dezember 2026",
  currentMonth: 12480,
  outstanding: 4960,
  outstandingCount: 2,
  lastProject: {
    title: "Next.js Frontend für E-Commerce-Plattform",
    company: "Handelsgruppe, Köln",
    amount: 8640,
    note: "720 € / Tag · Laufzeit 6 Monate",
  },
  /** Verlauf der letzten 6 Monate (Demo). */
  monthly: [
    { label: "Jul", amount: 9120 },
    { label: "Aug", amount: 10480 },
    { label: "Sep", amount: 8960 },
    { label: "Okt", amount: 11200 },
    { label: "Nov", amount: 12160 },
    { label: "Dez", amount: 12480 },
  ],
  invoices: [
    {
      id: "r1",
      label: "Rechnung 2026-041",
      project: "Senior React Developer (m/w/d) · FinTech, Frankfurt",
      amount: 3200,
      due: "fällig am 12. Dez. 2026",
      status: "Offen",
    },
    {
      id: "r2",
      label: "Rechnung 2026-042",
      project: "TypeScript Fullstack – Plattform-Team · SaaS, München",
      amount: 1760,
      due: "fällig am 19. Dez. 2026",
      status: "Offen",
    },
    {
      id: "r3",
      label: "Rechnung 2026-039",
      project: "Next.js Frontend für E-Commerce-Plattform · Köln",
      amount: 2880,
      due: "bezahlt am 28. Nov. 2026",
      status: "Bezahlt",
    },
    {
      id: "r4",
      label: "Rechnung 2026-036",
      project: "Design-System-Beratung · Versicherung, Hamburg",
      amount: 2240,
      due: "bezahlt am 14. Nov. 2026",
      status: "Bezahlt",
    },
  ] as DemoInvoice[],
};

/** Demo-Profilstärke für die Übersicht (wird in der App als Demo gezeigt). */
export const demoProfileStrength = {
  percent: 86,
  done: ["Master-Profil erstellt", "Skills und Tagessatz hinterlegt", "Verfügbarkeit aktuell"],
  open: ["Referenzen ergänzen", "Profilfoto hinzufügen"],
};
