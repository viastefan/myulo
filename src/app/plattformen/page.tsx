import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import Reveal from "@/components/Reveal";
import WaitlistSection from "@/components/WaitlistSection";
import { PlatformFlowScene } from "@/components/CardScenes";
import { pageMeta } from "@/lib/seo";
import { getLang, type Bi, type Lang } from "@/lib/i18n";
import platformsData from "@/data/platforms.json";

export const metadata: Metadata = pageMeta({
  title: "Platforms",
  description:
    "Myulo brings 48 freelancer platforms together in one view — GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and 42 more.",
  path: "/plattformen",
});

/* The six core logos, normalised to one optical wordmark height (~14 px of
   ink) — same maths as the homepage statement. GULP without its tagline.
   They stand FREE on the page — no tile, no background (user rule,
   9 Dec 2026); dark wordmarks swap to their light variant in dark mode
   (.logo-swap in globals.css). */
const coreLogos = [
  { name: "freelancermap", src: "/logos/freelancermap.svg", lightSrc: "/logos/freelancermap-light.svg", cls: "h-[15px] w-auto" },
  { name: "GULP", src: "/logos/gulp-wordmark.svg", lightSrc: "/logos/gulp-wordmark-light.svg", cls: "h-[14px] w-auto" },
  { name: "Malt", src: "/logos/malt.svg", lightSrc: undefined, cls: "h-[15px] w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de-wordmark.png", lightSrc: "/logos/freelance-de-wordmark-light.png", cls: "h-[16px] w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", lightSrc: undefined, cls: "h-[14px] w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", lightSrc: undefined, cls: "h-[15px] w-auto" },
];

function CoreLogo({ p }: { p: (typeof coreLogos)[number] }) {
  return (
    <span className="logo-swap inline-flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={p.src}
        alt={p.name}
        loading="lazy"
        className={`partner-logo-strong ${p.cls} ${p.lightSrc ? "logo-dark-v" : ""}`}
      />
      {p.lightSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.lightSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`partner-logo-strong logo-light-v ${p.cls}`}
        />
      )}
    </span>
  );
}

/* The six first-wave platforms in detail — editorial entries, no cards.
   Logo heights normalised to one optical wordmark height (~17 px of ink). */
const platformDetails: {
  name: string;
  src: string;
  lightSrc?: string;
  logoClass: string;
  description: Bi;
  volume: Bi;
}[] = [
  {
    name: "GULP",
    src: "/logos/gulp-wordmark.svg",
    lightSrc: "/logos/gulp-wordmark-light.svg",
    logoClass: "h-[17px] w-auto",
    description: {
      en: "IT projects from large companies, brokered by Randstad Professional — often long runtimes of 6 to 12 months.",
      de: "IT-Projekte großer Unternehmen, vermittelt von Randstad Professional — oft lange Laufzeiten von 6 bis 12 Monaten.",
    },
    volume: { en: "~40 new projects per day", de: "~40 neue Projekte pro Tag" },
  },
  {
    name: "freelancermap",
    src: "/logos/freelancermap.svg",
    lightSrc: "/logos/freelancermap-light.svg",
    logoClass: "h-[18px] w-auto",
    description: {
      en: "The largest project board in the DACH region. Many postings — all the more reason for a score that filters.",
      de: "Die größte Projektbörse in der DACH-Region. Viele Ausschreibungen — umso wichtiger ein Score, der filtert.",
    },
    volume: { en: "~120 new projects per day", de: "~120 neue Projekte pro Tag" },
  },
  {
    name: "Malt",
    src: "/logos/malt.svg",
    logoClass: "h-[18px] w-auto",
    description: {
      en: "European platform with direct client contact — strong in design, development and marketing.",
      de: "Europäische Plattform mit direktem Client-Kontakt — stark in Design, Entwicklung und Marketing.",
    },
    volume: { en: "~25 new requests per day", de: "~25 neue Anfragen pro Tag" },
  },
  {
    name: "freelance.de",
    src: "/logos/freelance-de-wordmark.png",
    lightSrc: "/logos/freelance-de-wordmark-light.png",
    logoClass: "h-[20px] w-auto",
    description: {
      en: "German project board with many mid-market projects. Your profile here is fed from your master profile.",
      de: "Deutsche Projektbörse mit vielen Mittelstands-Projekten. Dein Profil wird aus deinem Master-Profil gespeist.",
    },
    volume: { en: "~60 new projects per day", de: "~60 neue Projekte pro Tag" },
  },
  {
    name: "Upwork",
    src: "/logos/upwork.svg",
    logoClass: "h-[17px] w-auto",
    description: {
      en: "The international platform. Myulo filters the worldwide stream down to DACH clients, remote projects and your skills.",
      de: "Die internationale Plattform. Myulo filtert den weltweiten Strom auf DACH-Clients, Remote-Projekte und deine Skills herunter.",
    },
    volume: { en: "International, filtered to DACH", de: "International, auf DACH gefiltert" },
  },
  {
    name: "Fiverr",
    src: "/logos/fiverr.svg",
    logoClass: "h-[18px] w-auto",
    description: {
      en: "Here, clients request specific services instead of posting projects. Myulo shows you matching briefs in the same view.",
      de: "Hier fragen Clients konkrete Leistungen an, statt Projekte auszuschreiben. Myulo zeigt dir passende Briefings in derselben Ansicht.",
    },
    volume: { en: "Briefs instead of postings", de: "Briefings statt Ausschreibungen" },
  },
];

type PlatformEntry = {
  name: string;
  group: string;
  region: string;
  focus: string;
  wave: number;
  apiStatus: string;
};

const allPlatforms = (platformsData.platforms as PlatformEntry[]) ?? [];

function groupsFor(lang: Lang): { key: string; title: string; note: string }[] {
  const de = lang === "de";
  return [
    {
      key: "dach",
      title: "DACH",
      note: de
        ? "Projektplattformen, Agenturen und Jobbörsen in Deutschland, Österreich und der Schweiz."
        : "Project platforms, agencies and job boards in Germany, Austria and Switzerland.",
    },
    {
      key: "international",
      title: "International",
      note: de
        ? "Marktplätze und Jobbörsen weltweit, gefiltert auf dein Profil und deine Regions-Einstellungen."
        : "Marketplaces and job boards worldwide, filtered to your profile and region settings.",
    },
    {
      key: "nische",
      title: de ? "Nischen-Plattformen" : "Niche platforms",
      note: de
        ? "Spezialisierte Plattformen für Design, Text und definierte Leistungen."
        : "Specialised platforms for design, text and defined services.",
    },
  ];
}

function statusOf(p: PlatformEntry, lang: Lang): string {
  const de = lang === "de";
  if (p.wave <= 2)
    return p.apiStatus === "yes"
      ? de
        ? "Verbunden · API"
        : "Connected · API"
      : de
        ? "Verbunden · Alerts"
        : "Connected · Alerts";
  return de ? "Geplant" : "Planned";
}

export default async function PlattformenPage() {
  const lang = await getLang();
  const de = lang === "de";
  const groups = groupsFor(lang);
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-20 sm:pt-32 sm:pb-24">
        {/* Minimal header, one step larger — the logos stand right below it */}
        <Reveal>
          <h1 className="font-display t-hero max-w-4xl text-ink">
            {de
              ? "48 Plattformen. Eine Ansicht — jedes Projekt gegen dein Profil bewertet."
              : "48 platforms. One view — every project scored against your profile."}
          </h1>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-5">
            {coreLogos.map((p) => (
              <CoreLogo key={p.name} p={p} />
            ))}
          </div>
        </Reveal>

        {/* How it works — one wide, connected scene across the full
            container width: logos flow into one inbox, the score ring
            counts up large, the draft writes itself. The animation IS
            the explanation; reduced motion shows the end state. */}
        <Reveal delay={140}>
          <div
            className="mt-12"
            role="img"
            aria-label="How Myulo works: projects are collected from every platform, scored against your profile, and applied inside your guardrails."
          >
            <PlatformFlowScene />
          </div>
        </Reveal>

        {/* One large container in the homepage demo's surface language —
            inside it, everything is editorial: prose, hairlines, quiet lists. */}
        <Reveal>
          <div className="mt-14 px-1 py-2 sm:px-2">
            <h2 className="font-display t-h2 text-ink">
              {de
                ? "Zuerst verbunden — 19 Plattformen speisen deine Ansicht ab Launch, der Rest folgt in Wellen."
                : "Connected first — 19 platforms feed your view from launch, the rest follow in waves."}
            </h2>

            {/* Editoriale Zeilen statt Karten: Die Logos stehen frei
                auf der Seite, Haarlinien trennen die Einträge —
                kein Container um die Logos (Nutzer-Regel 9. Dez. 2026). */}
            <div className="mt-8 flex flex-col">
              {platformDetails.map((p) => (
                <article
                  key={p.name}
                  className="border-t border-ink/10 py-6 first:border-t-0 first:pt-0 sm:py-7"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                    <span className="logo-swap inline-flex max-w-[55%] items-center">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.src}
                        alt={p.name}
                        loading="lazy"
                        className={`${p.logoClass} partner-logo-strong max-w-full object-contain object-left ${p.lightSrc ? "logo-dark-v" : ""}`}
                      />
                      {p.lightSrc && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={p.lightSrc}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className={`${p.logoClass} partner-logo-strong logo-light-v max-w-full object-contain object-left`}
                        />
                      )}
                    </span>
                    <span className="text-sm whitespace-nowrap text-fog">
                      {p.volume[lang]}
                    </span>
                  </div>
                  <p className="mt-4 max-w-3xl leading-relaxed text-mist">
                    {p.description[lang]}
                  </p>
                </article>
              ))}
            </div>

            <h2 className="font-display t-h2 mt-16 text-ink">
              {de
                ? "Alle 48 Plattformen — „Verbunden“ speist deine Ansicht ab Launch, „Geplant“ folgt in der dritten Welle."
                : "All 48 platforms — “Connected” feeds your view from launch, “Planned” follows in the third wave."}
            </h2>

            <div className="mt-10 flex flex-col gap-12">
              {groups.map((g) => {
                const entries = allPlatforms.filter((p) => p.group === g.key);
                if (entries.length === 0) return null;
                return (
                  <div key={g.key}>
                    <h3 className="font-display text-[15px] font-medium text-ink">
                      {g.title}
                      <span className="ml-2 text-sm text-fog">
                        {entries.length} {de ? "Plattformen" : "platforms"} — {g.note}
                      </span>
                    </h3>
                    <ul className="mt-4 flex flex-col gap-2">
                      {entries.map((p) => (
                        <li
                          key={p.name}
                          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                        >
                          <span className="font-display text-sm font-medium text-ink">
                            {p.name}
                          </span>
                          <span className="flex items-center gap-3 text-sm text-fog">
                            <span>
                              {p.region} · {de && p.focus === "All" ? "Alle" : p.focus}
                            </span>
                            {p.wave <= 2 ? (
                              <span className="chip-petrol px-2.5 py-1 text-xs">
                                {statusOf(p, lang)}
                              </span>
                            ) : (
                              <span className="rounded-full bg-ink/[0.05] px-2.5 py-1 text-xs font-medium text-fog">
                                {statusOf(p, lang)}
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <h2 className="font-display t-h2 mt-16 text-ink">
              {de
                ? "Wie die Verbindung funktioniert — ohne Tricks und ohne deine Plattform-Passwörter."
                : "How the connection works — without tricks, and without your platform passwords."}
            </h2>
            <p className="mt-5 max-w-3xl leading-relaxed text-mist">
              {de
                ? "Du verbindest jede Plattform einmal, in deiner eigenen eingeloggten Sitzung. Der Agent sammelt neue Projekte live, bewertet sie gegen dein Profil und bewirbt sich innerhalb deiner Leitplanken."
                : "You connect each platform once, in your own signed-in session. The agent then collects new projects live, scores them against your profile, and applies inside your guardrails."}
            </p>
            <ol className="mt-6 flex max-w-3xl flex-col gap-3 leading-relaxed text-mist">
              <li className="flex gap-3">
                <span className="font-display font-medium text-berry">1.</span>
                <span>{de ? "Einmal verbinden, in deiner eigenen Sitzung — kein Passwort verlässt je deinen Browser." : "Connect once, in your own session — no password ever leaves your browser."}</span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-medium text-berry">2.</span>
                <span>{de ? "Der Agent sammelt neue Projekte live und liest sie als strukturierte Projekte — nichts anderes." : "The agent collects new projects live and reads them as structured projects — nothing else."}</span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-medium text-berry">3.</span>
                <span>{de ? "Jedes Projekt erscheint mit Score und Begründung; über deiner Schwelle bewirbt sich der Agent. Offizielle APIs kommen dazu, wo Plattformen sie anbieten." : "Every project appears with a score and a reason; above your threshold, the agent applies. Official APIs plug in where platforms offer them."}</span>
              </li>
            </ol>
            <p className="mt-6 max-w-3xl leading-relaxed text-mist">
              {de
                ? "Du schaltest den Agenten selbst ein — pausieren oder widerrufen jederzeit. Kein Scraping, keine gespeicherten Plattform-Passwörter, keine Umwege."
                : "You switch the agent on yourself — pause or revoke it any time. No scraping, no stored platform passwords, no workarounds."}
            </p>
          </div>
        </Reveal>

        {/* Wartelisten-Abschluss direkt auf dieser Seite (UX-Fix
            9. Dez. 2026, zweite Runde): Die Seite endete bisher im
            Fließtext; der Header-CTA sprang zur Startseite zurück. */}
        <WaitlistSection />
      </section>

      <SiteEnd />
    </main>
  );
}
