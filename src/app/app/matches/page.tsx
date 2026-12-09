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
  const directMatches = allJobs(market)
    .filter((j) => j.status === "open" && j.clientEmail !== email)
    .map((j) => directJobToMatch(j, appliedJobIds));

  // Echte Bewerber je Direkt-Job — der Avatar-Stapel auf der Karte
  // (Design-Paket nach Vorbild) zeigt nur, was wirklich da ist.
  const applicantsByJob: Record<string, { name: string }[]> = {};
  for (const a of allApplications(market)) {
    (applicantsByJob[a.jobId] ??= []).push({ name: a.freelancerName });
  }

  const allMatches = [...ownMatches, ...directMatches, ...demoMatches];

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">
          {de ? "Deine Matches heute" : "Your matches today"}
        </h1>
        <p className="text-sm text-fog">
          {ownMatches.length > 0
            ? de
              ? `${ownMatches.length} aus deinen Alerts · plus Demo-Daten`
              : `${ownMatches.length} from your alerts · plus demo data`
            : de
              ? `${allMatches.length} von 128 Projekten passen zu dir`
              : `${allMatches.length} of 128 projects match you`}
        </p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {ownMatches.length > 0 ? (
          <>{de ? "Projekte aus deinen Alerts zuerst — jedes Projekt bewertet, mit Begründung." : "Projects from your alerts first — every project scored, with a reason."}</>
        ) : de ? (
          <>
            Jedes Projekt bewertet, mit Begründung. Demo-Daten —{" "}
            <a
              href="/app/alerts"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              verbinde deine Alerts
            </a>
            , um hier deine eigenen Projekte zu sehen.
          </>
        ) : (
          <>
            Every project scored, with a reason. Demo data —{" "}
            <a
              href="/app/alerts"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              connect your alerts
            </a>{" "}
            to see your own projects here.
          </>
        )}
      </p>

      <MatchList matches={allMatches} applicantsByJob={applicantsByJob} />
    </>
  );
}
