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
                stroke: "var(--color-ink)",
              } as React.CSSProperties
            }
          />
        </svg>
        <span className="font-display absolute inset-0 flex items-center justify-center text-base font-semibold text-ink">
          {score}&nbsp;%
        </span>
      </span>
      <span className="text-[11px] font-medium tracking-wide text-ink uppercase">
        {platform}
      </span>
    </span>
  );
}

/**
 * Editorial container (replaces the classic dashboard card): a calm,
 * magazine-style front page of today's matches — big quiet type, numbered
 * editorial entries, real photography, no window chrome, no sidebar.
 * Same content as before: matches, avatars, scores, the “application ready”
 * note and the demo marking. Works in both themes via the token system.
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

        {/* Byline: whose selection this is, and where it comes from */}
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatar("photo-1472099645785-5658abf4ff4e")}
            alt=""
            width={36}
            height={36}
            loading="lazy"
            className="h-9 w-9 shrink-0 rounded-full bg-panel-3 object-cover"
          />
          <p className="text-sm text-ink">
            <span className="font-semibold">Jonas Berger</span>
            <span className="text-fog"> — Senior Frontend Developer</span>
          </p>
          <p className="text-sm text-fog sm:ml-auto">
            Synced: GULP · freelancermap · Malt
          </p>
        </div>

        {/* Editorial photo break: two real images, one quiet line */}
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1499951360447-b19be8fe80f5?q=80&w=900&auto=format&fit=crop"
            alt=""
            loading="lazy"
            className="h-28 w-full rounded-xl bg-panel-3 object-cover sm:h-40"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=900&auto=format&fit=crop"
            alt=""
            loading="lazy"
            className="h-28 w-full rounded-xl bg-panel-3 object-cover sm:h-40"
          />
        </div>

        {/* The matches, set like an editorial index — numbered, unhurried, full titles */}
        <div className="mt-4 flex flex-col">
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
                className="mt-0.5 h-11 w-11 shrink-0 rounded-full bg-panel-3 object-cover"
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
                <p className="mt-2 text-[11px] font-semibold tracking-wider text-ink uppercase">
                  {m.status}
                </p>
              </div>
              <ScoreRing score={m.score} platform={m.platform} />
            </article>
          ))}
        </div>

        {/* Editorial callout: the application is already drafted */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-ink/5 px-5 py-4 sm:px-6">
          <p className="min-w-0 text-[15px] leading-relaxed text-ink">
            <span className="font-display font-semibold">
              Application ready.
            </span>{" "}
            Senior React Developer — the draft is written from the job post.
          </p>
          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night">
            Review &amp; approve
          </span>
        </div>
      </div>
    </div>
  );
}
