const RING_C = 169.6; // Umfang des Score-Rings (r = 27)

/* Echte Fotos (Unsplash, freie Lizenz) als runde Profilbilder – keine Initialen-Platzhalter. */
const avatar = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=128&h=128&fit=crop&crop=faces`;

const matches = [
  {
    title: "Senior React Developer (m/w/d)",
    company: "Finaro AG",
    contact: "Sarah Klein",
    meta: "FinTech · Remote · Start Januar",
    rate: "780 € / Tag",
    platform: "freelancermap",
    score: 94,
    status: "Entwurf bereit",
    statusClass: "bg-ink text-night",
    img: avatar("photo-1494790108377-be9c29b29330"),
  },
  {
    title: "Next.js Frontend für E-Commerce",
    company: "Nordhandel GmbH",
    contact: "Marco Weiss",
    meta: "Handel · Remote · 6 Monate",
    rate: "720 € / Tag",
    platform: "GULP",
    score: 89,
    status: "Gesendet",
    statusClass: "bg-ink/12 text-ink",
    img: avatar("photo-1507003211169-0a1dd7228f2d"),
  },
  {
    title: "TypeScript Fullstack – Plattform-Team",
    company: "Cloudfair GmbH",
    contact: "Julia Sommer",
    meta: "SaaS · Hybrid München · Start sofort",
    rate: "800 € / Tag",
    platform: "Malt",
    score: 86,
    status: "Antwort erhalten",
    statusClass: "bg-ink/20 text-ink",
    img: avatar("photo-1438761681033-6461ffad8d80"),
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
            className="ring-track"
            strokeWidth="4"
          />
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            className="score-ring-fg"
            style={
              {
                "--ring-target": target,
                stroke: "var(--color-ink)",
              } as React.CSSProperties
            }
          />
        </svg>
        <span className="font-display absolute inset-0 flex items-center justify-center text-[15px] font-semibold text-ink">
          {score}&nbsp;%
        </span>
      </span>
      <span className="text-[11px] font-medium tracking-wide text-ink uppercase">
        {platform}
      </span>
    </span>
  );
}

export default function DashboardPreview() {
  return (
    <div className="overflow-hidden rounded-2xl bg-panel text-left shadow-[0_40px_90px_-30px_rgba(0,0,0,0.85)] ring-1 ring-ink/10 transition duration-300 group-hover:ring-ink/25">
      {/* Fensterleiste */}
      <div className="flex items-center gap-3 border-b border-ink/8 bg-panel-2 px-5 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
          <span className="h-2.5 w-2.5 rounded-full bg-ink/15" />
        </span>
        <span className="rounded-md bg-ink/5 px-3 py-1 text-xs font-medium text-ink ring-1 ring-ink/8">
          myulo.de/app
        </span>
        <span className="ml-auto rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide text-ink uppercase ring-1 ring-ink/20">
          Demo-Ansicht
        </span>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className="hidden w-52 shrink-0 flex-col border-r border-ink/8 bg-night/60 px-4 py-6 sm:flex">
          <span className="font-display px-2 text-lg font-semibold tracking-tight text-ink">
            Myulo
          </span>
          <nav className="mt-8 flex flex-col gap-1">
            {navItems.map((item) => (
              <span
                key={item.label}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium ${
                  item.active ? "bg-ink/10 text-ink" : "text-ink"
                }`}
              >
                {item.label}
                {item.badge && (
                  <span className="rounded-full bg-ink text-night px-2 py-0.5 text-xs font-semibold">
                    {item.badge}
                  </span>
                )}
              </span>
            ))}
          </nav>
          <div className="mt-auto">
            <div className="flex items-center gap-2.5 px-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={avatar("photo-1472099645785-5658abf4ff4e")}
                alt=""
                width={36}
                height={36}
                loading="lazy"
                className="h-9 w-9 shrink-0 rounded-full bg-panel-3 object-cover ring-1 ring-ink/15"
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">
                  Jonas Berger
                </span>
                <span className="block truncate text-xs text-ink">
                  Senior Frontend-Entwickler
                </span>
              </span>
            </div>
            <div className="mt-4 border-t border-ink/8 pt-4">
              <p className="px-2 text-[11px] font-medium tracking-wider text-ink uppercase">
                Synchronisiert
              </p>
              <ul className="mt-2 flex flex-col gap-1.5 px-2 text-sm text-ink">
                {syncPlatforms.map((p) => (
                  <li key={p} className="flex items-center justify-between">
                    {p}
                    <span className="font-semibold text-ink">✓</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </aside>

        {/* Hauptbereich */}
        <div className="min-w-0 flex-1 px-5 py-6 sm:px-8 sm:py-7">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-lg font-semibold text-ink sm:text-xl">
              Deine Matches heute
            </h3>
            <span className="hidden text-sm text-ink md:block">
              3 von 128 Projekten passen zu dir
            </span>
          </div>

          <div className="mt-5 flex flex-col divide-y divide-ink/7">
            {matches.map((m, i) => (
              <div
                key={m.title}
                className="match-row flex items-center gap-4 py-4 first:pt-1 last:pb-1 sm:gap-5"
                style={{ "--i": i } as React.CSSProperties}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.img}
                  alt=""
                  width={44}
                  height={44}
                  loading="lazy"
                  className="h-10 w-10 shrink-0 rounded-full bg-panel-3 object-cover ring-1 ring-ink/15 sm:h-11 sm:w-11"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-display truncate text-base font-semibold text-ink sm:text-lg">
                    {m.title}
                  </p>
                  <p className="mt-0.5 truncate text-sm text-ink">
                    {m.company} · {m.contact}
                  </p>
                  <p className="truncate text-sm text-ink">
                    {m.meta} · {m.rate}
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

          <div className="mt-5 flex items-center justify-between rounded-2xl bg-ink/5 px-4 py-3 ring-1 ring-ink/8 sm:px-5">
            <p className="text-sm text-ink">
              <span className="font-medium text-ink">Bewerbung bereit:</span>{" "}
              Senior React Developer – Entwurf aus der Ausschreibung erstellt.
            </p>
            <span className="ml-4 hidden shrink-0 rounded-full bg-ink text-night px-4 py-2 text-sm font-medium sm:inline-block">
              Prüfen &amp; freigeben
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
