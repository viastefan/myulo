import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";
import platformsData from "@/data/platforms.json";

export const metadata: Metadata = pageMeta({
  title: "Platforms",
  description:
    "Myulo brings 48 freelancer platforms together in one view — GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and 42 more.",
  path: "/plattformen",
});

/* The six first-wave platforms in detail. Logo heights are normalised to one
   optical wordmark height (GULP's file includes its tagline, so its box is taller). */
const platformDetails = [
  {
    name: "GULP",
    src: "/logos/gulp.svg",
    logoClass: "h-[30px] w-auto",
    description:
      "IT projects from large companies, brokered by Randstad Professional. Often long runtimes of 6 to 12 months and many starts at the beginning of a quarter.",
    volume: "~40 new projects per day",
  },
  {
    name: "freelancermap",
    src: "/logos/freelancermap.svg",
    logoClass: "h-4 w-auto",
    description:
      "The largest project board in the DACH region. A large number of postings — all the more reason for a score that filters out the few that fit.",
    volume: "~120 new projects per day",
  },
  {
    name: "Malt",
    src: "/logos/malt.svg",
    logoClass: "h-4 w-auto",
    description:
      "European platform with direct client contact. Strong in design, development and marketing — work often arrives as a direct request.",
    volume: "~25 new requests per day",
  },
  {
    name: "freelance.de",
    src: "/logos/freelance-de.svg",
    logoClass: "h-[15px] w-auto",
    description:
      "German project board with many mid-market projects. Your profile here is fed from your master profile — including every change.",
    volume: "~60 new projects per day",
  },
  {
    name: "Upwork",
    src: "/logos/upwork.svg",
    logoClass: "h-4 w-auto",
    description:
      "The international platform. Myulo filters the worldwide stream down to DACH clients, remote projects and your skills.",
    volume: "International, filtered to DACH",
  },
  {
    name: "Fiverr",
    src: "/logos/fiverr.svg",
    logoClass: "h-4 w-auto",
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

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl text-ink">
          48 platforms. One view.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          Myulo collects the projects of 48 platforms in one view and
          scores each one against your profile. 19 platforms are connected
          first — via the project alerts you already receive, or via
          official interfaces. The remaining platforms follow in waves.
          The waitlist is currently open.
        </p>

        <h2 className="font-display t-h2 mt-16 text-ink">
          Connected first
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {platformDetails.map((p) => (
            <article
              key={p.name}
              className="flex flex-col rounded-2xl bg-panel p-6 ring-1 ring-ink/10 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={p.name}
                  className={`${p.logoClass} partner-logo-strong max-w-[55%] object-contain object-left`}
                />
                <span className="flex shrink-0 items-center gap-2 text-xs font-medium whitespace-nowrap text-mist">
                  <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                  First wave
                </span>
              </div>
              <p className="mt-5 flex-1 leading-relaxed text-mist">
                {p.description}
              </p>
              <p className="mt-5 border-t border-ink/8 pt-4 text-sm text-fog">
                {p.volume}
              </p>
            </article>
          ))}
        </div>

        <h2 className="font-display t-h2 mt-16 text-ink">
          All 48 platforms
        </h2>
        <p className="mt-3 max-w-3xl leading-relaxed text-mist">
          The complete directory. “Connected” means the platform is part of
          the first two waves and feeds your view from launch; “Planned”
          platforms follow in the third wave.
        </p>
        <div className="mt-8 flex flex-col gap-10">
          {groups.map((g) => {
            const entries = allPlatforms.filter((p) => p.group === g.key);
            if (entries.length === 0) return null;
            return (
              <div key={g.key}>
                <h3 className="font-display text-[15px] font-medium text-ink">
                  {g.title}
                  <span className="ml-2 text-sm font-normal text-fog">
                    {entries.length} platforms
                  </span>
                </h3>
                <p className="mt-1.5 text-sm text-fog">{g.note}</p>
                <div className="mt-4 overflow-hidden rounded-2xl bg-panel ring-1 ring-ink/10">
                  <ul className="divide-y divide-ink/6">
                    {entries.map((p) => (
                      <li
                        key={p.name}
                        className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-5 py-3.5 sm:px-6"
                      >
                        <span className="font-display text-sm font-medium text-ink">
                          {p.name}
                        </span>
                        <span className="text-sm text-fog">
                          {p.region} · {p.focus}
                          <span className="ml-3 text-mist">{statusOf(p)}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 rounded-2xl bg-panel p-7 ring-1 ring-ink/10 sm:p-8">
          <h2 className="font-display t-h2 text-ink">
            How the connection works
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-mist">
            Without tricks and without your platform passwords. You set up
            your normal project alert on each platform and forward the
            alert emails to your personal Myulo address. Myulo reads the
            projects from those emails, scores them against your profile,
            and prepares the application drafts — you approve every one
            before anything is sent.
          </p>
          <ol className="mt-6 flex max-w-3xl flex-col gap-3 leading-relaxed text-mist">
            <li className="flex gap-3">
              <span className="font-display font-medium text-ink">1.</span>
              <span>You activate the project alert on the platform, as you would anyway.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-display font-medium text-ink">2.</span>
              <span>The alert emails reach Myulo and are read as structured projects — nothing else is evaluated.</span>
            </li>
            <li className="flex gap-3">
              <span className="font-display font-medium text-ink">3.</span>
              <span>Every project appears in your view with a score and a reason. Where a platform offers an official API, the connection runs through it instead.</span>
            </li>
          </ol>
          <p className="mt-6 max-w-3xl leading-relaxed text-mist">
            Your consent covers exactly this evaluation, and you can revoke
            it at any time. Myulo does not scrape platform websites, does
            not store platform passwords, and does not work around platform
            rules.
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
