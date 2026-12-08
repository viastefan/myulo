import { demoPlatforms } from "@/lib/data";

export default function PlattformenPage() {
  return (
    <>
      <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
        Deine Plattformen
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Verbinde deine Plattformen einmal – Myulo hält dein Profil überall
        synchron und liest neue Projekte aus deinen Alerts. Kein Scraping,
        keine Passwort-Weitergabe: Die Verbindung läuft über deine eigenen
        Projekt-Alerts.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {demoPlatforms.map((p) => (
          <article
            key={p.name}
            className="flex flex-col rounded-2xl bg-panel p-6 ring-1 ring-white/8"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-extrabold text-white">
                {p.name}
              </h2>
              <span className="rounded-full bg-white/8 px-3 py-1 text-xs font-semibold text-mist">
                Nicht verbunden
              </span>
            </div>
            <p className="mt-2 text-sm text-fog">{p.projectsPerDay}</p>
            <button
              type="button"
              className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-night transition hover:bg-white/85"
            >
              {p.status}
            </button>
            <p className="mt-3 text-xs leading-relaxed text-fog">
              Du richtest bei {p.name} einen Projekt-Alert ein und leitest ihn
              an deine persönliche Myulo-Adresse weiter. Den Rest macht Myulo.
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
