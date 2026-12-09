import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  demoPlatforms,
  demoProfileStrength,
  type Match,
} from "@/lib/data";
import DemoBadge from "@/components/DemoBadge";

const eur = new Intl.NumberFormat("en-GB", {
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
      <p className="text-xs font-medium tracking-wider text-fog uppercase">
        {label}
      </p>
      <p className="font-display mt-3 text-3xl font-medium tracking-tight text-ink">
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
      <p className="font-display t-h2 font-medium text-ink">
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
          <span className="block truncate text-[15px] font-medium text-ink">
            {match.title}
          </span>
          <span className="mt-0.5 block truncate text-sm text-fog">
            {match.company} · {match.platform}
            {match.origin === "alert" ? " · From your alert" : ""}
          </span>
        </span>
        <span className="shrink-0 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-medium text-accent">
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
  const agentSettings = user ? await loadAgentSettings(user.email) : null;
  const allMatches = [...store.matches, ...demoMatches];
  const matchesByPlatform = new Map<string, number>();
  for (const m of allMatches) {
    matchesByPlatform.set(m.platform, (matchesByPlatform.get(m.platform) ?? 0) + 1);
  }
  const scoreBands = [
    { label: "90–100", count: allMatches.filter((m) => m.score >= 90).length },
    { label: "80–89", count: allMatches.filter((m) => m.score >= 80 && m.score < 90).length },
    { label: "70–79", count: allMatches.filter((m) => m.score >= 70 && m.score < 80).length },
    { label: "Below 70", count: allMatches.filter((m) => m.score < 70).length },
  ];
  const maxBand = Math.max(1, ...scoreBands.map((b) => b.count));
  const averageScore =
    allMatches.length > 0
      ? Math.round(allMatches.reduce((sum, m) => sum + m.score, 0) / allMatches.length)
      : 0;
  const openApplications = demoApplications.filter(
    (a) => a.status !== "Rejected",
  ).length;
  const replies = demoApplications.filter(
    (a) => a.status === "Reply received",
  ).length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">
          Overview
        </h1>
        <DemoBadge />
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Your earnings, your pipeline, your platforms — in one view.
      </p>
      {agentSettings && (
        <Link
          href="/app/agent"
          className="mt-6 flex max-w-xl items-center gap-3 rounded-full bg-panel py-2.5 pr-5 pl-4 ring-1 ring-ink/8 transition hover:ring-ink/20"
        >
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${
              agentSettings.enabled ? "bg-accent" : "bg-ink/25"
            }`}
          />
          <span className="min-w-0 flex-1 truncate text-sm text-ink">
            {agentSettings.enabled
              ? `Agent active — applies from ${agentSettings.minScore}% · max. ${agentSettings.dailyLimit} per day`
              : "Agent paused — switch it on and set your guardrails"}
          </span>
          <span aria-hidden="true" className="shrink-0 text-sm text-mist">
            →
          </span>
        </Link>
      )}

      {/* Kennzahlen */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <KpiCard
          label={`Earnings · ${demoEarnings.currentMonthLabel.split(" ")[0]}`}
          value={eur.format(demoEarnings.currentMonth)}
          sub="Current month · Demo data"
        />
        <KpiCard
          label="Outstanding"
          value={eur.format(demoEarnings.outstanding)}
          sub={`${demoEarnings.outstandingCount} open items · Demo data`}
        />
        <div className={cardClass}>
          <p className="text-xs font-medium tracking-wider text-fog uppercase">
            Latest project
          </p>
          <p className="font-display mt-3 text-lg leading-snug font-medium text-ink">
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
          <h2 className="font-display text-lg font-medium text-ink">
            Your pipeline
          </h2>
          <span className="text-sm text-fog">As of today · Demo data</span>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 max-sm:grid-cols-1">
          <PipelineStat
            href="/app/matches"
            value={allMatches.length}
            label="Active matches"
          />
          <PipelineStat
            href="/app/bewerbungen"
            value={openApplications}
            label="Open applications"
          />
          <PipelineStat
            href="/app/bewerbungen"
            value={replies}
            label="Replies received"
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {/* Profile strength */}
        <div className={cardClass}>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-medium text-ink">
              Profile strength
            </h2>
            <span className="font-display text-lg font-medium text-ink">
              {demoProfileStrength.percent}&nbsp;%
            </span>
          </div>
          <div
            className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
            role="img"
            aria-label={`Profile strength ${demoProfileStrength.percent} percent (demo data)`}
          >
            <div
              className="h-full rounded-full bg-ink"
              style={{ width: `${demoProfileStrength.percent}%` }}
            />
          </div>
          <ul className="mt-5 flex flex-col gap-2.5 text-sm">
            {demoProfileStrength.done.map((item) => (
              <li key={item} className="flex items-center gap-2.5 text-mist">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="w-4 shrink-0 text-accent"
                >
                  <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
                </svg>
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
            <h2 className="font-display text-lg font-medium text-ink">
              Platforms
            </h2>
            <span className="text-sm text-fog">
              {store.consent.active
                ? "Your alerts are connected"
                : "19 of 48 actively connected"}
            </span>
          </div>
          <ul className="mt-4 flex flex-col divide-y divide-ink/[0.06]">
            {demoPlatforms.map((p) => (
              <li
                key={p.name}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                  {(matchesByPlatform.get(p.name) ?? 0) > 0 && (
                    <span className="block text-xs text-fog">
                      {matchesByPlatform.get(p.name)}{" "}
                      {matchesByPlatform.get(p.name) === 1 ? "match" : "matches"}
                    </span>
                  )}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    store.consent.active
                      ? "bg-accent/15 text-accent"
                      : "bg-ink/8 text-mist"
                  }`}
                >
                  {store.consent.active ? "Alert active" : p.status}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/app/plattformen"
            className="mt-4 inline-block text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Manage all platforms
          </Link>
        </div>
      </div>

      {/* Score-Verteilung über alle Matches */}
      <div className={`${cardClass} mt-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-medium text-ink">
            Score distribution
          </h2>
          <span className="text-sm text-fog">
            Average {averageScore}&nbsp;% · {allMatches.length} matches · Demo data
          </span>
        </div>
        <ul className="mt-5 flex flex-col gap-3">
          {scoreBands.map((band) => (
            <li key={band.label} className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-sm font-medium text-mist">
                {band.label}
              </span>
              <span
                className="h-2 flex-1 overflow-hidden rounded-full bg-ink/10"
                role="img"
                aria-label={`${band.count} matches with a score of ${band.label}`}
              >
                <span
                  className={`block h-full rounded-full ${
                    band.label === "90–100" ? "bg-accent" : "bg-ink/25"
                  }`}
                  style={{ width: `${Math.round((band.count / maxBand) * 100)}%` }}
                />
              </span>
              <span className="w-8 shrink-0 text-right font-display text-sm font-medium text-ink">
                {band.count}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Latest matches */}
      <div className={`${cardClass} mt-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-medium text-ink">
            Latest matches
          </h2>
          <Link
            href="/app/matches"
            className="text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            View all matches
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
