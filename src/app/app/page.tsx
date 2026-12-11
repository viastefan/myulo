import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, isAdminEmail, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import { demoMatches, type Match } from "@/lib/data";
import { getLang } from "@/lib/i18n";
import {
  allApplications,
  allJobs,
  directJobToMatch,
  loadMarketStore,
} from "@/lib/market";
import {
  collaborationsForClient,
  collaborationsForFreelancer,
} from "@/lib/collaborations";
import { loadMasterProfile } from "@/lib/profiles";
import { sampleProfile } from "@/lib/ai";
import { ensureOwnerProfile } from "@/lib/owner";
import { ensureLiveJobsFresh, liveMatchesFor } from "@/lib/live-jobs";
import AppChat from "@/components/chat/AppChat";
import CollaborationBar from "@/components/CollaborationBar";
import { LogoGlyphAnimated } from "@/components/LogoMark";
import { ScoreRing } from "@/components/ScoreRing";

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
  style,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
  petrol?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <Link
      href={href}
      style={style}
      className={`press animate-row-in flex flex-col p-5 sm:p-6 ${
        petrol
          ? "card-accent"
          : "card"
      } ${className}`}
    >
      {children}
    </Link>
  );
}

/** Tageszahl-Kachel des Heute-Dashboards: EINE große, ruhige Zahl,
 *  darunter ein kurzes Label — nichts weiter (Referenz-System:
 *  ein Gedanke pro Kachel, viel Luft). */
function StatTile({
  href,
  value,
  label,
  delay = 0,
}: {
  href: string;
  value: React.ReactNode;
  label: string;
  delay?: number;
}) {
  return (
    <Link
      href={href}
      className="press card animate-row-in p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <p className="stat-num">{value}</p>
      <p className="mt-2.5 text-[13px] leading-snug text-mist">{label}</p>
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
    <p className="stat-num">{children}</p>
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
    const clientCollabs = collaborationsForClient(market, email);
    return (
      <>
        {/* Zusammenarbeits-Leiste: oben steht immer, wer mit wem
            zusammenarbeitet — nur echte Marktplatz-Vorgänge. */}
        <CollaborationBar items={clientCollabs} de={de} role="client" />
        {/* Ruhiger Einstieg wie beim Freelancer: zentrierter Hero, die
            Hauptaktion (Job posten) als eine große Pill — darunter Zahlen. */}
        <section className="mx-auto max-w-2xl pt-4 text-center sm:pt-10">
          <span className="flex justify-center">
            <LogoGlyphAnimated className="h-8 w-auto" />
          </span>
          <h1 className="font-display mt-6 text-[30px] leading-[1.15] font-medium tracking-[-0.02em] text-ink sm:text-[36px]">
            {de ? "Wen brauchst du als Nächstes?" : "Who do you need next?"}
          </h1>
          <Link
            href="/app/posten"
            className="press mt-9 inline-flex items-center gap-2.5 rounded-full bg-ink px-7 py-3.5 text-base font-medium text-night shadow-[var(--shadow-lift)] transition hover:opacity-90"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {de ? "Job posten" : "Post a job"}
          </Link>
          <p className="mt-4 text-sm text-mist">
            {de ? "In einer Minute live — auch kleine, schnelle Jobs" : "Live in a minute — also small, quick jobs"}
          </p>
        </section>

        {/* Heute-Dashboard (Client): dieselbe Systematik wie beim
            Freelancer — erst die Tageszahlen als modulare Kacheln,
            darunter die Inhalte. */}
        <h2 className="t-kicker mt-14 text-fog">
          {de ? "Was heute ansteht" : "What's on today"}
        </h2>
        <div className="mt-5 grid grid-cols-2 gap-4">
          <Tile href="/app/postings" className="min-h-[168px]" style={{ animationDelay: "0ms" }}>
            <BigNumber>{openCount}</BigNumber>
            <TileLabel>{de ? `Offene Postings · ${ownJobs.length} insgesamt` : `Open postings · ${ownJobs.length} in total`}</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]" style={{ animationDelay: "70ms" }}>
            <BigNumber>{received.length}</BigNumber>
            <TileLabel>{de ? "Bewerbungen erhalten, von verifizierten Profilen" : "Applications received, from verified profiles"}</TileLabel>
          </Tile>
          <div className="animate-row-in col-span-2 card p-5 sm:p-6" style={{ animationDelay: "140ms" }}>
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
                            ? "bg-accent/15 text-accent"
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

  // Feed-Politik (9. Dez. 2026, erweitert 10. Dez. 2026): Der
  // Haupt-Feed zeigt NUR echte Jobs — eigene Alert-Treffer (aus den
  // eigenen Plattform-Sitzungen), echte Direkt-Postings echter
  // Client-Konten und Live-Jobs aus den öffentlichen Feeds
  // (lib/live-jobs.ts). Demo-Matches und Seed-Jobs erscheinen NICHT
  // als echte Inhalte, sondern nur unten im „Beispiele"-Bereich.
  const market = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const ownRealApplications = allApplications(market).filter(
    (a) => !a.seed && a.freelancerEmail === email,
  );
  const appliedJobIds = new Set(
    allApplications(market)
      .filter((a) => a.freelancerEmail === email)
      .map((a) => a.jobId),
  );
  const openJobs = allJobs(market).filter(
    (j) => j.status === "open" && j.clientEmail !== email,
  );
  const directMatches = openJobs
    .filter((j) => !j.seed)
    .map((j) => directJobToMatch(j, appliedJobIds));
  // Live-Jobs aus den öffentlichen Feeds — echte aktuelle Projekte,
  // gegen das Master-Profil bewertet (Inhaber-Profil wird beim ersten
  // Aufruf angelegt, damit Stefan sofort seine Jobs sieht).
  if (user) await ensureOwnerProfile(user);
  const master = user ? await loadMasterProfile(user.email) : null;
  const liveStore = await ensureLiveJobsFresh();
  const liveMatches = liveMatchesFor(
    liveStore.jobs,
    master?.profile ?? sampleProfile,
    60,
  );
  const allMatches = [...store.matches, ...directMatches, ...liveMatches];
  const exampleMatches: Match[] = [
    ...openJobs
      .filter((j) => j.seed)
      .map((j) => directJobToMatch(j, appliedJobIds)),
    ...demoMatches,
  ];

  const newCount = allMatches.filter((m) => m.status === "New").length;
  const openApplications = ownRealApplications.length;
  // Echte Antwort-Zustände gibt es im Marktplatz-Store noch nicht —
  // ehrlich 0 statt Demo-Zahlen.
  const replies: number = 0;
  const collabs = collaborationsForFreelancer(market, email);

  // Heute-Dashboard (Leitbild @joisoftware + Referenz-System von
  // @uiadrian/@qclaydesign): Es erscheint nur, wenn es heute etwas
  // Echtes zu zeigen gibt — sonst führt der ehrliche Leerzustand
  // unten. Der Top-Match ist die Hero-Karte (großer ruhiger Score-
  // Ring), die Tageszahlen laufen als modulare Kacheln darunter.
  const firstName =
    (user?.name ?? "").trim().split(/\s+/).filter(Boolean)[0] ?? "";
  const topMatch = [...allMatches].sort((a, b) => b.score - a.score)[0];
  const showDashboard = allMatches.length > 0 || openApplications > 0;
  const todayParts: string[] = [];
  if (newCount > 0)
    todayParts.push(
      de
        ? newCount === 1
          ? "1 neues Match"
          : `${newCount} neue Matches`
        : newCount === 1
          ? "1 new match"
          : `${newCount} new matches`,
    );
  if (openApplications > 0)
    todayParts.push(
      de
        ? openApplications === 1
          ? "1 offene Bewerbung"
          : `${openApplications} offene Bewerbungen`
        : openApplications === 1
          ? "1 open application"
          : `${openApplications} open applications`,
    );
  if (replies > 0)
    todayParts.push(
      de
        ? replies === 1
          ? "1 Antwort"
          : `${replies} Antworten`
        : replies === 1
          ? "1 reply"
          : `${replies} replies`,
    );
  // Profil-Status (Design-Update 11. Dez. 2026): ehrlicher Anteil
  // ausgefuellter Kernfelder des serverseitigen Master-Profils —
  // die vier Saetze (who/whatIDo/whatICan/whatIWant) plus die aus
  // ihnen abgeleiteten Werte Tagessatz (profile.rateDay) und
  // Verfuegbarkeit (profile.availability). Kein Profil = kein Wert.
  const profileCoreChecks = master
    ? [
        master.whoAmI.trim() !== "",
        master.whatIDo.trim() !== "",
        master.whatICan.trim() !== "",
        master.whatIWant.trim() !== "",
        master.profile.rateDay != null,
        master.profile.availability.trim() !== "",
      ]
    : null;
  const profileStatusPct = profileCoreChecks
    ? Math.round(
        (profileCoreChecks.filter(Boolean).length /
          profileCoreChecks.length) *
          100,
      )
    : null;

  const todaySentence =
    todayParts.length > 0
      ? de
        ? `Heute: ${todayParts.join(" · ")}.`
        : `Today: ${todayParts.join(" · ")}.`
      : de
        ? "Heute steht nichts Dringendes an."
        : "Nothing urgent on today.";

  return (
    <>
      {/* Zusammenarbeits-Leiste: oben steht immer, wer mit wem
          zusammenarbeitet (Vorbild Festag) — nur echte Vorgänge. */}
      <div className="mx-auto w-full max-w-3xl">
        <CollaborationBar items={collabs} de={de} role="freelancer" />
      </div>

      {/* Heute-Dashboard: Begrüßung + ein Satz, was heute ansteht,
          darunter die modularen Kacheln. Der Chat darunter bleibt die
          Arbeitsfläche — das Dashboard ist die ruhige Übersicht
          davor (Runterwisch-Gefühl der Referenz: erst der Tag auf
          einen Blick, dann die Inhalte). */}
      {showDashboard && (
        <section
          aria-label={de ? "Heute" : "Today"}
          className="mx-auto mb-12 w-full max-w-3xl"
        >
          <p className="t-kicker text-fog">{de ? "Was heute ansteht" : "What's on today"}</p>
          <h1 className="font-display mt-3 text-[30px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink sm:text-[34px]">
            {de
              ? `Hallo${firstName ? `, ${firstName}` : ""}.`
              : `Hi${firstName ? `, ${firstName}` : ""}.`}
          </h1>
          <p className="mt-2.5 text-[15px] text-mist">{todaySentence}</p>
          <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4">
            {topMatch && (
              <Link
                href="/app/matches"
                className="press card animate-row-in col-span-2 flex items-center gap-5 p-5 sm:p-6"
                style={{ animationDelay: "0ms" }}
              >
                <ScoreRing score={topMatch.score} size={72} />
                <span className="min-w-0 flex-1">
                  <span className="t-kicker block text-fog">
                    {de ? "Top-Match heute" : "Top match today"}
                  </span>
                  <span className="font-display mt-1.5 block truncate text-lg leading-snug font-semibold text-ink">
                    {topMatch.title}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-mist">
                    {topMatch.company} ·{" "}
                    {topMatch.origin === "direct"
                      ? "Myulo"
                      : topMatch.platform}
                  </span>
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 shrink-0 text-fog" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M9 7h8v8" />
                </svg>
              </Link>
            )}
            <StatTile
              href="/app/matches"
              value={newCount}
              label={de ? "Neue Matches heute" : "New matches today"}
              delay={60}
            />
            <StatTile
              href="/app/bewerbungen"
              value={openApplications}
              label={de ? "Offene Bewerbungen" : "Open applications"}
              delay={120}
            />
            <StatTile
              href="/app/profil"
              value={profileStatusPct != null ? `${profileStatusPct} %` : "—"}
              label={
                profileStatusPct != null
                  ? de
                    ? "Profil-Status"
                    : "Profile status"
                  : de
                    ? "Profil-Status — noch kein Profil"
                    : "Profile status — no profile yet"
              }
              delay={180}
            />
            <StatTile
              href="/app/agent"
              value={
                agentSettings?.enabled
                  ? de
                    ? "Aktiv"
                    : "On"
                  : de
                    ? "Aus"
                    : "Off"
              }
              label={
                de
                  ? `Dein Agent · ab Score ${agentSettings?.minScore ?? 85} · max. ${agentSettings?.dailyLimit ?? 5} pro Tag`
                  : `Your agent · from score ${agentSettings?.minScore ?? 85} · max. ${agentSettings?.dailyLimit ?? 5} a day`
              }
              delay={240}
            />
          </div>
        </section>
      )}

      {/* Ehrlicher Leerzustand, solange noch keine echten Jobs da
          sind: kein Fake-Feed, sondern der Weg zur ersten Verbindung. */}
      {allMatches.length === 0 && (
        <div className="card mx-auto mb-8 w-full max-w-3xl p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-ink">
            {de
              ? "Noch keine echten Projekte bei dir."
              : "No real projects yet."}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-mist">
            {de
              ? "Sobald du deine erste Plattform in deiner eigenen Sitzung verbindest, landen neue Projekte hier — bewertet, mit Begründung. Unten siehst du Beispiele, wie das aussieht."
              : "As soon as you connect your first platform in your own session, new projects land here — scored, with a reason. Below you can see examples of how that looks."}
          </p>
          <Link
            href="/app/plattformen"
            className="press mt-4 inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-night transition hover:opacity-85"
          >
            {de ? "Verbinde deine erste Plattform" : "Connect your first platform"}
          </Link>
        </div>
      )}

      {/* Die Chat-Startseite (Orchestration-Umbau): EIN Verlauf als
          Zentrale — Projekte als Reiter und Karten im Chat, Erklärungen
          und Aktionen direkt darunter. Kein Bento-Raster mehr. */}
      <AppChat
        name={user?.name ?? ""}
        matches={allMatches}
        hideHeader={showDashboard}
        summary={{
          newCount,
          openApplications,
          replies,
          agentEnabled: agentSettings?.enabled ?? false,
          agentMinScore: agentSettings?.minScore ?? 85,
          agentDailyLimit: agentSettings?.dailyLimit ?? 5,
        }}
      />

      {/* Beispiele — klar getrennt und gekennzeichnet, NICHT Teil des
          echten Feeds: Demo-Matches + Seed-Direktjobs zeigen nur, wie
          Karten mit echten Verbindungen aussehen. */}
      {exampleMatches.length > 0 && (
        <section
          aria-label={de ? "Beispiele" : "Examples"}
          className="mx-auto mt-12 w-full max-w-3xl"
        >
          <div className="flex items-center gap-2.5">
            <h2 className="t-kicker text-fog">
              {de ? "Beispiele" : "Examples"}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/8 px-3 py-1 text-xs font-medium text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
              {de ? "Keine echten Jobs" : "Not real jobs"}
            </span>
          </div>
          <p className="mt-2 text-sm text-mist">
            {de
              ? "So sehen deine Matches aus, sobald echte Projekte über deine Verbindungen eingehen."
              : "This is what your matches look like once real projects arrive through your connections."}
          </p>
          <ul className="mt-4 flex flex-col gap-2.5">
            {exampleMatches.slice(0, 4).map((m) => (
              <li
                key={m.id}
                className="flex items-center gap-3 rounded-[18px] bg-ink/[0.03] px-4 py-3"
              >
                <span className="font-display text-lg font-semibold text-fog">
                  {m.score}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium text-ink">
                    {m.title}
                  </span>
                  <span className="mt-0.5 block truncate text-[13px] text-mist">
                    {m.company} · {m.platform}
                  </span>
                </span>
                <span className="shrink-0 rounded-full bg-ink/8 px-2.5 py-1 text-xs font-medium text-mist">
                  {de ? "Beispiel" : "Example"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
