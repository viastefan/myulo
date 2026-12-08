const RING_C = 169.6; // Umfang des Score-Rings (r = 27)

const matches = [
  {
    title: "Senior React Developer (m/w/d)",
    meta: "FinTech · Remote · Start Januar",
    platform: "freelancermap",
    score: 94,
    status: "Entwurf bereit",
    statusClass: "bg-white text-night",
  },
  {
    title: "Next.js Frontend für E-Commerce",
    meta: "Handel · Remote · 6 Monate",
    platform: "GULP",
    score: 89,
    status: "Gesendet",
    statusClass: "bg-white/12 text-white",
  },
  {
    title: "TypeScript Fullstack – Plattform-Team",
    meta: "SaaS · Hybrid München · Start sofort",
    platform: "Malt",
    score: 86,
    status: "Antwort erhalten",
    statusClass: "bg-white/20 text-white",
  },
];

const navItems = [
  { label: "Matches", active: true, badge: "3" },
  { label: "Bewerbungen", active: false, badge: null },
  { label: "Profil", active: false, badge: null },
  { label: "Plattformen", active: false, badge: null },
];

const syncPlatforms = ["GULP", "freelancermap", "Malt"];

function ScoreRing({ score, platform }: { score: number; platform: string }) {
  const target = RING_C * (1 - score / 100);
  return (
    <span className="flex shrink-0 flex-col items-center gap-1.5">
      <span className="relative block h-16 w-16">
        <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            stroke="#f4f4f5"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            className="score-ring-fg"
            style={{ "--ring-target": target } as React.CSSProperties}
          />
        </svg>
        <span className="font-display absolute inset-0 flex items-center justify-center text-[15px] font-semibold text-white">
          {score}&nbsp;%
        </span>
      </span>
      <span className="text-[11px] font-medium tracking-wide text-white/35 uppercase">
        {platform}
      </span>
    </span>
  );
}

export default function DashboardPreview() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-2xl bg-panel text-left shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
    >
      {/* Fensterleiste */}
      <div className="flex items-center gap-3 border-b border-white/8 bg-panel-2 px-5 py-3">
        <span className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
        </span>
        <span className="rounded-md bg-white/5 px-3 py-1 text-xs font-medium text-white/50 ring-1 ring-white/8">
          myulo.de/app
        </span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-52 shrink-0 flex-col border-r border-white/8 bg-night/60 px-4 py-6 sm:flex">
          <span className="font-display px-2 text-lg font-semibold tracking-tight text-white">
            Myulo
          </span>
          <nav className="mt-8 flex flex-col gap-1">
            {navItems.map((item) => (
              <span
                key={item.label}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                  item.active ? "bg-white/10 text-white" : "text-white/45"
                }`}
              >
                {item.label}
                {item.badge && (
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-night">
                    {item.badge}
                  </span>
                )}
              </span>
            ))}
          </nav>
          <div className="mt-auto border-t border-white/8 pt-4">
            <p className="px-2 text-[11px] font-medium tracking-wider text-white/35 uppercase">
              Synchronisiert
            </p>
            <ul className="mt-2 flex flex-col gap-1.5 px-2 text-sm text-white/70">
              {syncPlatforms.map((p) => (
                <li key={p} className="flex items-center justify-between">
                  {p}
                  <span className="font-semibold text-emerald-400">✓</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Hauptbereich */}
        <div className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-xl font-medium text-white sm:text-2xl">
              Deine Matches heute
            </h3>
            <span className="hidden text-sm text-white/40 md:block">
              3 von 128 Projekten passen zu dir
            </span>
          </div>

          <div className="mt-5 flex flex-col divide-y divide-white/7">
            {matches.map((m, i) => (
              <div
                key={m.title}
                className="match-row flex items-center gap-4 py-4 first:pt-1 last:pb-1 sm:gap-6"
                style={{ "--i": i } as React.CSSProperties}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display truncate text-base font-medium text-white sm:text-lg">
                    {m.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-white/45">
                    {m.meta}
                  </p>
                </div>
                <span
                  className={`hidden shrink-0 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap md:inline-block ${m.statusClass}`}
                >
                  {m.status}
                </span>
                <ScoreRing score={m.score} platform={m.platform} />
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/8 sm:px-5">
            <p className="text-sm text-white/60">
              <span className="font-medium text-white">Bewerbung bereit:</span>{" "}
              Senior React Developer – Entwurf aus der Ausschreibung erstellt.
            </p>
            <span className="ml-4 hidden shrink-0 rounded-full bg-white px-4 py-2 text-sm font-medium text-night sm:inline-block">
              Prüfen &amp; freigeben
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
