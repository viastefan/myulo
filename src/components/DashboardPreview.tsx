const matches = [
  {
    title: "Senior React Developer (m/w/d)",
    meta: "FinTech · Remote · Start Januar",
    platform: "freelancermap",
    score: "94 %",
    status: "Entwurf bereit",
    statusClass: "bg-mint/25 text-petrol-dark",
  },
  {
    title: "Next.js Frontend für E-Commerce",
    meta: "Handel · Remote · 6 Monate",
    platform: "GULP",
    score: "89 %",
    status: "Gesendet",
    statusClass: "bg-petrol/10 text-petrol",
  },
  {
    title: "TypeScript Fullstack – Plattform-Team",
    meta: "SaaS · Hybrid München · Start sofort",
    platform: "Malt",
    score: "86 %",
    status: "Antwort erhalten",
    statusClass: "bg-mint text-petrol-dark",
  },
];

const navItems = [
  { label: "Matches", active: true, badge: "3" },
  { label: "Bewerbungen", active: false, badge: null },
  { label: "Profil", active: false, badge: null },
  { label: "Plattformen", active: false, badge: null },
];

const syncPlatforms = ["GULP", "freelancermap", "Malt"];

export default function DashboardPreview() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-3xl bg-white text-left shadow-[0_32px_80px_-24px_rgba(8,50,50,0.35)] ring-1 ring-petrol/10"
    >
      {/* Fensterleiste */}
      <div className="flex items-center gap-3 border-b border-petrol/10 bg-cream px-5 py-3">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-petrol/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-petrol/20" />
          <span className="h-2.5 w-2.5 rounded-full bg-petrol/20" />
        </span>
        <span className="rounded-md bg-white px-3 py-1 text-xs font-medium text-ink/50 ring-1 ring-petrol/10">
          myulo.app
        </span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-52 shrink-0 flex-col bg-petrol px-4 py-6 text-white sm:flex">
          <span className="font-display px-2 text-lg font-black tracking-tight">
            Myulo
          </span>
          <nav className="mt-8 flex flex-col gap-1">
            {navItems.map((item) => (
              <span
                key={item.label}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                  item.active
                    ? "bg-white/10 text-white"
                    : "text-white/55"
                }`}
              >
                {item.label}
                {item.badge && (
                  <span className="rounded-full bg-mint px-2 py-0.5 text-xs font-bold text-petrol-dark">
                    {item.badge}
                  </span>
                )}
              </span>
            ))}
          </nav>
          <div className="mt-auto border-t border-white/10 pt-4">
            <p className="px-2 text-[11px] font-semibold tracking-wider text-white/40 uppercase">
              Synchronisiert
            </p>
            <ul className="mt-2 flex flex-col gap-1.5 px-2 text-sm text-white/75">
              {syncPlatforms.map((p) => (
                <li key={p} className="flex items-center justify-between">
                  {p}
                  <span className="font-bold text-mint">✓</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Hauptbereich */}
        <div className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-xl font-extrabold text-ink sm:text-2xl">
              Deine Matches heute
            </h3>
            <span className="hidden text-sm text-ink/45 md:block">
              3 von 128 Projekten passen zu dir
            </span>
          </div>

          <div className="mt-5 flex flex-col divide-y divide-petrol/8">
            {matches.map((m) => (
              <div
                key={m.title}
                className="flex items-center gap-4 py-4 first:pt-1 last:pb-1 sm:gap-6"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-bold text-ink sm:text-lg">
                    {m.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-ink/50">
                    {m.meta}
                  </p>
                </div>
                <span
                  className={`hidden shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap md:inline-block ${m.statusClass}`}
                >
                  {m.status}
                </span>
                <span className="shrink-0 text-right">
                  <span className="font-display block text-xl leading-none font-black text-petrol sm:text-2xl">
                    {m.score}
                  </span>
                  <span className="mt-1 block text-[11px] font-medium tracking-wide text-ink/40 uppercase">
                    {m.platform}
                  </span>
                </span>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-beige px-4 py-3 sm:px-5">
            <p className="text-sm text-ink/60">
              <span className="font-semibold text-petrol">
                Bewerbung bereit:
              </span>{" "}
              Senior React Developer – Entwurf aus der Ausschreibung erstellt.
            </p>
            <span className="ml-4 hidden shrink-0 rounded-full bg-petrol px-4 py-2 text-sm font-semibold text-white sm:inline-block">
              Prüfen &amp; freigeben
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
