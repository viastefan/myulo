import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { demoMatches } from "@/lib/data";
import MatchList from "@/components/MatchList";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const ownMatches = store.matches;
  const allMatches = [...ownMatches, ...demoMatches];

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Deine Matches heute
        </h1>
        <p className="text-sm text-fog">
          {ownMatches.length > 0
            ? `${ownMatches.length} aus deinen Alerts · dazu Demo-Daten`
            : "4 von 128 Projekten passen zu dir"}
        </p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {ownMatches.length > 0 ? (
          <>
            Oben stehen die Projekte aus deinen eigenen Alerts (Badge „Aus
            deinem Alert“), darunter Demo-Daten als Beispiel, wie deine eine
            Ansicht aussieht.
          </>
        ) : (
          <>
            Demo-Daten: So sieht deine eine Ansicht aus. Später kommen hier
            die echten Projekte aus deinen Plattform-Alerts an – gefiltert,
            bewertet und mit Begründung.{" "}
            <a
              href="/app/alerts"
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              Jetzt Alerts verbinden
            </a>
          </>
        )}
      </p>

      <MatchList matches={allMatches} />
    </>
  );
}
