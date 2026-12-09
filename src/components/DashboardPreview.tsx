import { getLang, type Bi } from "@/lib/i18n";
import { ScoreRing as SharedScoreRing } from "@/components/ScoreRing";

/* Real photos (Unsplash, free licence) as round profile pictures – no initial placeholders. */
const avatar = (id: string) =>
  `https://images.unsplash.com/${id}?q=80&w=128&h=128&fit=crop&crop=faces`;

const matches: {
  title: string;
  facts: Bi;
  platform: string;
  score: number;
  status: Bi;
  img: string;
}[] = [
  {
    title: "Senior React Developer",
    facts: { en: "Finaro AG · Remote · 6 months · €780 / day", de: "Finaro AG · Remote · 6 Monate · 780 € / Tag" },
    platform: "freelancermap",
    score: 94,
    status: { en: "Draft ready", de: "Entwurf bereit" },
    img: avatar("photo-1494790108377-be9c29b29330"),
  },
  {
    title: "Next.js Frontend for E-Commerce Platform",
    facts: { en: "Nordhandel GmbH · Remote · 6 months · €720 / day", de: "Nordhandel GmbH · Remote · 6 Monate · 720 € / Tag" },
    platform: "GULP",
    score: 89,
    status: { en: "Sent", de: "Gesendet" },
    img: avatar("photo-1507003211169-0a1dd7228f2d"),
  },
  {
    title: "TypeScript Fullstack — Platform Team",
    facts: { en: "Cloudfair GmbH · Hybrid Munich · €800 / day", de: "Cloudfair GmbH · Hybrid München · 800 € / Tag" },
    platform: "Malt",
    score: 86,
    status: { en: "Reply received", de: "Antwort erhalten" },
    img: avatar("photo-1438761681033-6461ffad8d80"),
  },
];

/* Platform connector logos (real brand colours, same files as the statement) — shown under each score ring
   in one fixed column. All wordmarks are normalised to the same optical ink height (~11–12 px):
   freelancermap is a very wide wordmark (149:20), so it is width-capped; GULP is used WITHOUT its
   tagline (gulp-wordmark.svg) — with the tagline it stood far taller than the others. */
const platformLogos: Record<string, { src: string; lightSrc?: string; cls: string }> = {
  freelancermap: { src: "/logos/freelancermap.svg", lightSrc: "/logos/freelancermap-light.svg", cls: "h-auto w-[84px] max-w-full" },
  GULP: { src: "/logos/gulp-wordmark.svg", lightSrc: "/logos/gulp-wordmark-light.svg", cls: "h-[12px] w-auto max-w-full" },
  Malt: { src: "/logos/malt.svg", cls: "h-[12px] w-auto max-w-full" },
};

function ScoreRing({ score, platform }: { score: number; platform: string }) {
  const logo = platformLogos[platform];
  return (
    <span className="flex w-[5.5rem] shrink-0 flex-col items-center gap-2 sm:w-24">
      <SharedScoreRing score={score} size={56} />
      {/* Logo frei stehend — dunkle Wortmarken tauschen im Darkmode
          gegen ihre helle Fassung (.logo-swap), nie ein Container. */}
      <span className="logo-swap inline-flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logo.src}
          alt={platform}
          loading="lazy"
          className={`partner-logo-strong object-contain ${logo.cls} ${logo.lightSrc ? "logo-dark-v" : ""}`}
        />
        {logo.lightSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo.lightSrc}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className={`partner-logo-strong logo-light-v object-contain ${logo.cls}`}
          />
        )}
      </span>
    </span>
  );
}

/**
 * Editorial container (replaces the classic dashboard card): a calm,
 * magazine-style front page of today's matches — big quiet type, numbered
 * editorial entries, no window chrome, no sidebar. Less text, clearer
 * staging: masthead, the scored matches and the “application ready” note.
 * Works in both themes via the token system.
 */
export default async function DashboardPreview() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <div className="preview-card overflow-hidden rounded-[20px] bg-panel text-left ring-1 ring-ink/10">
      <div className="px-5 pt-8 pb-7 sm:px-10 sm:pt-11 sm:pb-9">
        {/* Masthead: big, quiet editorial title — the count as plain meta text */}
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
          <h3 className="font-display t-h2 text-ink">
            {de ? "Deine Matches heute" : "Your matches today"}
          </h3>
          <p className="flex items-center gap-2 pb-0.5 text-sm text-fog">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-berry opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-berry" />
            </span>
            {de
              ? "3 von 128 Projekten passen zu deinem Profil"
              : "3 of 128 projects match your profile"}
          </p>
        </div>
        {/* Eine erklärende Zeile, damit sofort klar ist, was die Ansicht
            zeigt (Nutzer-Korrektur 9. Dez. 2026): live gelesen, gegen das
            Profil bewertet, Bewerbung wird gleich mit entworfen. */}
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-mist">
          {de
            ? "Live aus deinen Plattform-Sitzungen gelesen und gegen dein Profil bewertet — die Bewerbung entwirft der Agent gleich mit."
            : "Read live from your platform sessions and scored against your profile — the agent drafts the application right along with it."}
        </p>

        {/* The matches, set like an editorial index — numbered, unhurried, full titles */}
        <div className="mt-2 flex flex-col">
          {matches.map((m, i) => (
            <article
              key={m.title}
              className="match-row flex items-start gap-4 py-7 sm:gap-6"
              style={{ "--i": i } as React.CSSProperties}
            >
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
                <h4 className="font-display text-lg leading-snug font-medium text-ink sm:text-xl">
                  {m.title}
                </h4>
                <p className="mt-1 text-sm text-fog">{m.facts[lang]}</p>
                <p className="mt-2 text-[11px] font-medium tracking-wider text-berry uppercase">
                  {m.status[lang]}
                </p>
              </div>
              <ScoreRing score={m.score} platform={m.platform} />
            </article>
          ))}
        </div>

        {/* Editorial callout: the application is already drafted */}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-1 pt-6">
          <p className="min-w-0 text-[15px] leading-relaxed text-ink">
            <span className="font-display font-medium">
              {de ? "Bewerbung bereit." : "Application ready."}
            </span>
          </p>
          <span className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night">
            {de ? "Agent bewirbt sich für dich" : "Agent applies for you"}
          </span>
        </div>
      </div>
    </div>
  );
}
