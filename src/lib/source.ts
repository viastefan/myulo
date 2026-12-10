/**
 * Herkunft eines Besuchs (Lead Source): Verweis-Adresse, erste Seite und
 * Kampagnen-Parameter — einmal beim ersten Laden im Client erfasst und nur
 * im Arbeitsspeicher gehalten (kein Cookie, kein Browser-Speicher). Wird
 * mit der Wartelisten-Anmeldung mitgeschickt, serverseitig bereinigt und
 * mit dem Eintrag gespeichert, damit bei jedem Lead sichtbar ist, woher
 * er kam. Ohne UTM/Referrer gilt ehrlich „direct / unknown".
 */
export type LeadSource = {
  referrer: string;
  landing: string;
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
};

export const EMPTY_SOURCE: LeadSource = {
  referrer: "",
  landing: "",
  utm_source: "",
  utm_medium: "",
  utm_campaign: "",
};

let first: LeadSource | null = null;

export function captureSource(): LeadSource {
  if (first || typeof window === "undefined") return first ?? EMPTY_SOURCE;
  const q = new URLSearchParams(window.location.search);
  let ref = "";
  try {
    const u = new URL(document.referrer);
    if (u.hostname !== window.location.hostname)
      ref = u.hostname + (u.pathname.length > 1 ? u.pathname : "");
  } catch {
    /* kein Verweis */
  }
  first = {
    referrer: ref.slice(0, 200),
    landing: (window.location.pathname + window.location.search).slice(0, 200),
    utm_source: (
      q.get("utm_source") ??
      (q.get("gclid") ? "google-ads" : q.get("fbclid") ? "meta" : "")
    ).slice(0, 80),
    utm_medium: (q.get("utm_medium") ?? "").slice(0, 80),
    utm_campaign: (q.get("utm_campaign") ?? "").slice(0, 120),
  };
  return first;
}

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

/** Serverseitige Bereinigung eines mitgeschickten Source-Objekts. */
export function sanitizeSource(v: unknown): LeadSource {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return {
    referrer: str(o.referrer, 200),
    landing: str(o.landing, 200),
    utm_source: str(o.utm_source, 80),
    utm_medium: str(o.utm_medium, 80),
    utm_campaign: str(o.utm_campaign, 120),
  };
}

export function hasSource(s: LeadSource): boolean {
  return Boolean(
    s.referrer || s.landing || s.utm_source || s.utm_medium || s.utm_campaign,
  );
}

/**
 * Die eine Herkunfts-Zeile für Mail und Admin, z. B.
 * „Source: instagram.com · Campaign: weihnachten · Landing: /preise".
 * Ohne jede Angabe ehrlich „direct / unknown".
 */
export function formatSourceLine(s: LeadSource): string {
  const source = s.utm_source || s.referrer || "direct / unknown";
  const parts = [`Source: ${source}`];
  const campaign = [s.utm_medium, s.utm_campaign].filter(Boolean).join(" / ");
  if (campaign) parts.push(`Campaign: ${campaign}`);
  if (s.landing) parts.push(`Landing: ${s.landing}`);
  return parts.join(" · ");
}
