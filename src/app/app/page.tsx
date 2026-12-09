import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, isAdminEmail, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import {
  demoApplications,
  demoMatches,
  type Match,
} from "@/lib/data";
import { getLang } from "@/lib/i18n";
import {
  allApplications,
  allJobs,
  directJobToMatch,
  loadMarketStore,
} from "@/lib/market";
import DemoBadge from "@/components/DemoBadge";
import AppChat from "@/components/chat/AppChat";
import { LogoGlyphAnimated } from "@/components/LogoMark";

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
      className={`press flex flex-col p-5 sm:p-6 ${
        petrol
          ? "rounded-[24px] bg-petrol text-white shadow-[var(--shadow-lift)]"
          : "card"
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
            className="press mt-9 inline-flex items-center gap-2.5 rounded-full bg-petrol px-7 py-3.5 text-base font-medium text-white shadow-[0_10px_24px_-10px_rgba(10,92,99,0.7)] transition hover:opacity-90"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-5 w-5" aria-hidden="true">
              <path d="M12 5v14M5 12h14" />
            </svg>
            {de ? "Job posten" : "Post a job"}
          </Link>
          <p className="mt-4 text-sm text-mist">
            {de ? "In einer Minute live — auch kleine, schnelle Jobs" : "Live in a minute — also small, quick jobs"}
          </p>
          <div className="mt-6 flex justify-center">
            <DemoBadge />
          </div>
        </section>

        <div className="mt-14 grid grid-cols-2 gap-4">
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{openCount}</BigNumber>
            <TileLabel>{de ? `Offene Postings · ${ownJobs.length} insgesamt` : `Open postings · ${ownJobs.length} in total`}</TileLabel>
          </Tile>
          <Tile href="/app/postings" className="min-h-[168px]">
            <BigNumber>{received.length}</BigNumber>
            <TileLabel>{de ? "Bewerbungen erhalten, von verifizierten Profilen" : "Applications received, from verified profiles"}</TileLabel>
          </Tile>
          <div className="col-span-2 card p-5 sm:p-6">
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

  // Dieselbe Match-Menge wie auf /app/matches: eigene Alerts +
  // Direkt-Jobs des Marktplatzes + Demo-Daten.
  const market = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const appliedJobIds = new Set(
    allApplications(market)
      .filter((a) => a.freelancerEmail === email)
      .map((a) => a.jobId),
  );
  const directMatches = allJobs(market)
    .filter((j) => j.status === "open" && j.clientEmail !== email)
    .map((j) => directJobToMatch(j, appliedJobIds));
  const allMatches = [...store.matches, ...directMatches, ...demoMatches];

  const newCount = allMatches.filter((m) => m.status === "New").length;
  const openApplications = demoApplications.filter(
    (a) => a.status === "Draft ready" || a.status === "Sent",
  ).length;
  const replies = demoApplications.filter(
    (a) => a.status === "Reply received",
  ).length;

  return (
    <>
      {/* Die Chat-Startseite (Orchestration-Umbau): EIN Verlauf als
          Zentrale — Projekte als Reiter und Karten im Chat, Erklärungen
          und Aktionen direkt darunter. Kein Bento-Raster mehr. */}
      <div className="mx-auto mb-5 flex w-full max-w-3xl justify-center">
        <DemoBadge />
      </div>
      <AppChat
        name={user?.name ?? ""}
        matches={allMatches}
        summary={{
          newCount,
          openApplications,
          replies,
          agentEnabled: agentSettings?.enabled ?? false,
          agentMinScore: agentSettings?.minScore ?? 85,
          agentDailyLimit: agentSettings?.dailyLimit ?? 5,
        }}
      />
    </>
  );
}
