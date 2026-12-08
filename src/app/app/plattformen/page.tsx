import Link from "next/link";
import platformsData from "@/data/platforms.json";

type Platform = {
  id: string;
  name: string;
  group: string;
  category: string;
  description: string;
  volume: string;
  priority: string;
  wave?: number;
  alert: boolean;
  api: boolean;
  logo?: string;
};

const groups: { key: string; title: string; hint: string }[] = [
  {
    key: "dach",
    title: "DACH",
    hint: "Die Projektbörsen und Marktplätze aus Deutschland, Österreich und der Schweiz.",
  },
  {
    key: "international",
    title: "International",
    hint: "Weltweite Plattformen – von Myulo auf DACH-Kunden und Remote-Projekte gefiltert.",
  },
  {
    key: "nische",
    title: "Nischen",
    hint: "Spezialisierte Plattformen für bestimmte Skills, Branchen oder Arbeitsmodelle.",
  },
];

const platforms = platformsData.platforms as Platform[];

function PlatformCard({ platform }: { platform: Platform }) {
  const isActive = platform.wave === 1 || platform.wave === 2;
  const isApiPlatform =
    platform.id === "freelancer-com" || platform.id === "remoteok";
  return (
    <article className="flex flex-col rounded-2xl bg-panel p-6 ring-1 ring-ink/8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {platform.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={platform.logo}
              alt=""
              className="h-6 w-auto max-w-28 shrink-0 object-contain partner-logo-strong"
            />
          ) : null}
          <h3 className="font-display truncate text-xl font-semibold text-ink">
            {platform.name}
          </h3>
        </div>
        {isActive ? (
          <span className="shrink-0 rounded-full bg-ink text-night px-3 py-1 text-xs font-bold">
            {isApiPlatform ? "API-Anbindung" : "Alert-Anbindung"}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-ink/8 px-3 py-1 text-xs font-semibold text-mist ring-1 ring-ink/10">
            folgt
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs font-semibold tracking-wider text-fog uppercase">
        {platform.category}
      </p>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-mist">
        {platform.description}
      </p>
      <p className="mt-3 text-sm text-fog">{platform.volume}</p>

      {isActive ? (
        <>
          {isApiPlatform ? (
            <button
              type="button"
              className="mt-5 rounded-xl bg-ink px-4 py-2.5 text-sm font-semibold text-night transition hover:bg-ink/85"
            >
              Per API verbinden
            </button>
          ) : (
            <Link
              href="/app/alerts"
              className="mt-5 rounded-xl bg-ink px-4 py-2.5 text-center text-sm font-semibold text-night transition hover:bg-ink/85"
            >
              Per Alert verbinden
            </Link>
          )}
          <p className="mt-3 text-xs leading-relaxed text-fog">
            {isApiPlatform ? (
              <>
                Die Verbindung ist über die offizielle API von{" "}
                {platform.name} vorgesehen – neue Projekte erscheinen dann
                in deiner Match-Liste, ganz ohne Alert-Weiterleitung.
              </>
            ) : (
              <>
                Du richtest bei {platform.name} einen Projekt-Alert ein und
                leitest ihn an deine persönliche Myulo-Adresse weiter. Den
                Rest macht Myulo.
                {platform.api
                  ? " Eine offizielle API ist vorhanden und wird als Nächstes angebunden."
                  : ""}
              </>
            )}
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            disabled
            className="mt-5 cursor-not-allowed rounded-xl bg-ink/8 px-4 py-2.5 text-sm font-semibold text-fog ring-1 ring-ink/10"
          >
            Anbindung folgt
          </button>
          <p className="mt-3 text-xs leading-relaxed text-fog">
            Diese Plattform steht auf der Liste, ist aber noch nicht
            angebunden. Wir melden uns, sobald sie verfügbar ist.
          </p>
        </>
      )}
    </article>
  );
}

export default function PlattformenPage() {
  const activeCount = platforms.filter(
    (p) => p.wave === 1 || p.wave === 2,
  ).length;
  return (
    <>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Deine Plattformen
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        So ist die Anbindung gedacht: Du verbindest deine Plattformen
        einmal, neue Projekte kommen aus deinen eigenen Projekt-Alerts.
        Kein Scraping, keine Passwort-Weitergabe. Alle Angaben auf dieser
        Seite sind Demo-Daten.
      </p>
      <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink text-night px-4 py-2 text-sm font-semibold ring-1 ring-ink/40">
        <span className="h-2 w-2 rounded-full bg-ink" />
        {activeCount} von {platforms.length} Plattformen aktiv angebunden
      </p>

      {groups.map((group) => {
        const items = platforms.filter((p) => p.group === group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                {group.title}
              </h2>
              <span className="text-sm text-fog">
                {items.length}{" "}
                {items.length === 1 ? "Plattform" : "Plattformen"}
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fog">
              {group.hint}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {items.map((platform) => (
                <PlatformCard key={platform.id} platform={platform} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
