import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import { PlatformFlowScene } from "@/components/CardScenes";
import { pageMeta } from "@/lib/seo";
import platformsData from "@/data/platforms.json";

export const metadata: Metadata = pageMeta({
  title: "Platforms",
  description:
    "Myulo brings 48 freelancer platforms together in one view — GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and 42 more.",
  path: "/plattformen",
});

/* The six core logos, normalised to one optical wordmark height (~14 px of
   ink) — same maths as the homepage statement. GULP without its tagline. */
const coreLogos = [
  { name: "freelancermap", src: "/logos/freelancermap.svg", cls: "h-[15px] w-auto" },
  { name: "GULP", src: "/logos/gulp-wordmark.svg", cls: "h-[14px] w-auto" },
  { name: "Malt", src: "/logos/malt.svg", cls: "h-[15px] w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de-wordmark.svg", cls: "h-[16px] w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", cls: "h-[14px] w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", cls: "h-[15px] w-auto" },
];

/* The six first-wave platforms in detail — editorial entries, no cards.
   Logo heights normalised to one optical wordmark height (~17 px of ink). */
const platformDetails = [
  {
    name: "GULP",
    src: "/logos/gulp-wordmark.svg",
    logoClass: "h-[17px] w-auto",
    description:
      "IT projects from large companies, brokered by Randstad Professional. Often long runtimes of 6 to 12 months and many starts at the beginning of a quarter.",
    volume: "~40 new projects per day",
  },
  {
    name: "freelancermap",
    src: "/logos/freelancermap.svg",
    logoClass: "h-[18px] w-auto",
    description:
      "The largest project board in the DACH region. A large number of postings — all the more reason for a score that filters out the few that fit.",
    volume: "~120 new projects per day",
  },
  {
    name: "Malt",
    src: "/logos/malt.svg",
    logoClass: "h-[18px] w-auto",
    description:
      "European platform with direct client contact. Strong in design, development and marketing — work often arrives as a direct request.",
    volume: "~25 new requests per day",
  },
  {
    name: "freelance.de",
    src: "/logos/freelance-de-wordmark.svg",
    logoClass: "h-[20px] w-auto",
    description:
      "German project board with many mid-market projects. Your profile here is fed from your master profile — including every change.",
    volume: "~60 new projects per day",
  },
  {
    name: "Upwork",
    src: "/logos/upwork.svg",
    logoClass: "h-[17px] w-auto",
    description:
      "The international platform. Myulo filters the worldwide stream down to DACH clients, remote projects and your skills.",
    volume: "International, filtered to DACH",
  },
  {
    name: "Fiverr",
    src: "/logos/fiverr.svg",
    logoClass: "h-[18px] w-auto",
    description:
      "Here, clients request specific services instead of posting projects. Myulo shows you matching briefs in the same view.",
    volume: "Briefs instead of postings",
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

const groups: { key: string; title: string; note: string }[] = [
  {
    key: "dach",
    title: "DACH",
    note: "Project platforms, agencies and job boards in Germany, Austria and Switzerland.",
  },
  {
    key: "international",
    title: "International",
    note: "Marketplaces and job boards worldwide, filtered to your profile and region settings.",
  },
  {
    key: "nische",
    title: "Niche platforms",
    note: "Specialised platforms for design, text and defined services.",
  },
];

function statusOf(p: PlatformEntry): string {
  if (p.wave <= 2) return p.apiStatus === "yes" ? "Connected · API" : "Connected · Alerts";
  return "Planned";
}

export default function PlattformenPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20 sm:pt-20 sm:pb-24">
        {/* Minimal header, one step larger — the logos stand right below it */}
        <Reveal>
          <h1 className="font-display t-hero max-w-4xl text-ink">
            48 platforms. One view — every project scored against your
            profile.
          </h1>
        </Reveal>

        <Reveal delay={80}>
          <div className="mt-10 flex flex-wrap items-center gap-x-9 gap-y-5">
            {coreLogos.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.name}
                src={p.src}
                alt={p.name}
                loading="lazy"
                className={`partner-logo-strong ${p.cls}`}
              />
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
          <div className="mt-14 rounded-[20px] bg-panel px-5 py-10 ring-1 ring-ink/10 sm:px-10 sm:py-12">
            <h2 className="font-display t-h2 text-ink">
              Connected first — 19 platforms feed your view from launch,
              the rest follow in waves.
            </h2>

            <div className="mt-8">
              {platformDetails.map((p) => (
                <article
                  key={p.name}
                  className="border-t border-ink/10 py-7 first:border-t-0 first:pt-0 last:pb-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.src}
                      alt={p.name}
                      loading="lazy"
                      className={`${p.logoClass} partner-logo-strong max-w-[55%] object-contain object-left`}
                    />
                    <span className="text-sm whitespace-nowrap text-fog">
                      {p.volume}
                    </span>
                  </div>
                  <p className="mt-4 max-w-3xl leading-relaxed text-mist">
                    {p.description}
                  </p>
                </article>
              ))}
            </div>

            <h2 className="font-display t-h2 mt-16 text-ink">
              All 48 platforms — “Connected” feeds your view from launch,
              “Planned” follows in the third wave.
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
                        {entries.length} platforms — {g.note}
                      </span>
                    </h3>
                    <ul className="mt-4 divide-y divide-ink/6 border-y border-ink/6">
                      {entries.map((p) => (
                        <li
                          key={p.name}
                          className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                        >
                          <span className="font-display text-sm font-medium text-ink">
                            {p.name}
                          </span>
                          <span className="text-sm text-fog">
                            {p.region} · {p.focus}
                            <span className="ml-3 text-mist">
                              {statusOf(p)}
                            </span>
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <h2 className="font-display t-h2 mt-16 text-ink">
              How the connection works — without tricks, and without your
              platform passwords.
            </h2>
            <p className="mt-5 max-w-3xl leading-relaxed text-mist">
              You connect each platform once, in your own signed-in
              session. The agent then collects new projects live, scores
              them against your profile, and applies inside your
              guardrails — minimum score and daily limit, set by you.
              Your project alerts and official interfaces feed in as
              additional channels.
            </p>
            <ol className="mt-6 flex max-w-3xl flex-col gap-3 leading-relaxed text-mist">
              <li className="flex gap-3">
                <span className="font-display font-medium text-ink">1.</span>
                <span>You connect the platform once, in your own session — no password ever leaves your browser.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-medium text-ink">2.</span>
                <span>The agent collects new projects live and reads them as structured projects — nothing else is evaluated.</span>
              </li>
              <li className="flex gap-3">
                <span className="font-display font-medium text-ink">3.</span>
                <span>Every project appears in your view with a score and a reason; above your threshold, the agent applies directly. Where a platform offers an official API, the connection runs through it as well.</span>
              </li>
            </ol>
            <p className="mt-6 max-w-3xl leading-relaxed text-mist">
              You switch the agent on yourself, and you can pause or
              revoke it at any time. Myulo does not scrape platform
              websites, does not store platform passwords, and does not
              work around platform rules.
            </p>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
