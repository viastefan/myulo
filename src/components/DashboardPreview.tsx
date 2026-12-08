const RING_C = 169.6; // circumference of the score ring (r = 27)

/* Real photos (Unsplash, free licence) as round profile pictures – no initial placeholders. */
const avatar = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=128&h=128&fit=crop&crop=faces`;

const matches = [
  {
    title: "Senior React Developer",
    company: "Finaro AG",
    contact: "Sarah Klein",
    meta: "FinTech · Remote · Starts January · 6 months",
    rate: "€780 / day",
    platform: "freelancermap",
    score: 94,
    status: "Draft ready",
    img: avatar("photo-1494790108377-be9c29b29330"),
  },
  {
    title: "Next.js Frontend for E-Commerce Platform",
    company: "Nordhandel GmbH",
    contact: "Marco Weiss",
    meta: "Retail · Remote · 6 months",
    rate: "€720 / day",
    platform: "GULP",
    score: 89,
    status: "Sent",
    img: avatar("photo-1507003211169-0a1dd7228f2d"),
  },
  {
    title: "TypeScript Fullstack — Platform Team",
    company: "Cloudfair GmbH",
    contact: "Julia Sommer",
    meta: "SaaS · Hybrid Munich · Starts now",
    rate: "€800 / day",
    platform: "Malt",
    score: 86,
    status: "Reply received",
    img: avatar("photo-1438761681033-6461ffad8d80"),
  },
];

/* Platform connector logos (monochrome, same files as the statement) — shown under each score ring,
   heights normalised per logo so they share one optical height (GULP's file includes its tagline) */
const platformLogos: Record<string, { src: string; h: string }> = {
  freelancermap: { src: "/logos/freelancermap.svg", h: "h-[13px]" },
  GULP: { src: "/logos/gulp.svg", h: "h-[25px]" },
  Malt: { src: "/logos/malt.svg", h: "h-[15px]" },
};

function ScoreRing({ score, platform }: { score: number; platform: string }) {
  const target = RING_C * (1 - score / 100);
  return (
    <span className="flex shrink-0 flex-col items-center gap-1.5">
      <span className="relative block h-14 w-14 sm:h-16 sm:w-16">
        <svg viewBox="0 0 64 64" className="h-14 w-14 -rotate-90 sm:h-16 sm:w-16">
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            className="ring-track"
            strokeWidth="5"
          />
          <circle
            cx="32"
            cy="32"
            r="27"
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={RING_C}
            className="score-ring-fg"
            style={
              {
                "--ring-target": target,
                stroke: "var(--color-accent)",
              } as React.CSSProperties
            }
          />
        </svg>
        <span className="font-display absolute inset-0 flex items-center justify-center text-sm font-semibold text-ink sm:text-base">
          {score}&nbsp;%
        </span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={platformLogos[platform].src}
        alt={platform}
        loading="lazy"
        className={`partner-logo-strong w-auto ${platformLogos[platform].h}`}
      />
    </span>
  );
}

/**
 * Editorial container (replaces the classic dashboard card): a calm,
 * magazine-style front page of today's matches — big quiet type, numbered
 * editorial entries, no window chrome, no sidebar. Less text, clearer
 * staging: masthead, the scored matches, the “application ready” note
 * and the demo marking. Works in both themes via the token system.
 */
export default function DashboardPreview() {
  return (
    <div className="preview-card overflow-hidden rounded-[20px] bg-panel text-left ring-1 ring-ink/10">
      <div className="px-6 pt-8 pb-7 sm:px-11 sm:pt-11 sm:pb-9">
        {/* Masthead: big, quiet editorial title — meta and demo marking on the right */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h3 className="font-display t-h2 font-semibold text-ink">
            Your matches today
          </h3>
          <p className="flex items-center gap-3 pb-0.5 text-sm text-ink">
            <span>3 of 128 projects match your profile</span>
            <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase ring-1 ring-ink/20">
              Demo view
            </span>
          </p>
        </div>

        {/* The matches, set like an editorial index — numbered, unhurried, full titles */}
        <div className="mt-2 flex flex-col">
          {matches.map((m, i) => (
            <article
              key={m.title}
              className="match-row flex items-start gap-4 py-6 sm:gap-6"
              style={{ "--i": i } as React.CSSProperties}
            >
              <span
                className="font-display hidden w-8 shrink-0 pt-1 text-sm font-bold tracking-widest text-fog sm:block"
                aria-hidden="true"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.img}
                alt=""
                width={44}
                height={44}
                loading="lazy"
                className="mt-0.5 h-10 w-10 shrink-0 rounded-full bg-panel-3 object-cover sm:h-11 sm:w-11"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-display text-lg leading-snug font-semibold text-ink sm:text-xl">
                  {m.title}
                </h4>
                <p className="mt-1 text-sm text-ink">
                  {m.company} · {m.contact}
                </p>
                <p className="mt-0.5 text-sm text-fog">
                  {m.meta} · {m.rate}
                </p>
                <p className="mt-2 text-[11px] font-semibold tracking-wider text-accent uppercase">
                  {m.status}
                </p>
              </div>
              <ScoreRing score={m.score} platform={m.platform} />
            </article>
          ))}
        </div>

        {/* Editorial callout: the application is already drafted */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-ink/[0.03] px-5 py-4 sm:px-6">
          <p className="min-w-0 text-[15px] leading-relaxed text-ink">
            <span className="font-display font-semibold">
              Application ready.
            </span>
          </p>
          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night">
            Review &amp; approve
          </span>
        </div>
      </div>
    </div>
  );
}
