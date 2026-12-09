import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, isAdminEmail, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import {
  demoApplications,
  demoEarnings,
  demoMatches,
  type Match,
} from "@/lib/data";
import { computeProfileScore, demoMarketFreelancer } from "@/lib/score";
import { getLang } from "@/lib/i18n";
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
        petrol ? "bg-petrol text-white" : "bg-panel"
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

function MatchRow({ match, de }: { match: Match; de: boolean }) {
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
            {match.origin === "alert" ? (de ? " · Aus deinem Alert" : " · From your alert") : ""}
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
  const lang = await getLang();
  const de = lang === "de";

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
          <h1 className="font-display t-h2 font-medium text-ink">{de ? "Übersicht" : "Overview"}</h1>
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
              {de ? "Job posten" : "Post a job"}
            </p>
            <TileLabel light>{de ? "In einer Minute live — auch kleine, schnelle Jobs" : "Live in a minute — also small, quick jobs"}</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{openCount}</BigNumber>
            <TileLabel>{de ? `Offene Postings · ${ownJobs.length} insgesamt` : `Open postings · ${ownJobs.length} in total`}</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{received.length}</BigNumber>
            <TileLabel>{de ? "Bewerbungen erhalten, von verifizierten Profilen" : "Applications received, from verified profiles"}</TileLabel>
          </Tile>
          <div className="col-span-2 rounded-[28px] bg-panel p-5 sm:p-6 lg:col-span-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-lg font-medium text-ink">{de ? "Deine Postings" : "Your postings"}</h2>
              <Link href="/app/postings" className="text-sm font-medium text-petrol">
                {de ? "Alle ansehen" : "View all"}
              </Link>
            </div>
            {ownJobs.length === 0 ? (
              <p className="mt-3 text-[15px] text-mist">
                {de ? "Noch nichts gepostet — dein erster Job dauert eine Minute." : "Nothing posted yet — your first job takes a minute."}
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
                        {j.status === "open" ? (de ? "Offen" : "Open") : de ? "Geschlossen" : "Closed"}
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
  const demoScore = computeProfileScore({
    skills: demoMarketFreelancer.skills,
    hasRate: true,
    hasStart: true,
    remoteFlexible: false,
    industries: 3,
    verifiedProjects: demoMarketFreelancer.verifiedProjects,
    responseRate: demoMarketFreelancer.responseRate,
    requestsLast7Days: demoMarketFreelancer.requestsLast7Days,
    hasPhoto: false,
    hasReferences: false,
  });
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
              {de ? "Top-Match heute" : "Top match today"} · {topMatch.platform}
              {topMatch.origin === "direct" ? (de ? " · Direkt auf Myulo" : " · Direct on Myulo") : ""}
            </TileLabel>
          </Tile>
        )}

        {/* Neue Matches */}
        <Tile href="/app/matches" className="min-h-[150px]">
          <BigNumber>{newCount}</BigNumber>
          <TileLabel>{de ? "Neue Matches seit gestern" : "New matches since yesterday"}</TileLabel>
        </Tile>

        {/* Agent-Status */}
        <Tile href="/app/agent" className="min-h-[150px]">
          <span
            aria-hidden="true"
            className={`h-3 w-3 rounded-full ${agentSettings?.enabled ? "bg-[#1e8e3e]" : "bg-ink/25"}`}
          />
          <p className="font-display mt-3 text-[19px] leading-snug font-semibold text-ink">
            {agentSettings?.enabled
              ? de
                ? "Agent aktiv"
                : "Agent active"
              : de
                ? "Agent pausiert"
                : "Agent paused"}
          </p>
          <TileLabel>
            {agentSettings?.enabled
              ? de
                ? `Ab ${agentSettings.minScore} % · max. ${agentSettings.dailyLimit} pro Tag`
                : `From ${agentSettings.minScore}% · max. ${agentSettings.dailyLimit} per day`
              : de
                ? "Schalte ihn ein und setze deine Leitplanken"
                : "Switch it on and set your guardrails"}
          </TileLabel>
        </Tile>

        {/* Bewerbungen */}
        <Tile href="/app/bewerbungen" className="min-h-[150px]">
          <BigNumber>{openApplications}</BigNumber>
          <TileLabel>
            {de ? "Offene Bewerbungen" : "Open applications"}
            {replies > 0 ? (de ? ` · ${replies} mit Antwort` : ` · ${replies} with a reply`) : ""}
          </TileLabel>
        </Tile>

        {/* Einnahmen */}
        <Tile href="/app/einnahmen" className="min-h-[150px]">
          <BigNumber>{eur.format(demoEarnings.currentMonth)}</BigNumber>
          <TileLabel>
            {de
              ? `Verdient im ${demoEarnings.currentMonthLabel.split(" ")[0]} · ${eur.format(demoEarnings.outstanding)} offen`
              : `Earned in ${demoEarnings.currentMonthLabel.split(" ")[0]} · ${eur.format(demoEarnings.outstanding)} outstanding`}
          </TileLabel>
        </Tile>

        {/* Plattformen als Kachel-Mosaik (Design-Paket, Nutzer-Vorbild):
            quadratische Kacheln — Portraits, Plattform-Logos auf Weiß,
            Petrol-Zähler-Kachel „+48". Das sachliche Raster passt zur
            Bento-Übersicht; das emotionale Netzwerk-Mosaik steht auf
            der Startseite (eine Bildsprache je Fläche). */}
        <Tile href="/app/plattformen" className="col-span-2 min-h-[150px]">
          <div className="grid grid-cols-3 gap-2.5 pt-1 sm:grid-cols-6" aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=160&h=160&fit=crop&crop=faces"
              alt=""
              loading="lazy"
              className="aspect-square w-full rounded-[20px] object-cover"
            />
            {[platformLogoFiles[0], platformLogoFiles[2]].map((l) => (
              <span
                key={l.name}
                className="flex aspect-square items-center justify-center rounded-[20px] bg-white p-3 ring-1 ring-ink/8"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.src} alt="" loading="lazy" className="max-h-6 w-auto max-w-full object-contain" />
              </span>
            ))}
            <span className="flex aspect-square items-center justify-center rounded-[20px] bg-petrol font-display text-lg font-semibold text-white">
              +48
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=160&h=160&fit=crop&crop=faces"
              alt=""
              loading="lazy"
              className="aspect-square w-full rounded-[20px] object-cover"
            />
            {[platformLogoFiles[4]].map((l) => (
              <span
                key={l.name}
                className="flex aspect-square items-center justify-center rounded-[20px] bg-white p-3 ring-1 ring-ink/8"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={l.src} alt="" loading="lazy" className="max-h-6 w-auto max-w-full object-contain" />
              </span>
            ))}
          </div>
          <TileLabel>
            {store.consent.active
              ? de
                ? "Deine Alerts sind verbunden — 48 Plattformen, eine Ansicht"
                : "Your alerts are connected — 48 platforms, one view"
              : de
                ? "19 von 48 Plattformen aktiv verbunden"
                : "19 of 48 platforms actively connected"}
          </TileLabel>
        </Tile>

        {/* Alerts */}
        <Tile href="/app/alerts" className="min-h-[150px]">
          <BigNumber>{store.matches.length}</BigNumber>
          <TileLabel>
            {de ? "Projekte aus deinen Alerts" : "Projects from your alerts"}
            {store.consent.active
              ? de
                ? " · Zustimmung aktiv"
                : " · consent active"
              : de
                ? " · Zustimmung aus"
                : " · consent off"}
          </TileLabel>
        </Tile>

        {/* Profil-Score: Ring statt Balken — ein Score-Element überall */}
        <Tile href="/app/profil" className="min-h-[150px]">
          <span className="flex items-center gap-4">
            <ScoreRing score={demoScore.breakdown.total} size={54} />
            <span className="font-display text-lg font-medium text-ink">
              {demoScore.level.label[lang]}
            </span>
          </span>
          <TileLabel>
            {lang === "de" ? "Dein Score" : "Your score"}
            {demoScore.levers[0]
              ? ` · ${lang === "de" ? "nächster Hebel" : "next lever"}: ${demoScore.levers[0].label[lang]}`
              : ""}
          </TileLabel>
        </Tile>

        {/* Letzte Matches, breit */}
        <div className="col-span-2 rounded-[28px] bg-panel p-5 sm:p-6 lg:col-span-4">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-lg font-medium text-ink">
              {de ? "Neueste Matches" : "Latest matches"}
            </h2>
            <Link
              href="/app/matches"
              className="text-sm font-medium text-petrol"
            >
              {de ? "Alle ansehen" : "View all"}
            </Link>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {allMatches.slice(0, 3).map((m) => (
              <MatchRow key={m.id} match={m} de={de} />
            ))}
          </ul>
        </div>
      </div>

      {/* Netzwerk-Reihe im NetworkMosaic-Stil der Website: runde
          Porträts + runde Logo-Blasen + Petrol-Zähler, eine ruhige
          Zeile als wiederkehrendes Marken-Element der Übersicht. */}
      <section className="mt-3 rounded-[28px] bg-panel p-5 sm:p-6">
        <div
          className="flex items-center gap-3 overflow-hidden sm:gap-4"
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=160&h=160&fit=crop&crop=faces"
            alt=""
            loading="lazy"
            className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-ink/10 sm:h-16 sm:w-16"
          />
          {[platformLogoFiles[0], platformLogoFiles[2]].map((l) => (
            <span
              key={l.name}
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 sm:h-16 sm:w-16"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.src} alt="" loading="lazy" className="h-auto w-[62%] object-contain" />
            </span>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=160&h=160&fit=crop&crop=faces"
            alt=""
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-ink/10 sm:h-14 sm:w-14"
          />
          <span className="font-display flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-petrol text-base font-semibold text-white sm:h-16 sm:w-16">
            +48
          </span>
          {[platformLogoFiles[4], platformLogoFiles[5]].map((l) => (
            <span
              key={l.name}
              className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-ink/10 sm:flex sm:h-16 sm:w-16"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.src} alt="" loading="lazy" className="h-auto w-[62%] object-contain" />
            </span>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=160&h=160&fit=crop&crop=faces"
            alt=""
            loading="lazy"
            className="hidden h-12 w-12 shrink-0 rounded-full object-cover ring-2 ring-ink/10 sm:block sm:h-14 sm:w-14"
          />
        </div>
        <p className="mt-4 text-[13px] font-medium text-mist">
          {de
            ? "Dein Netzwerk: Freelancer, Clients und 48 Plattformen in einer Ansicht"
            : "Your network: freelancers, clients and 48 platforms in one view"}
        </p>
      </section>

      {/* Weitere Bereiche (nur mobil): was nicht in der Tab-Bar steht */}
      <section className="mt-8 md:hidden">
        <h2 className="font-display text-lg font-medium text-ink">{de ? "Weitere Bereiche" : "More areas"}</h2>
        <div className="mt-3 flex flex-col gap-2">
          {[
            { href: "/app/alerts", label: "Alerts", hint: de ? "Deine Plattform-Alerts, bewertet" : "Your platform alerts, scored" },
            { href: "/app/einnahmen", label: de ? "Einnahmen" : "Earnings", hint: de ? "Was deine Projekte eingebracht haben" : "What your projects brought in" },
            { href: "/app/plattformen", label: de ? "Plattformen" : "Platforms", hint: de ? "48 Plattformen, je eine Verbindung" : "48 platforms, one connection each" },
            ...(isAdminEmail(user?.email ?? "")
              ? [{ href: "/app/admin", label: "Admin", hint: de ? "Warteliste und Betrieb" : "Waitlist and operations" }]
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
