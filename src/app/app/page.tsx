import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  demoPlatforms,
  demoProfileStrength,
  type Match,
} from "@/lib/data";
import DemoBadge from "@/components/DemoBadge";

const eur = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const cardClass =
  "card-shadow rounded-2xl bg-panel p-6 ring-1 ring-ink/10 sm:p-7";

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub: string;
}) {
  return (
    <div className={cardClass}>
      <p className="text-xs font-semibold tracking-wider text-fog uppercase">
        {label}
      </p>
      <p className="font-display mt-3 text-3xl font-bold tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-1.5 text-sm text-fog">{sub}</p>
    </div>
  );
}

function PipelineStat({
  href,
  value,
  label,
}: {
  href: string;
  value: number;
  label: string;
}) {
  return (
    <Link
      href={href}
      className="group rounded-xl px-4 py-3 transition hover:bg-ink/5"
    >
      <p className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-sm text-fog transition group-hover:text-ink">
        {label}
      </p>
    </Link>
  );
}

function MatchRow({ match }: { match: Match }) {
  return (
    <li>
      <Link
        href="/app/matches"
        className="flex items-center gap-4 rounded-xl px-3 py-3 transition hover:bg-ink/5"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-ink">
            {match.title}
          </span>
          <span className="mt-0.5 block truncate text-sm text-fog">
            {match.company} · {match.platform}
            {match.origin === "alert" ? " · Aus deinem Alert" : ""}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-ink/10 px-2.5 py-1 text-xs font-bold text-ink">
          {match.score}&nbsp;%
        </span>
      </Link>
    </li>
  );
}

export default async function OverviewPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const allMatches = [...store.matches, ...demoMatches];
  const openApplications = demoApplications.filter(
    (a) => a.status !== "Abgelehnt",
  ).length;
  const replies = demoApplications.filter(
    (a) => a.status === "Antwort erhalten",
  ).length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Übersicht
        </h1>
        <DemoBadge />
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Alles an einem Ort: deine Einnahmen, deine Pipeline und deine
        Plattformen. Die Zahlen unten sind Demo-Daten – sie zeigen, wie
        deine Plattform mit echten Projekten aussieht.
      </p>

      {/* Kennzahlen */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <KpiCard
          label={`Einnahmen · ${demoEarnings.currentMonthLabel.split(" ")[0]}`}
          value={eur.format(demoEarnings.currentMonth)}
          sub="Laufender Monat · Demo-Daten"
        />
        <KpiCard
          label="Ausstehend"
          value={eur.format(demoEarnings.outstanding)}
          sub={`${demoEarnings.outstandingCount} offene Posten · Demo-Daten`}
        />
        <div className={cardClass}>
          <p className="text-xs font-semibold tracking-wider text-fog uppercase">
            Letztes Projekt
          </p>
          <p className="font-display mt-3 text-lg leading-snug font-semibold text-ink">
            {demoEarnings.lastProject.title}
          </p>
          <p className="mt-1.5 text-sm text-fog">
            {eur.format(demoEarnings.lastProject.amount)} ·{" "}
            {demoEarnings.lastProject.company}
          </p>
        </div>
      </div>

      {/* Pipeline */}
      <div className={`${cardClass} mt-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink">
            Deine Pipeline
          </h2>
          <span className="text-sm text-fog">Stand heute · Demo-Daten</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 max-sm:grid-cols-1">
          <PipelineStat
            href="/app/matches"
            value={allMatches.length}
            label="Aktive Matches"
          />
          <PipelineStat
            href="/app/bewerbungen"
            value={openApplications}
            label="Offene Bewerbungen"
          />
          <PipelineStat
            href="/app/bewerbungen"
            value={replies}
            label="Antworten erhalten"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Profil-Stärke */}
        <div className={cardClass}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">
              Profil-Stärke
            </h2>
            <span className="font-display text-lg font-bold text-ink">
              {demoProfileStrength.percent}&nbsp;%
            </span>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
            role="img"
            aria-label={`Profil-Stärke ${demoProfileStrength.percent} Prozent (Demo-Daten)`}
          >
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${demoProfileStrength.percent}%` }}
            />
          </div>
          <ul className="mt-5 flex flex-col gap-2.5 text-sm">
            {demoProfileStrength.done.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-mist">
                <span className="font-semibold text-ink" aria-hidden="true">
                  ✓
                </span>
                {item}
              </li>
            ))}
            {demoProfileStrength.open.map((item) => (
              <li key={item}>
                <Link
                  href="/app/profil"
                  className="flex items-center gap-2.5 text-mist transition hover:text-ink"
                >
                  <span
                    className="h-4 w-4 shrink-0 rounded-full ring-1 ring-ink/25"
                    aria-hidden="true"
                  />
                  {item}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Plattformen */}
        <div className={cardClass}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-ink">
              Plattformen
            </h2>
            <span className="text-sm text-fog">
              {store.consent.active
                ? "Deine Alerts sind verbunden"
                : "19 von 48 aktiv angebunden"}
            </span>
          </div>
          <ul className="mt-4 flex flex-col divide-y divide-ink/[0.06]">
            {demoPlatforms.map((p) => (
              <li
                key={p.name}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span className="text-sm font-medium text-ink">{p.name}</span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                    store.consent.active
                      ? "bg-ink text-night"
                      : "bg-ink/8 text-mist ring-1 ring-ink/10"
                  }`}
                >
                  {store.consent.active ? "Alert aktiv" : p.status}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/app/plattformen"
            className="mt-4 inline-block text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Alle Plattformen verwalten
          </Link>
        </div>
      </div>

      {/* Neueste Matches */}
      <div className={`${cardClass} mt-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink">
            Neueste Matches
          </h2>
          <Link
            href="/app/matches"
            className="text-sm font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Alle Matches ansehen
          </Link>
        </div>
        <ul className="mt-3 flex flex-col">
          {allMatches.slice(0, 3).map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </ul>
      </div>
    </>
  );
}
