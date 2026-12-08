import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import InstallButton from "@/components/InstallButton";
import DashboardPreview from "@/components/DashboardPreview";
import RotatingHeadline from "@/components/RotatingHeadline";
import MatchDemo from "@/components/MatchDemo";
import AppShowcase from "@/components/AppShowcase";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import { LogoGlyph } from "@/components/LogoMark";
import { softwareApplicationJsonLd } from "@/lib/seo";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const people = [
  {
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "Frontend developer, Munich",
    focus: "React and Next.js, remote, from January.",
  },
  {
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "UX designer, Berlin",
    focus: "Product design for fintech and SaaS.",
  },
  {
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "Backend developer, Hamburg",
    focus: "Node.js and APIs, from €800/day.",
  },
];

const faqs = [
  {
    q: "Is this spam?",
    a: "No. At most 5 applications a day, only above your score — and you approve each one.",
  },
  {
    q: "Where do the projects come from?",
    a: "From the alert emails you already get from your platforms. We never scrape.",
  },
  {
    q: "Do I have to approve every application?",
    a: "Yes. Myulo drafts — you review and send.",
  },
  {
    q: "How does my profile get onto the platforms?",
    a: "AI builds a master profile from your CV and adapts it per platform. You confirm each transfer.",
  },
  {
    q: "Who is Myulo for?",
    a: "Experienced IT and design freelancers in DACH, active on several platforms.",
  },
];

const headingClass = "font-display t-h2 max-w-2xl font-semibold text-ink";
const cardClass =
  "card-shadow card-lift h-full rounded-2xl bg-panel p-5 ring-1 ring-ink/10 hover:ring-ink/20 sm:p-7";

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
    </svg>
  );
}

/* Platform logos embedded directly in the statement's text flow — no chip background, the monochrome logos stand free in the sentence (forma.si pattern).
   Each logo carries its own height so all wordmarks share one optical height in the sentence:
   GULP's file includes the “experts united” tagline (needs more height), freelancermap reads heavier (slightly less). */
const statementPlatforms = [
  { name: "freelancermap", logo: "/logos/freelancermap.svg", h: "h-[0.6em]" },
  { name: "GULP", logo: "/logos/gulp.svg", h: "h-[1.15em]" },
  { name: "Malt", logo: "/logos/malt.svg", h: "h-[0.68em]" },
  { name: "freelance.de", logo: "/logos/freelance-de.svg", h: "h-[0.64em]" },
  { name: "Upwork", logo: "/logos/upwork.svg", h: "h-[0.66em]" },
  { name: "Fiverr", logo: "/logos/fiverr.svg", h: "h-[0.7em]" },
];

function PlatformLogo({
  name,
  logo,
  h,
}: {
  name: string;
  logo: string;
  h: string;
}) {
  return (
    <span className="mx-[0.1em] inline-flex items-center [vertical-align:-0.06em]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logo}
        alt={name}
        loading="lazy"
        className={`partner-logo-strong w-auto ${h}`}
      />
    </span>
  );
}

/* Pricing tiers — same plans and features as the /preise page, condensed for the homepage */
const pricingTiers = [
  {
    name: "Free",
    price: "€0",
    note: "free forever",
    cta: "Reserve Free",
    highlighted: false,
    features: [
      "1 platform in one view",
      "Score with a reason",
      "Daily project overview",
      "1 application per day",
    ],
  },
  {
    name: "Basic",
    price: "€29",
    note: "per month",
    cta: "Reserve Basic",
    highlighted: true,
    features: [
      "All platforms in one view",
      "Score with a reason",
      "Drafts written from the job post",
      "Master profile with sync",
      "Up to 5 applications per day",
    ],
  },
  {
    name: "Pro",
    price: "€59",
    note: "per month",
    cta: "Reserve Pro",
    highlighted: false,
    features: [
      "Everything in Basic",
      "New matches first",
      "Follow-up automation",
      "Reply-rate analytics",
      "Priority support",
    ],
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-night">
      {/* Strukturdaten: SoftwareApplication mit den echten Preisen (GEO/SEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationJsonLd),
        }}
      />
      <SiteHeader />

      {/* ---------- Hero: rotating headline and one button row only — the statement is its own section below ---------- */}
      <section className="relative overflow-hidden">
        <div className="shell relative pt-24 sm:pt-36">
          <Reveal>
            <div className="max-w-3xl">
              <RotatingHeadline />
              <div className="mt-9 flex flex-wrap items-center gap-x-2.5 gap-y-3">
                <Link
                  href="/#warteliste"
                  className="glass-cta inline-flex min-h-9 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
                >
                  Join the waitlist
                  <span aria-hidden="true">→</span>
                </Link>
                <InstallButton />
                <Link
                  href="#how-it-works"
                  className="inline-flex min-h-9 items-center rounded-full px-3 py-2 text-sm font-medium text-ink transition hover:text-ink/65"
                >
                  Learn more
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Product view: staged wide with a clear breakout, liquid-glass iPhones behind it */}
          <Reveal delay={150} className="relative mt-16 pb-12 sm:mt-20 sm:pb-16 lg:-mx-8 xl:-mx-16">
            {/* Liquid-glass iPhones as the stage behind the demo view (decorative) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden sm:block">
              <div className="glass-phone animate-float-slow absolute -top-12 left-2 h-72 w-36 -rotate-12 rounded-[2.4rem] lg:-left-6">
                <div className="absolute top-3 left-1/2 h-4 w-14 -translate-x-1/2 rounded-full bg-ink/15" />
                <div className="absolute right-4 bottom-5 left-4 flex items-center justify-end">
                  <div className="h-11 w-11 rounded-full ring-2 ring-ink/25" />
                </div>
              </div>
              <div
                className="glass-phone animate-float-slow absolute -right-2 -bottom-8 h-80 w-40 rotate-12 rounded-[2.6rem] lg:-right-6"
                style={{ animationDelay: "-3.5s" }}
              >
                <div className="absolute top-3 left-1/2 h-4 w-16 -translate-x-1/2 rounded-full bg-ink/15" />
                <div className="absolute right-4 bottom-5 left-4">
                  <div className="flex items-center justify-center rounded-full bg-ink/12 py-2">
                    <div className="h-2 w-14 rounded-full bg-ink/25" />
                  </div>
                </div>
              </div>
            </div>
            <Link
              href="/app"
              className="group relative block rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
              aria-label="See the demo: open the Myulo dashboard"
            >
              <DashboardPreview />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- Statement: its own section right under the hero, tight spacing — platform logos free in the text flow, no chip backgrounds ---------- */}
      <section className="shell pb-20 sm:pb-24">
        <Reveal>
          <div className="max-w-3xl">
            <p className="text-[clamp(1.3rem,1.05rem+1.3vw,1.8rem)] leading-[1.42] font-medium tracking-[-0.01em] text-ink">
              <LogoGlyph
                tone="current"
                className="mr-[0.14em] inline h-[0.66em] w-auto [vertical-align:-0.03em]"
              />
              Myulo reads every project on{" "}
              {statementPlatforms.map((p, i) => (
                <span key={p.name}>
                  <PlatformLogo name={p.name} logo={p.logo} h={p.h} />
                  {i === statementPlatforms.length - 2
                    ? " and "
                    : i < statementPlatforms.length - 1
                      ? " "
                      : ""}
                </span>
              ))}{" "}
              — scores each one against your profile, and brings the ones
              that fit into one view. You approve every application —
              nothing is sent without you.
            </p>
            <p className="mt-6 text-base leading-relaxed text-mist">
              Myulo is a web app for experienced IT and design freelancers
              in the DACH region. It gathers new projects from 48 platforms
              — including freelancermap, GULP, Malt, freelance.de, Upwork
              and Fiverr — into one view, scores every project against your
              profile, and drafts the application for your approval.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------- Pricing: section 3 — three quiet cards, Basic in liquid glass ---------- */}
      <section className="shell pb-20 sm:pb-24">
        <Reveal>
          <h2 className={headingClass}>Pricing</h2>
          <p className="lead mt-4 max-w-2xl text-mist">
            Reserve your plan on the waitlist — these are the launch
            prices. Cancel monthly, no setup fee.
          </p>
        </Reveal>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {pricingTiers.map((tier, i) => (
            <Reveal key={tier.name} delay={i * 100} className="h-full">
              {tier.highlighted ? (
                <div className="glass card-lift relative h-full overflow-hidden rounded-[24px] p-6 sm:p-8">
                  {/* Sheen: one soft light reflex across the top of the glass */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_70%_100%_at_30%_0%,rgba(255,255,255,0.16),transparent_70%)]"
                  />
                  <h3 className="font-display relative text-[15px] font-semibold text-ink">
                    {tier.name}
                  </h3>
                  <p className="font-display relative mt-4 text-4xl font-bold tracking-tight text-ink">
                    {tier.price}
                  </p>
                  <p className="relative mt-1.5 text-sm text-fog">{tier.note}</p>
                  <ul className="relative mt-6 flex flex-col gap-2.5 leading-relaxed text-mist">
                    {tier.features.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <CheckIcon className="mt-1 w-4 shrink-0 text-accent" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/#warteliste"
                    className="glass-btn font-display relative mt-8 inline-flex min-h-9 items-center justify-center rounded-full px-5 py-2 text-sm font-semibold"
                  >
                    {tier.cta}
                  </Link>
                </div>
              ) : (
                <div className="card-shadow card-lift h-full rounded-[24px] bg-panel p-6 ring-1 ring-ink/10 hover:ring-ink/20 sm:p-8">
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    {tier.name}
                  </h3>
                  <p className="font-display mt-4 text-4xl font-bold tracking-tight text-ink">
                    {tier.price}
                  </p>
                  <p className="mt-1.5 text-sm text-fog">{tier.note}</p>
                  <ul className="mt-6 flex flex-col gap-2.5 leading-relaxed text-mist">
                    {tier.features.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <CheckIcon className="mt-1 w-4 shrink-0 text-accent" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href="/#warteliste"
                    className="font-display mt-8 inline-flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-semibold text-night transition hover:bg-ink/85"
                  >
                    {tier.cta}
                  </Link>
                </div>
              )}
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Thesis: building is cheap — what gets scarce is overview, finding and trust ---------- */}
      <section className="shell py-12 sm:py-14">
        <Reveal>
          <h2 className={headingClass}>The bottleneck isn&apos;t building.</h2>
          <p className="lead mt-4 max-w-2xl text-mist">
            AI makes building cheap and available to everyone — what gets
            scarce is the overview: finding the right project fast, and
            knowing who to trust.
          </p>
        </Reveal>
      </section>

      {/* ---------- What the app does: collect → score → draft, shown visually ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>What our app does.</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3">
          {/* Collect */}
          <Reveal className="h-full">
            <div className={cardClass}>
              <div className="flex h-32 flex-col items-center justify-center gap-2 sm:h-40" aria-hidden="true">
                <div className="flex gap-2">
                  {statementPlatforms.slice(0, 3).map((p) => (
                    <span key={p.name} className="inline-flex items-center rounded-lg bg-ink/6 px-2.5 py-1.5 ring-1 ring-ink/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.logo} alt="" loading="lazy" className="partner-logo-strong h-3.5 w-auto" />
                    </span>
                  ))}
                </div>
                <svg viewBox="0 0 24 24" className="h-4 w-4 text-fog" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v13m0 0l-5-5m5 5l5-5" />
                </svg>
                <span className="font-display rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-night">
                  One inbox
                </span>
              </div>
              <h3 className="font-display mt-6 text-[15px] font-semibold text-ink">Collect</h3>
              <p className="mt-2 leading-relaxed text-mist">
                Every platform&apos;s projects, in one view.
              </p>
            </div>
          </Reveal>
          {/* Score */}
          <Reveal delay={100} className="h-full">
            <div className={cardClass}>
              <div className="flex h-32 items-center justify-center sm:h-40" aria-hidden="true">
                <span className="relative block h-20 w-20 sm:h-24 sm:w-24">
                  <svg viewBox="0 0 64 64" className="h-20 w-20 -rotate-90 sm:h-24 sm:w-24">
                    <circle cx="32" cy="32" r="27" fill="none" className="ring-track" strokeWidth="5" />
                    <circle
                      cx="32" cy="32" r="27" fill="none" strokeWidth="5" strokeLinecap="round"
                      strokeDasharray={169.6} strokeDashoffset={169.6 * 0.06}
                      style={{ stroke: "var(--color-accent)" }}
                    />
                  </svg>
                  <span className="font-display absolute inset-0 flex items-center justify-center text-xl font-semibold text-ink">
                    94&nbsp;%
                  </span>
                </span>
              </div>
              <h3 className="font-display mt-6 text-[15px] font-semibold text-ink">Score</h3>
              <p className="mt-2 leading-relaxed text-mist">
                A score and a reason for every project.
              </p>
            </div>
          </Reveal>
          {/* Draft */}
          <Reveal delay={200} className="h-full">
            <div className={cardClass}>
              <div className="flex h-32 items-center justify-center sm:h-40" aria-hidden="true">
                <div className="w-40 rounded-xl bg-ink/[0.04] p-4 ring-1 ring-ink/10">
                  <div className="h-1.5 w-3/4 rounded-full bg-ink/25" />
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-ink/15" />
                  <div className="mt-2.5 h-1.5 w-5/6 rounded-full bg-ink/15" />
                  <div className="mt-2.5 h-1.5 w-2/3 rounded-full bg-ink/15" />
                  <span className="font-display mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-night">
                    <CheckIcon className="w-3.5" />
                    Draft ready
                  </span>
                </div>
              </div>
              <h3 className="font-display mt-6 text-[15px] font-semibold text-ink">Draft</h3>
              <p className="mt-2 leading-relaxed text-mist">
                Drafted from the job post — ready for your approval.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Live demo: match score with Claude ---------- */}
      <Reveal>
        <MatchDemo />
      </Reveal>

      {/* ---------- Who it's for (sits flush under the demo surface) ---------- */}
      <section className="bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Be found, don&apos;t search.</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:mt-12 md:grid-cols-3">
            {people.map((person, i) => (
              <Reveal key={person.role} delay={i * 100} className="h-full">
                <article className={cardClass}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={person.img}
                    alt={person.role}
                    width={48}
                    height={48}
                    loading="lazy"
                    className="mb-6 h-12 w-12 rounded-full bg-panel-3 object-cover"
                  />
                  <h3 className="font-display text-[15px] font-semibold text-ink">
                    {person.role}
                  </h3>
                  <p className="mt-2 leading-relaxed text-mist">
                    {person.focus}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Profile creation with AI ---------- */}
      <section className="shell grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>Profile from a CV or link.</h2>
          <p className="lead mt-4 max-w-xl text-mist">
            Paste a CV or a link — the AI builds your profile.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-9 items-center rounded-full bg-ink px-5 py-2 text-sm font-semibold text-night transition hover:bg-ink/85"
          >
            See what the web app looks like
          </Link>
        </Reveal>
        <Reveal delay={120} className="h-full">
          {/* Mini UI: profile import, built as a product surface — same height as its column */}
          <div
            aria-hidden="true"
            className="card-shadow flex h-full flex-col overflow-hidden rounded-2xl bg-panel ring-1 ring-ink/10"
          >
            <div className="flex items-center justify-between bg-panel-2 px-5 py-3.5">
              <span className="text-sm font-medium text-ink">
                Profile import
              </span>
              <span className="rounded-full bg-ink/10 px-2.5 py-1 text-xs font-medium text-mist">
                Example
              </span>
            </div>
            <div className="flex flex-1 flex-col px-5 py-5">
              <div className="flex items-center justify-between gap-4 rounded-xl bg-ink/[0.04] px-4 py-3">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink/[0.06] text-[11px] font-semibold text-ink">
                    PDF
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">
                      CV.pdf
                    </span>
                  </span>
                </span>
                <CheckIcon className="w-5 shrink-0 text-mist" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["React · 6 yrs", "TypeScript · 5 yrs", "Next.js · 4 yrs", "Node.js · 5 yrs", "Remote", "Start: January"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-ink/10"
                    >
                      {chip}
                    </span>
                  ),
                )}
              </div>
              <div className="mt-auto flex items-center gap-3 pt-5">
                <span className="min-w-0 flex-1 truncate rounded-lg bg-ink/[0.04] px-3.5 py-2.5 text-sm text-ink">
                  Or paste a profile link …
                </span>
                <span className="inline-flex min-h-9 shrink-0 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night">
                  Create profile
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- One profile. Every platform. ---------- */}
      <section className="bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>One profile. Every platform.</h2>
            <p className="lead mt-4 max-w-3xl text-mist">
              One master profile — changes flow to every platform.
            </p>
            <div className="mt-10 flex flex-wrap gap-2.5">
              {platforms.map((p) => (
                <span
                  key={p}
                  className="font-display rounded-full bg-panel-2 px-4 py-2 text-sm font-medium text-ink ring-1 ring-ink/10 transition hover:ring-ink/25"
                >
                  {p}
                </span>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- How it works: 4 steps ---------- */}
      <section id="how-it-works" className="shell scroll-mt-20 py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>How it works</h2>
        </Reveal>
        <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {/* Step 1: profile */}
          <Reveal className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <div className="w-full max-w-44 rounded-xl bg-ink/[0.04] p-3.5 ring-1 ring-ink/10">
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=96&h=96&fit=crop&crop=faces" alt="" loading="lazy" className="h-8 w-8 rounded-full bg-panel-3 object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="h-1.5 w-4/5 rounded-full bg-ink/25" />
                      <div className="mt-1.5 h-1.5 w-3/5 rounded-full bg-ink/15" />
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["React", "TypeScript", "Next.js"].map((chip) => (
                      <span key={chip} className="rounded-full bg-panel-2 px-2 py-1 text-[10px] font-medium text-mist ring-1 ring-ink/10">
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <p className="font-display mt-6 text-sm font-semibold tracking-widest text-fog">01</p>
              <h3 className="font-display mt-2 text-[15px] font-semibold text-ink">Create your profile once</h3>
              <p className="mt-2 leading-relaxed text-mist">60 seconds, parsed by AI.</p>
            </div>
          </Reveal>
          {/* Step 2: connect */}
          <Reveal delay={80} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 flex-col items-center justify-center gap-2 sm:h-32" aria-hidden="true">
                <div className="flex gap-1.5">
                  {statementPlatforms.slice(0, 4).map((p) => (
                    <span key={p.name} className="inline-flex items-center rounded-lg bg-ink/6 px-2 py-1.5 ring-1 ring-ink/10">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.logo} alt="" loading="lazy" className="partner-logo-strong h-3 w-auto" />
                    </span>
                  ))}
                </div>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-fog" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v13m0 0l-5-5m5 5l5-5" />
                </svg>
                <span className="font-display rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-night">One view</span>
              </div>
              <p className="font-display mt-6 text-sm font-semibold tracking-widest text-fog">02</p>
              <h3 className="font-display mt-2 text-[15px] font-semibold text-ink">Connect your platforms</h3>
              <p className="mt-2 leading-relaxed text-mist">Your alerts flow into one view.</p>
            </div>
          </Reveal>
          {/* Step 3: scored matches */}
          <Reveal delay={160} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <span className="relative block h-16 w-16 sm:h-20 sm:w-20">
                  <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90 sm:h-20 sm:w-20">
                    <circle cx="32" cy="32" r="27" fill="none" className="ring-track" strokeWidth="5" />
                    <circle cx="32" cy="32" r="27" fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray={169.6} strokeDashoffset={169.6 * 0.11} style={{ stroke: "var(--color-accent)" }} />
                  </svg>
                  <span className="font-display absolute inset-0 flex items-center justify-center text-base font-semibold text-ink">89&nbsp;%</span>
                </span>
              </div>
              <p className="font-display mt-6 text-sm font-semibold tracking-widest text-fog">03</p>
              <h3 className="font-display mt-2 text-[15px] font-semibold text-ink">Get scored matches</h3>
              <p className="mt-2 leading-relaxed text-mist">Every project, with a reason you can read.</p>
            </div>
          </Reveal>
          {/* Step 4: approve */}
          <Reveal delay={240} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <div className="w-full max-w-44 rounded-xl bg-ink/[0.04] p-3.5 ring-1 ring-ink/10">
                  <div className="h-1.5 w-3/4 rounded-full bg-ink/25" />
                  <div className="mt-2 h-1.5 w-full rounded-full bg-ink/15" />
                  <div className="mt-2 h-1.5 w-5/6 rounded-full bg-ink/15" />
                  <span className="font-display mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11px] font-semibold text-night">
                    <CheckIcon className="w-3" />
                    Approve &amp; send
                  </span>
                </div>
              </div>
              <p className="font-display mt-6 text-sm font-semibold tracking-widest text-fog">04</p>
              <h3 className="font-display mt-2 text-[15px] font-semibold text-ink">Approve the draft</h3>
              <p className="mt-2 leading-relaxed text-mist">Nothing is sent without you.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Quality ---------- */}
      <section className="bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Trust over volume.</h2>
            <p className="lead mt-4 max-w-3xl text-mist">
              At most <strong className="font-semibold text-ink">5</strong>{" "}
              applications a day, only above your score — every draft from
              the real job post.
            </p>
          </Reveal>
        </div>
      </section>


      {/* ---------- FAQ ---------- */}
      <section>
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Questions, honestly answered</h2>
          </Reveal>
          <div className="mt-10 grid gap-x-14 gap-y-10 sm:mt-12 md:grid-cols-2">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={(i % 2) * 80}>
                <h3 className="font-display text-[15px] font-semibold text-ink">
                  {f.q}
                </h3>
                <p className="mt-2.5 leading-relaxed text-mist">{f.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Waitlist at the bottom ---------- */}
      <section id="warteliste" className="shell scroll-mt-24 py-20 sm:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className={headingClass}>Join the waitlist.</h2>
            <p className="lead mt-4 text-mist">
              Open now — we email you when the beta starts.
            </p>
            <div className="mt-9">
              <WaitlistForm variant="hero" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- App section: last content section before the closing call ---------- */}
      <AppShowcase />

      {/* ---------- Closing: one big line, one button ---------- */}
      <section className="shell py-20 text-center sm:py-28">
        <Reveal>
          <h2 className="font-display t-hero mx-auto max-w-3xl font-bold text-ink">
            Every platform.
            <br />
            One view.
          </h2>
          <div className="mt-9 flex justify-center">
            <Link
              href="/#warteliste"
              className="glass-cta inline-flex min-h-9 items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold"
            >
              Join the waitlist
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
