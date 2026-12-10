import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { demoMatches } from "@/lib/data";
import {
  allApplications,
  allJobs,
  directJobToMatch,
  loadMarketStore,
} from "@/lib/market";
import MatchList from "@/components/MatchList";
import { getLang } from "@/lib/i18n";
import { loadMasterProfile } from "@/lib/profiles";
import { sampleProfile } from "@/lib/ai";
import { ensureOwnerProfile } from "@/lib/owner";
import { ensureLiveJobsFresh, liveMatchesFor } from "@/lib/live-jobs";

export default async function MatchesPage() {
  const lang = await getLang();
  const de = lang === "de";
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const ownMatches = store.matches;

  // Direkt-Jobs des Marktplatzes (Phase 2) in derselben Ansicht,
  // mit „Direct on Myulo" gekennzeichnet.
  const market = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const appliedJobIds = new Set(
    allApplications(market)
      .filter((a) => a.freelancerEmail === email)
      .map((a) => a.jobId),
  );
  // Feed-Politik wie im Dashboard: echte Direkt-Postings in die
  // Hauptliste, Seed-Jobs nur in den Beispiel-Bereich unten.
  const openJobs = allJobs(market).filter(
    (j) => j.status === "open" && j.clientEmail !== email,
  );
  const directMatches = openJobs
    .filter((j) => !j.seed)
    .map((j) => directJobToMatch(j, appliedJobIds));
  const exampleMatches = [
    ...openJobs
      .filter((j) => j.seed)
      .map((j) => directJobToMatch(j, appliedJobIds)),
    ...demoMatches,
  ];

  // Echte Bewerber je Direkt-Job — der Avatar-Stapel auf der Karte
  // (Design-Paket nach Vorbild) zeigt nur, was wirklich da ist.
  const applicantsByJob: Record<string, { name: string }[]> = {};
  for (const a of allApplications(market)) {
    (applicantsByJob[a.jobId] ??= []).push({ name: a.freelancerName });
  }

  // Live-Jobs aus den öffentlichen Feeds (Freelancer.com, RemoteOK,
  // We Work Remotely) — echte aktuelle Projekte, gegen das echte
  // Master-Profil des Nutzers bewertet (Beispiel-Profil nur als
  // Rückfall für Konten ohne eigenes Profil).
  if (user) await ensureOwnerProfile(user);
  const master = user ? await loadMasterProfile(user.email) : null;
  const profile = master?.profile ?? sampleProfile;
  const liveStore = await ensureLiveJobsFresh();
  const liveMatches = liveMatchesFor(liveStore.jobs, profile, 120);

  const allMatches = [...ownMatches, ...directMatches, ...liveMatches];

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">
          {de ? "Deine Matches heute" : "Your matches today"}
        </h1>
        <p className="text-sm text-fog">
          {allMatches.length > 0
            ? de
              ? `${allMatches.length} echte Projekte passen zu dir`
              : `${allMatches.length} real projects match you`
            : de
              ? "Noch keine echten Projekte — Beispiele unten"
              : "No real projects yet — examples below"}
        </p>
      </div>
      {/* Ein Gedanke pro Bereich (Referenz-System): Gibt es echte
          Matches, sagen Überschrift + Zähler alles — der Erklär-Absatz
          entfällt. Nur im Leerzustand führt er zur ersten Verbindung. */}
      {allMatches.length === 0 && (
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de ? (
          <>
            Jedes Projekt bewertet, mit Begründung. Noch ist nichts Echtes da —{" "}
            <a
              href="/app/plattformen"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              verbinde deine erste Plattform
            </a>
            , um hier deine eigenen Projekte zu sehen.
          </>
        ) : (
          <>
            Every project scored, with a reason. Nothing real here yet —{" "}
            <a
              href="/app/plattformen"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              connect your first platform
            </a>{" "}
            to see your own projects here.
          </>
        )}
      </p>
      )}

      <MatchList matches={allMatches} applicantsByJob={applicantsByJob} />

      {/* Beispiele: Demo-Matches + Seed-Jobs, klar getrennt und
          gekennzeichnet — keine echten Jobs. */}
      {exampleMatches.length > 0 && (
        <section
          aria-label={de ? "Beispiele" : "Examples"}
          className="mt-14"
        >
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-xl font-medium tracking-tight text-ink">
              {de ? "Beispiele" : "Examples"}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/8 px-3 py-1 text-xs font-medium text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
              {de ? "Keine echten Jobs" : "Not real jobs"}
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-mist">
            {de
              ? "So sehen Matches aus, sobald echte Projekte über deine Verbindungen eingehen."
              : "This is what matches look like once real projects arrive through your connections."}
          </p>
          <div className="mt-5 opacity-75">
            <MatchList matches={exampleMatches} applicantsByJob={{}} />
          </div>
        </section>
      )}
    </>
  );
}
