import { demoMatches } from "@/lib/data";

const statusClass: Record<string, string> = {
  "Entwurf bereit": "bg-white text-night",
  Gesendet: "bg-white/12 text-white",
  "Antwort erhalten": "bg-white/20 text-white",
  Neu: "bg-transparent text-mist ring-1 ring-white/20",
};

export default function DashboardPage() {
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
          Deine Matches heute
        </h1>
        <p className="text-sm text-fog">4 von 128 Projekten passen zu dir</p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Demo-Daten: So sieht deine eine Ansicht aus. Später kommen hier die
        echten Projekte aus deinen Plattform-Alerts an – gefiltert, bewertet
        und mit Begründung.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        {demoMatches.map((m) => (
          <article
            key={m.id}
            className="rounded-2xl bg-panel p-5 ring-1 ring-white/8 sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2 className="font-display text-lg font-extrabold text-white sm:text-xl">
                  {m.title}
                </h2>
                <p className="mt-1 text-sm text-fog">
                  {m.company} · {m.meta}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-display block text-3xl leading-none font-black text-white">
                  {m.score}&nbsp;%
                </span>
                <span className="mt-1.5 block text-[11px] font-medium tracking-wider text-fog uppercase">
                  {m.platform}
                </span>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-mist">
              <span className="font-semibold text-white">Warum es passt: </span>
              {m.reason}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass[m.status]}`}
              >
                {m.status}
              </span>
              {m.status === "Entwurf bereit" && (
                <span className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-night">
                  Entwurf prüfen &amp; freigeben
                </span>
              )}
              {m.status === "Neu" && (
                <span className="rounded-full px-4 py-1.5 text-xs font-semibold text-mist ring-1 ring-white/20">
                  Entwurf erstellen lassen
                </span>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
