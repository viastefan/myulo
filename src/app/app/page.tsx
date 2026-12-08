import { demoMatches } from "@/lib/data";
import MatchList from "@/components/MatchList";

export default function DashboardPage() {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Deine Matches heute
        </h1>
        <p className="text-sm text-fog">4 von 128 Projekten passen zu dir</p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Demo-Daten: So sieht deine eine Ansicht aus. Später kommen hier die
        echten Projekte aus deinen Plattform-Alerts an – gefiltert, bewertet
        und mit Begründung.
      </p>

      <MatchList matches={demoMatches} />
    </>
  );
}
