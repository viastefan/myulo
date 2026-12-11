import platformsData from "@/data/platforms.json";
import type { Lang } from "@/lib/i18n";

/* ---------- Plattform-Abdeckung: EINE Status-Logik für Startseite
   und /plattformen (Design-Update 11. Dez. 2026) ----------
   Der Status wird EHRLICH aus den Daten in src/data/platforms.json
   abgeleitet, nie hartkodiert:
   - „Live“      = öffentlicher Live-Feed: apiStatus „yes“ ODER eine
                   der drei Feed-Plattformen (Freelancer.com, RemoteOK,
                   We Work Remotely).
   - „Teilweise“ = alerts „yes“ (Job-Mails/Alerts laufen in der eigenen
                   Sitzung, aber kein öffentlicher Feed).
   - „Geplant“   = alles andere.
   Stand der Ableitung (49 Einträge): 6 live / 27 teilweise / 16 geplant. */

export type PlatformEntry = {
  id: string;
  name: string;
  group: string;
  region: string;
  focus: string;
  alerts: string;
  apiStatus: string;
  logo?: string;
};

export const allPlatforms = (platformsData as { platforms: PlatformEntry[] })
  .platforms;

const FEED_IDS = new Set(["freelancer-com", "remoteok", "we-work-remotely"]);

export type PlatformStatus = "live" | "partial" | "planned";

export function platformStatus(p: PlatformEntry): PlatformStatus {
  if (p.apiStatus === "yes" || FEED_IDS.has(p.id)) return "live";
  if (p.alerts === "yes") return "partial";
  return "planned";
}

export function platformCounts() {
  const counts = { total: allPlatforms.length, live: 0, partial: 0, planned: 0 };
  for (const p of allPlatforms) counts[platformStatus(p)] += 1;
  return counts;
}

export function statusLabel(status: PlatformStatus, lang: Lang): string {
  if (status === "live") return "Live";
  if (status === "partial") return lang === "de" ? "Teilweise" : "Partial";
  return lang === "de" ? "Geplant" : "Planned";
}

/* Status-Punkt: eine Farbfamilie (Salbei), drei Füllgrade —
   voll = live, halb = teilweise, offen = geplant. Ruhig, ohne Ampel. */
export function StatusDot({ status }: { status: PlatformStatus }) {
  const cls =
    status === "live"
      ? "bg-petrol"
      : status === "partial"
        ? "bg-petrol/40"
        : "bg-ink/20";
  return (
    <span
      aria-hidden="true"
      className={`h-2 w-2 shrink-0 rounded-full ${cls}`}
    />
  );
}

export function platformGroups(lang: Lang): { key: string; title: string }[] {
  return [
    { key: "dach", title: "DACH" },
    { key: "international", title: "International" },
    {
      key: "nische",
      title: lang === "de" ? "Nischen-Plattformen" : "Niche platforms",
    },
  ];
}

/* Eine ruhige Kachel je Plattform: Logo (falls vorhanden) + Name,
   darunter Region · Fokus, rechts der Status-Punkt mit Label. */
export function PlatformTile({
  p,
  lang,
}: {
  p: PlatformEntry;
  lang: Lang;
}) {
  const status = platformStatus(p);
  return (
    <li className="flex items-center justify-between gap-4 rounded-[20px] bg-panel px-4 py-3.5 ring-1 ring-ink/10">
      <span className="flex min-w-0 items-center gap-3.5">
        {p.logo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={p.logo}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="partner-logo-strong h-[18px] w-auto max-w-[72px] shrink-0 object-contain object-left"
          />
        )}
        <span className="min-w-0">
          <span className="font-display block truncate text-[15px] font-medium text-ink">
            {p.name}
          </span>
          <span className="mt-0.5 block truncate text-[13px] text-fog">
            {p.region} · {lang === "de" && p.focus === "All" ? "Alle" : p.focus}
          </span>
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2 text-[13px] text-fog">
        <StatusDot status={status} />
        {statusLabel(status, lang)}
      </span>
    </li>
  );
}

/* Summen-Zeile: die tatsächlich aus den Daten gezählten Zahlen als
   .stat-num — gesamt / live / teilweise / geplant. */
export function PlatformSummary({ lang }: { lang: Lang }) {
  const de = lang === "de";
  const counts = platformCounts();
  const stats: { value: number; label: string }[] = [
    { value: counts.total, label: de ? "Plattformen" : "Platforms" },
    { value: counts.live, label: statusLabel("live", lang) },
    { value: counts.partial, label: statusLabel("partial", lang) },
    { value: counts.planned, label: statusLabel("planned", lang) },
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4">
      {stats.map((s) => (
        <div key={s.label}>
          <dd className="stat-num">{s.value}</dd>
          <dt className="mt-1.5 flex items-center gap-2 text-sm text-fog">
            {s.label !== (de ? "Plattformen" : "Platforms") && (
              <StatusDot
                status={
                  s.label === "Live"
                    ? "live"
                    : s.label === statusLabel("partial", lang)
                      ? "partial"
                      : "planned"
                }
              />
            )}
            {s.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}

/* Alle Plattformen, gruppiert als ruhiges Kachel-Raster. */
export function PlatformGroups({ lang }: { lang: Lang }) {
  const de = lang === "de";
  return (
    <div className="flex flex-col gap-12">
      {platformGroups(lang).map((g) => {
        const entries = allPlatforms.filter((p) => p.group === g.key);
        if (entries.length === 0) return null;
        return (
          <div key={g.key}>
            <h3 className="font-display text-[15px] font-medium text-ink">
              {g.title}
              <span className="ml-2 text-sm font-normal text-fog">
                {entries.length} {de ? "Plattformen" : "platforms"}
              </span>
            </h3>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {entries.map((p) => (
                <PlatformTile key={p.id} p={p} lang={lang} />
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
