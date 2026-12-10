/**
 * Verbindungs-Schicht (9. Dez. 2026): ehrlicher Zustand je Plattform.
 *
 * Es gibt KEINE serverseitige Plattform-Anmeldung und kein Scraping.
 * Jobs erreichen Myulo auf genau vier echten Wegen:
 *  1. Alerts des Nutzers: Der Freelancer legt in seiner EIGENEN,
 *     eingeloggten Plattform-Sitzung einen Alert an; die Alert-Mails
 *     werden über /api/alerts/parse ausgewertet und landen als Matches
 *     im persönlichen AlertStore.
 *  2. Works with Claude: Über /api/claude/* liest der persönliche
 *     Assistent (in der Sitzung des Nutzers) Matches/Bewerbungen und
 *     führt freigegebene Aktionen aus.
 *  3. Direkt-Marktplatz: Clients posten Jobs direkt auf Myulo
 *     (lib/market.ts) — echte Postings echter Konten.
 *  4. Öffentliche Live-Feeds (10. Dez. 2026): Plattformen mit
 *     öffentlichem Feed ohne Login/Key (Freelancer.com, RemoteOK,
 *     We Work Remotely) liefern ihre aktuellen Projekte automatisch
 *     an alle Nutzer (lib/live-jobs.ts) — sie gelten hier als
 *     „connected", sobald Jobs von ihnen im Feed stehen.
 *
 * Der Verbindungs-Zustand wird deshalb NICHT behauptet, sondern aus
 * echten Signalen abgeleitet:
 *  - "connected": Es sind bereits echte Jobs dieser Plattform über
 *    Weg 1/2 bei diesem Nutzer eingegangen (AlertStore-Matches).
 *  - "ready": Die Plattform bietet heute einen gangbaren Weg
 *    (Alert oder API, Wave 1/2) — der Nutzer kann sie in seiner
 *    eigenen Sitzung verbinden; noch ist kein Job eingegangen.
 *  - "planned": Noch kein gangbarer Weg (Wave 3) — ehrlich als
 *    „in Vorbereitung" gezeigt, ohne Fake-„verbunden".
 */

export type ConnectionState = "connected" | "ready" | "planned";

export type PlatformLike = {
  id: string;
  name: string;
  wave?: number;
  alert: boolean;
  api: boolean;
};

/** Vergleichs-Schlüssel eines Plattform-Namens (Anzeige- oder ID-Form). */
function keyOf(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s*\(.*?\)\s*/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

/** Alle Schlüssel, unter denen Jobs dieser Plattform eingehen können. */
export function platformKeys(platform: PlatformLike): string[] {
  const keys = new Set<string>([keyOf(platform.id), keyOf(platform.name)]);
  // GULP firmiert in Alerts auch als „Randstad Professional".
  if (platform.id === "gulp-randstad-professional") {
    keys.add(keyOf("randstadprofessional"));
    keys.add(keyOf("randstad"));
  }
  if (platform.id === "freelance-de") keys.add(keyOf("freelance.de"));
  return [...keys];
}

/** Schlüssel der Plattformen, von denen dieser Nutzer schon echte Jobs hat. */
export function ingestedPlatformKeys(
  matches: { platform: string }[],
): Set<string> {
  return new Set(matches.map((m) => keyOf(m.platform)));
}

export function connectionState(
  platform: PlatformLike,
  ingested: Set<string>,
): ConnectionState {
  if (platformKeys(platform).some((k) => ingested.has(k))) return "connected";
  if (platform.wave === 1 || platform.wave === 2) return "ready";
  return "planned";
}

/** Was der Nutzer tun muss / was Myulo dann tut — je Zustand, kurz. */
export function connectionGuide(
  state: ConnectionState,
  platform: PlatformLike,
  de: boolean,
): { userStep: string; agentStep: string } {
  if (state === "connected") {
    return {
      userStep: de
        ? "Verbunden — Jobs dieser Plattform kommen bereits bei dir an."
        : "Connected — jobs from this platform already reach you.",
      agentStep: de
        ? "Myulo scored jeden neuen Job gegen dein Profil."
        : "Myulo scores every new job against your profile.",
    };
  }
  if (state === "ready") {
    return platform.api
      ? {
          userStep: de
            ? "In deiner eigenen Sitzung anmelden und die API-Verbindung freigeben."
            : "Sign in inside your own session and approve the API connection.",
          agentStep: de
            ? "Danach holt Myulo neue Jobs automatisch und scored sie."
            : "Myulo then pulls new jobs automatically and scores them.",
        }
      : {
          userStep: de
            ? "In deiner eigenen Sitzung auf der Plattform einen Alert mit deinen Skills anlegen."
            : "Create an alert with your skills in your own session on the platform.",
          agentStep: de
            ? "Neue Alert-Treffer landen hier — scored, mit Begründung, ohne Feed-Chaos."
            : "New alert hits land here — scored, with a reason, no feed chaos.",
        };
  }
  return {
    userStep: de
      ? "Noch in Vorbereitung — du musst hier nichts tun."
      : "Still in preparation — nothing for you to do here yet.",
    agentStep: de
      ? "Sobald der Weg steht, erscheint die Verbindung hier."
      : "As soon as the path is ready, the connection appears here.",
  };
}

export function connectionSummary(
  platforms: PlatformLike[],
  ingested: Set<string>,
): { connected: number; ready: number; planned: number } {
  const summary = { connected: 0, ready: 0, planned: 0 };
  for (const p of platforms) summary[connectionState(p, ingested)] += 1;
  return summary;
}
