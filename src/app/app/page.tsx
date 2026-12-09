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
import {
  allApplications,
  allJobs,
  loadMarketStore,
} from "@/lib/market";
import DemoBadge from "@/components/DemoBadge";

const eur = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/** Kennzahl im Editorial-Index: grosse Zahl, darunter ruhige Beschriftung. */
function KpiStat({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub: string;
}) {
  return (
    <div className="py-5 max-sm:first:pt-0 sm:px-6 sm:first:pl-0 sm:last:pr-0">
      <p className="font-display text-4xl font-medium tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-2 text-sm font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-[13px] text-ink/50">{sub}</p>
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
      className="group -mx-2 rounded-xl px-2 py-2 transition hover:bg-ink/[0.04]"
    >
      <p className="font-display text-3xl font-medium tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-1 text-sm text-ink/60 transition group-hover:text-ink">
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
        className="flex items-center gap-4 py-3.5 transition"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium text-ink">
            {match.title}
          </span>
          <span className="mt-0.5 block truncate text-sm text-ink/55">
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

function SectionHead({
  title,
  meta,
}: {
  title: string;
  meta?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="font-display text-lg font-medium text-ink">{title}</h2>
      {meta ? <span className="text-[13px] text-ink/50">{meta}</span> : null}
    </div>
  );
}

export default async function OverviewPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  // Client-Sicht (Phase 2): ruhige Übersicht über die eigenen Postings —
  // ein klares Element pro Ansicht statt voller Listen.
  if (user?.role === "client") {
    const market = await loadMarketStore();
    const email = user.email.trim().toLowerCase();
    const ownJobs = allJobs(market).filter((j) => j.clientEmail === email);
    const ownIds = new Set(ownJobs.map((j) => j.id));
    const received = allApplications(market).filter((a) => ownIds.has(a.jobId));
    const openCount = ownJobs.filter((j) => j.status === "open").length;
    return (
      <>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display t-h2 font-medium text-ink">Overview</h1>
          <DemoBadge />
        </div>
        <div className="mt-9 grid border-y border-ink/10 max-sm:divide-y max-sm:divide-ink/10 sm:grid-cols-2 sm:divide-x sm:divide-ink/10">
          <KpiStat
            label="Open postings"
            value={openCount}
            sub={`${ownJobs.length} in total`}
          />
          <KpiStat
            label="Applications received"
            value={received.length}
            sub="From verified Myulo profiles"
          />
        </div>
        <div className="mt-10">
          <Link
            href="/app/posten"
            className="inline-flex min-h-[52px] items-center rounded-full bg-ink px-6 text-base font-medium text-night transition hover:bg-ink/85"
          >
            Post a job
          </Link>
          <Link
            href="/app/postings"
            className="ml-3 inline-flex min-h-[52px] items-center rounded-full bg-ink/6 px-6 text-base font-medium text-ink transition hover:bg-ink/10"
          >
            Your postings
          </Link>
        </div>
      </>
    );
  }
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
          <span aria-hidden="true" className="shrink-0 text-sm text-ink/50">
            →
          </span>
        </Link>
      )}

      {/* Kennzahlen als ruhiger Index statt Karten */}
      <div className="mt-9 grid border-y border-ink/10 max-sm:divide-y max-sm:divide-ink/10 sm:grid-cols-3 sm:divide-x sm:divide-ink/10">
        <KpiStat
          label={`Earnings · ${demoEarnings.currentMonthLabel.split(" ")[0]}`}
          value={eur.format(demoEarnings.currentMonth)}
          sub="Current month"
        />
        <KpiStat
          label="Outstanding"
          value={eur.format(demoEarnings.outstanding)}
          sub={`${demoEarnings.outstandingCount} open items`}
        />
        <div className="py-5 max-sm:last:pb-0 sm:px-6 sm:last:pr-0">
          <p className="font-display text-xl leading-snug font-medium tracking-tight text-ink">
            {demoEarnings.lastProject.title}
          </p>
          <p className="mt-2 text-sm font-medium text-ink">Latest project</p>
          <p className="mt-0.5 text-[13px] text-ink/50">
            {eur.format(demoEarnings.lastProject.amount)} ·{" "}
            {demoEarnings.lastProject.company}
          </p>
        </div>
      </div>

      {/* Pipeline */}
      <section className="mt-10">
        <SectionHead title="Your pipeline" />
        <div className="mt-3 grid grid-cols-3 gap-2 max-sm:grid-cols-1">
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
      </section>

      <div className="mt-10 grid gap-x-12 gap-y-10 border-t border-ink/10 pt-8 lg:grid-cols-2">
        {/* Profile strength */}
        <section>
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-medium text-ink">
              Profile strength
            </h2>
            <span className="font-display text-lg font-medium text-ink">
              {demoProfileStrength.percent}&nbsp;%
            </span>
          </div>
          <div
            className="mt-4 h-1 overflow-hidden rounded-full bg-ink/10"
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
              <li key={item} className="flex items-center gap-2.5 text-ink/75">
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
                  className="flex items-center gap-2.5 text-ink/75 transition hover:text-ink"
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
        </section>

        {/* Plattformen */}
        <section>
          <SectionHead
            title="Platforms"
            meta={
              store.consent.active
                ? "Your alerts are connected"
                : "19 of 48 actively connected"
            }
          />
          <ul className="mt-2 flex flex-col divide-y divide-ink/[0.07]">
            {demoPlatforms.map((p) => (
              <li
                key={p.name}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-ink">{p.name}</span>
                  {(matchesByPlatform.get(p.name) ?? 0) > 0 && (
                    <span className="block text-xs text-ink/50">
                      {matchesByPlatform.get(p.name)}{" "}
                      {matchesByPlatform.get(p.name) === 1 ? "match" : "matches"}
                    </span>
                  )}
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                    store.consent.active
                      ? "bg-accent/15 text-accent"
                      : "bg-ink/[0.06] text-ink/60"
                  }`}
                >
                  {store.consent.active ? "Alert active" : p.status}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/app/plattformen"
            className="mt-3 inline-block text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Manage all platforms
          </Link>
        </section>
      </div>

      {/* Score-Verteilung über alle Matches */}
      <section className="mt-10 border-t border-ink/10 pt-8">
        <SectionHead
          title="Score distribution"
          meta={`Average ${averageScore} %`}
        />
        <ul className="mt-5 flex flex-col gap-2.5">
          {scoreBands.map((band) => (
            <li key={band.label} className="flex items-center gap-4">
              <span className="w-16 shrink-0 text-sm text-ink/60">
                {band.label}
              </span>
              <span
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/[0.08]"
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
      </section>

      {/* Latest matches */}
      <section className="mt-10 border-t border-ink/10 pt-8">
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
        <ul className="mt-1 flex flex-col divide-y divide-ink/[0.07]">
          {allMatches.slice(0, 3).map((m) => (
            <MatchRow key={m.id} match={m} />
          ))}
        </ul>
      </section>
    </>
  );
}
