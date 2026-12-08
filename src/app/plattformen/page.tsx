import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Platforms",
  description:
    "Myulo brings 48 freelancer platforms together in one view — GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and 42 more.",
  path: "/plattformen",
});

const platformDetails = [
  {
    name: "GULP",
    src: "/logos/gulp.svg",
    logoClass: "h-10 w-auto",
    description:
      "IT projects from large companies, brokered by Randstad Professional. Often long runtimes of 6 to 12 months and many starts at the beginning of a quarter.",
    volume: "~40 new projects per day",
  },
  {
    name: "freelancermap",
    src: "/logos/freelancermap.svg",
    logoClass: "h-6 w-auto",
    description:
      "The largest project board in the DACH region. A huge number of postings — all the more reason for a score that filters out the few that fit.",
    volume: "~120 new projects per day",
  },
  {
    name: "Malt",
    src: "/logos/malt.svg",
    logoClass: "h-7 w-auto",
    description:
      "European platform with direct client contact. Strong in design, development and marketing — work often arrives as a direct request.",
    volume: "~25 new requests per day",
  },
  {
    name: "freelance.de",
    src: "/logos/freelance-de.svg",
    logoClass: "h-8 w-auto",
    description:
      "German project board with many mid-market projects. Your profile here is fed from your master profile — including every change.",
    volume: "~60 new projects per day",
  },
  {
    name: "Upwork",
    src: "/logos/upwork.svg",
    logoClass: "h-7 w-auto",
    description:
      "The international platform. Myulo filters the worldwide stream down to DACH clients, remote projects and your skills.",
    volume: "international, filtered to DACH",
  },
  {
    name: "Fiverr",
    src: "/logos/fiverr.svg",
    logoClass: "h-[24px] w-auto",
    description:
      "Here, clients request specific services instead of posting projects. Myulo shows you matching briefs in the same view.",
    volume: "Briefs instead of postings",
  },
];

export default function PlattformenPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl font-bold text-ink">
          Six platforms. One view.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          Instead of searching six inboxes: Myulo will collect the
          projects of these platforms in one view and score them against
          your profile. The waitlist is currently open.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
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
                  className={`${p.logoClass} partner-logo-strong`}
                />
                <span className="flex shrink-0 items-center gap-2 text-xs font-medium whitespace-nowrap text-mist">
                  <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                  Connected via project alerts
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

        <div className="mt-14 rounded-2xl bg-panel p-7 ring-1 ring-ink/10 sm:p-8">
          <h2 className="font-display t-h2 font-semibold text-ink">
            How the connection works
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-mist">
            Honestly and without tricks: to start, you set up your normal
            project alert on each platform and forward the alert emails to
            your personal Myulo address. Myulo reads the projects from
            them — no scraping, no sharing passwords, no working around
            platform rules. When platforms open official APIs, we switch
            the connection over to them.
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
