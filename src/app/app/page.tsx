import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, isAdminEmail, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  demoProfileStrength,
  type Match,
} from "@/lib/data";
import {
  allApplications,
  allJobs,
  loadMarketStore,
} from "@/lib/market";
import DemoBadge from "@/components/DemoBadge";
import { ScoreRing } from "@/components/ScoreRing";
import { LogoGlyph } from "@/components/LogoMark";

const eur = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

/**
 * Übersicht als Bento-Raster (Design-Neustart 9. Dez. 2026):
 * Jede Kachel EINE Sache, unterschiedliche Größen nach Wichtigkeit,
 * großzügige Abstände, keine Linien — Überblick auf einen Blick
 * statt Listen-Wüste. Mobil 2 Spalten, Desktop 4.
 */
function Tile({
  href,
  className = "",
  children,
  petrol = false,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  petrol?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`press flex flex-col rounded-[28px] p-5 sm:p-6 ${
        petrol ? "bg-[#0a5c63] text-white" : "bg-panel"
      } ${className}`}
    >
      {children}
    </Link>
  );
}

function TileLabel({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <p
      className={`mt-auto pt-4 text-[13px] font-medium ${light ? "text-white/75" : "text-mist"}`}
    >
      {children}
    </p>
  );
}

function BigNumber({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-display text-[38px] leading-none font-semibold tracking-tight text-ink">
      {children}
    </p>
  );
}

const platformLogoFiles: { name: string; src: string; cls: string }[] = [
  { name: "freelancermap", src: "/logos/freelancermap.svg", cls: "h-[22px]" },
  { name: "GULP", src: "/logos/gulp-wordmark.svg", cls: "h-[15px]" },
  { name: "Malt", src: "/logos/malt.svg", cls: "h-[22px]" },
  { name: "freelance.de", src: "/logos/freelance-de-wordmark.png", cls: "h-[19px]" },
  { name: "Upwork", src: "/logos/upwork.svg", cls: "h-[21px]" },
  { name: "Fiverr", src: "/logos/fiverr.svg", cls: "h-[19px]" },
];

function MatchRow({ match }: { match: Match }) {
  return (
    <li>
      <Link
        href="/app/matches"
        className="press flex items-center gap-4 rounded-[20px] bg-ink/[0.03] px-4 py-3.5"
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
        <ScoreRing score={match.score} size={40} />
      </Link>
    </li>
  );
}

export default async function OverviewPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);

  // Client-Bento (Phase 2): Posten ist die Hauptaktion, daneben die Zahlen.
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
        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Tile href="/app/posten" petrol className="col-span-2 min-h-[168px]">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </span>
            <p className="font-display mt-4 text-[22px] leading-tight font-semibold">
              Post a job
            </p>
            <TileLabel light>Live in a minute — also small, quick jobs</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{openCount}</BigNumber>
            <TileLabel>Open postings · {ownJobs.length} in total</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{received.length}</BigNumber>
            <TileLabel>Applications received, from verified profiles</TileLabel>
          </Tile>
          <div className="col-span-2 rounded-[28px] bg-panel p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-medium text-ink">Your postings</h2>
              <Link href="/app/postings" className="text-sm font-medium text-[#0a5c63]">
                View all
              </Link>
            </div>
            {ownJobs.length === 0 ? (
              <p className="mt-3 text-[15px] text-mist">
                Nothing posted yet — your first job takes a minute.
              </p>
            ) : (
              <ul className="mt-3 flex flex-col gap-2">
                {ownJobs.slice(0, 3).map((j) => (
                  <li key={j.id}>
                    <Link
                      href="/app/postings"
                      className="press flex items-center gap-3 rounded-[18px] bg-ink/[0.03] px-4 py-3"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium text-ink">
                          {j.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[13px] text-mist">
                          {j.remote} · {j.duration} · €{j.budgetMin}–€{j.budgetMax} / day
                        </span>
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                          j.status === "open"
                            ? "bg-[#1e8e3e]/15 text-[#1e8e3e]"
                            : "bg-ink/8 text-mist"
                        }`}
                      >
                        {j.status === "open" ? "Open" : "Closed"}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </>
    );
  }

  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const agentSettings = user ? await loadAgentSettings(user.email) : null;
  const allMatches = [...store.matches, ...demoMatches];
  const topMatch = [...allMatches].sort((a, b) => b.score - a.score)[0];
  const newCount = allMatches.filter((m) => m.status === "New").length;
  const openApplications = demoApplications.filter(
    (a) => a.status === "Draft ready" || a.status === "Sent",
  ).length;
  const replies = demoApplications.filter(
    (a) => a.status === "Reply received",
  ).length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">Overview</h1>
        <DemoBadge />
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {/* Top-Match: die größte Kachel */}
        {topMatch && (
          <Tile href="/app/matches" className="col-span-2 min-h-[190px]">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                {topMatch.origin === "direct" ? (
                  <LogoGlyph tone="petrol" className="h-9 w-9" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={
                      platformLogoFiles.find(
                        (l) => l.name === topMatch.platform,
                      )?.src ?? "/logos/freelancermap.svg"
                    }
                    alt={topMatch.platform}
                    className="h-[26px] w-auto max-w-[130px] object-contain"
                  />
                )}
                <p className="font-display mt-4 text-[21px] leading-snug font-semibold text-ink">
                  {topMatch.title}
                </p>
                <p className="mt-1 truncate text-sm text-mist">
                  {topMatch.company} · {topMatch.meta}
                </p>
              </div>
              <ScoreRing score={topMatch.score} size={54} />
            </div>
            <TileLabel>
              Top match today · {topMatch.platform}
              {topMatch.origin === "direct" ? " · Direct on Myulo" : ""}
            </TileLabel>
          </Tile>
        )}

        {/* Neue Matches */}
        <Tile href="/app/matches" className="min-h-[150px]">
          <BigNumber>{newCount}</BigNumber>
          <TileLabel>New matches since yesterday</TileLabel>
        </Tile>

        {/* Agent-Status */}
        <Tile href="/app/agent" className="min-h-[150px]">
          <span
            aria-hidden="true"
            className={`h-3 w-3 rounded-full ${agentSettings?.enabled ? "bg-[#1e8e3e]" : "bg-ink/25"}`}
          />
          <p className="font-display mt-3 text-[19px] leading-snug font-semibold text-ink">
            {agentSettings?.enabled ? "Agent active" : "Agent paused"}
          </p>
          <TileLabel>
            {agentSettings?.enabled
              ? `From ${agentSettings.minScore}% · max. ${agentSettings.dailyLimit} per day`
              : "Switch it on and set your guardrails"}
          </TileLabel>
        </Tile>

        {/* Bewerbungen */}
        <Tile href="/app/bewerbungen" className="min-h-[150px]">
          <BigNumber>{openApplications}</BigNumber>
          <TileLabel>
            Open applications{replies > 0 ? ` · ${replies} with a reply` : ""}
          </TileLabel>
        </Tile>

        {/* Einnahmen */}
        <Tile href="/app/einnahmen" className="min-h-[150px]">
          <BigNumber>{eur.format(demoEarnings.currentMonth)}</BigNumber>
          <TileLabel>
            Earned in {demoEarnings.currentMonthLabel.split(" ")[0]} ·{" "}
            {eur.format(demoEarnings.outstanding)} outstanding
          </TileLabel>
        </Tile>

        {/* Plattformen: große Logos, frei stehend */}
        <Tile href="/app/plattformen" className="col-span-2 min-h-[150px]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-1">
            {platformLogoFiles.map((l) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={l.name}
                src={l.src}
                alt={l.name}
                className={`${l.cls} w-auto object-contain`}
              />
            ))}
          </div>
          <TileLabel>
            {store.consent.active
              ? "Your alerts are connected — 48 platforms, one view"
              : "19 of 48 platforms actively connected"}
          </TileLabel>
        </Tile>

        {/* Alerts */}
        <Tile href="/app/alerts" className="min-h-[150px]">
          <BigNumber>{store.matches.length}</BigNumber>
          <TileLabel>
            Projects from your alerts
            {store.consent.active ? " · consent active" : " · consent off"}
          </TileLabel>
        </Tile>

        {/* Profilstärke */}
        <Tile href="/app/profil" className="min-h-[150px]">
          <BigNumber>{demoProfileStrength.percent}%</BigNumber>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div
              className="h-full rounded-full bg-[#0a5c63]"
              style={{ width: `${demoProfileStrength.percent}%` }}
            />
          </div>
          <TileLabel>
            Profile strength · {demoProfileStrength.open.length} open items
          </TileLabel>
        </Tile>

        {/* Letzte Matches, breit */}
        <div className="col-span-2 rounded-[28px] bg-panel p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-medium text-ink">
              Latest matches
            </h2>
            <Link
              href="/app/matches"
              className="text-sm font-medium text-[#0a5c63]"
            >
              View all
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {allMatches.slice(0, 3).map((m) => (
              <MatchRow key={m.id} match={m} />
            ))}
          </ul>
        </div>
      </div>

      {/* Weitere Bereiche (nur mobil): was nicht in der Tab-Bar steht */}
      <section className="mt-8 md:hidden">
        <h2 className="font-display text-lg font-medium text-ink">More areas</h2>
        <div className="mt-3 flex flex-col gap-2">
          {[
            { href: "/app/alerts", label: "Alerts", hint: "Your platform alerts, scored" },
            { href: "/app/einnahmen", label: "Earnings", hint: "What your projects brought in" },
            { href: "/app/plattformen", label: "Platforms", hint: "48 platforms, one connection each" },
            ...(isAdminEmail(user?.email ?? "")
              ? [{ href: "/app/admin", label: "Admin", hint: "Waitlist and operations" }]
              : []),
          ].map((row) => (
            <Link
              key={row.href}
              href={row.href}
              className="press flex items-center justify-between gap-3 rounded-[20px] bg-panel px-5 py-4"
            >
              <span>
                <span className="block font-display text-[15px] font-medium text-ink">
                  {row.label}
                </span>
                <span className="mt-0.5 block text-[13px] text-mist">{row.hint}</span>
              </span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-fog" aria-hidden="true">
                <path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
              </svg>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
