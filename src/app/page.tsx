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
import FaqAccordion from "@/components/FaqAccordion";
import { faqsFor } from "@/lib/faqs";
import { softwareApplicationJsonLd } from "@/lib/seo";
import { getLang, type Lang } from "@/lib/i18n";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { demoMatches } from "@/lib/data";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const people = [
  {
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop&crop=faces",
    role: { en: "Frontend developer, Munich", de: "Frontend-Entwicklerin, München" },
    focus: {
      en: "React and Next.js, remote, from January.",
      de: "React und Next.js, remote, ab Januar.",
    },
  },
  {
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop&crop=faces",
    role: { en: "UX designer, Berlin", de: "UX-Designer, Berlin" },
    focus: {
      en: "Product design for fintech and SaaS.",
      de: "Produktdesign für FinTech und SaaS.",
    },
  },
  {
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=128&h=128&fit=crop&crop=faces",
    role: { en: "Backend developer, Hamburg", de: "Backend-Entwickler, Hamburg" },
    focus: {
      en: "Node.js and APIs, from €800/day.",
      de: "Node.js und APIs, ab 800 €/Tag.",
    },
  },
];

const headingClass = "font-display t-h2 max-w-3xl text-ink";
const cardClass =
  "card-shadow card-lift h-full rounded-[20px] bg-panel p-5 ring-1 ring-ink/10 hover:ring-ink/20 sm:p-7";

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

/* Platform logos embedded directly in the statement's text flow — no chip background, the logos stand free in the sentence in their real brand colours (forma.si pattern).
   ALL logos are normalised to the SAME optical wordmark height (~0.6 em of ink):
   each height below divides the target ink height by the ink fraction of its file.
   GULP is used WITHOUT its “experts united” tagline (gulp-wordmark.svg, letters only) —
   with the tagline it stood roughly twice as tall as every other wordmark. */
const statementPlatforms = [
  { name: "freelancermap", logo: "/logos/freelancermap.svg", h: "h-[0.63em]" },
  { name: "GULP", logo: "/logos/gulp-wordmark.svg", h: "h-[0.57em]" },
  { name: "Malt", logo: "/logos/malt.svg", h: "h-[0.64em]" },
  { name: "freelance.de", logo: "/logos/freelance-de-wordmark.png", h: "h-[0.7em]" },
  { name: "Upwork", logo: "/logos/upwork.svg", h: "h-[0.6em]" },
  { name: "Fiverr", logo: "/logos/fiverr.svg", h: "h-[0.64em]" },
];

function PlatformLogo({
  name,
  logo,
  h,
  index = 0,
}: {
  name: string;
  logo: string;
  h: string;
  index?: number;
}) {
  return (
    <span
      className="stmt-logo mx-[0.1em] inline-flex items-center [vertical-align:-0.06em]"
      style={{ "--i": index } as React.CSSProperties}
    >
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
function pricingTiersFor(lang: Lang) {
  const de = lang === "de";
  return [
    {
      name: "Free",
      price: "€0",
      note: de ? "für immer kostenlos" : "free forever",
      cta: de ? "Free sichern" : "Reserve Free",
      highlighted: false,
      features: de
        ? [
            "1 Plattform in einer Ansicht",
            "Score mit Begründung",
            "Tägliche Projekt-Übersicht",
            "1 Bewerbung pro Tag",
          ]
        : [
            "1 platform in one view",
            "Score with a reason",
            "Daily project overview",
            "1 application per day",
          ],
    },
    {
      name: "Basic",
      guarantee: de
        ? "Mindestens 3 Matches über deiner Schwelle jeden Monat — sonst ist der Monat frei."
        : "At least 3 matches above your threshold every month — or that month is free.",
      price: "€29",
      note: de ? "pro Monat" : "per month",
      cta: de ? "Basic sichern" : "Reserve Basic",
      highlighted: true,
      features: de
        ? [
            "Alle Plattformen in einer Ansicht",
            "Score mit Begründung",
            "Entwürfe aus der Ausschreibung geschrieben",
            "Master-Profil mit Sync",
            "Bis zu 5 Bewerbungen pro Tag",
          ]
        : [
            "All platforms in one view",
            "Score with a reason",
            "Drafts written from the job post",
            "Master profile with sync",
            "Up to 5 applications per day",
          ],
    },
    {
      name: "Pro",
      guarantee: de
        ? "Mindestens 5 Matches über deiner Schwelle jeden Monat — die Bewerbungen des Agenten zählen mit — sonst ist der Monat frei."
        : "At least 5 matches above your threshold every month — and the agent's applications count towards it — or that month is free.",
      price: "€59",
      note: de ? "pro Monat" : "per month",
      cta: de ? "Pro sichern" : "Reserve Pro",
      highlighted: false,
      features: de
        ? [
            "Alles aus Basic",
            "Neue Matches zuerst",
            "Follow-up-Automatisierung",
            "Antwortquoten-Analytik",
            "Prioritäts-Support",
          ]
        : [
            "Everything in Basic",
            "New matches first",
            "Follow-up automation",
            "Reply-rate analytics",
            "Priority support",
          ],
    },
  ];
}


/* ---------- “What our app does”: real app views, free-standing ----------
   No card behind the views — each mockup is the app surface itself
   (panel background, its own radius, soft shadow) standing free on the
   page background. Content mirrors the real app: matches with scores,
   the score detail with its reason, and a written application draft. */

const viewSurface =
  "card-shadow overflow-hidden rounded-[20px] bg-panel ring-1 ring-ink/10";

const collectRows = [
  { logo: "/logos/freelancermap.svg", name: "freelancermap", h: "h-[13px]", title: "Senior React Developer", facts: "FinTech · Remote · €780 / day", score: 94 },
  { logo: "/logos/gulp-wordmark.svg", name: "GULP", h: "h-[12px]", title: "Next.js Frontend for E-Commerce Platform", facts: "Retail group · Remote · €720 / day", score: 89 },
  { logo: "/logos/malt.svg", name: "Malt", h: "h-[13px]", title: "TypeScript Fullstack — Platform Team", facts: "SaaS · Hybrid Munich · €800 / day", score: 86 },
  { logo: "/logos/freelance-de-wordmark.png", name: "freelance.de", h: "h-[14px]", title: "Frontend Developer for Design System", facts: "Insurance · Remote · €750 / day", score: 82 },
];

function CollectView() {
  return (
    <div className={viewSurface} aria-hidden="true">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 pt-6 sm:px-7">
        <p className="font-display text-lg font-medium text-ink">One view</p>
        <p className="text-sm text-fog">128 projects today · 4 match you</p>
      </div>
      <div className="px-6 pb-3 sm:px-7">
        {collectRows.map((r) => (
          <div
            key={r.title}
            className="flex items-center gap-4 py-4 sm:gap-5"
          >
            <span className="hidden w-28 shrink-0 items-center sm:flex">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.logo} alt="" loading="lazy" className={`partner-logo-strong w-auto ${r.h}`} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[15px] font-medium text-ink">
                {r.title}
              </span>
              <span className="mt-0.5 block truncate text-sm text-fog">
                {r.facts}
              </span>
            </span>
            <span className="font-display shrink-0 text-lg font-medium text-ink">
              {r.score}&nbsp;%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ScoreView() {
  const example = demoMatches[0];
  return (
    <div className={viewSurface} aria-hidden="true">
      <div className="px-6 py-6 sm:px-7 sm:py-7">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreRing score={example.score} size={96} />
          <div className="min-w-48 flex-1">
            <p className="font-display text-lg font-medium text-ink">
              Senior React Developer
            </p>
            <p className="mt-1 text-sm text-fog">
              freelancermap · FinTech, Frankfurt · Remote
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-mist">
              The stack matches your profile 100% (React, TypeScript,
              Next.js), remote, the start fits your availability.
            </p>
          </div>
        </div>
        {example.breakdown && (
          <div className="mt-6">
            <ScoreBars breakdown={example.breakdown} shown />
          </div>
        )}
        <div className="mt-6 grid gap-6 pt-1 sm:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-ink">Strengths</p>
            <ul className="mt-2.5 flex flex-col gap-2 text-sm leading-relaxed text-mist">
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 w-4 shrink-0 text-accent" />
                <span>React and TypeScript at the level the post asks for</span>
              </li>
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 w-4 shrink-0 text-accent" />
                <span>Fully remote — your stored preference</span>
              </li>
              <li className="flex gap-2.5">
                <CheckIcon className="mt-0.5 w-4 shrink-0 text-accent" />
                <span>Day rate inside your range</span>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-medium text-ink">Gaps</p>
            <ul className="mt-2.5 flex flex-col gap-2 text-sm leading-relaxed text-mist">
              <li className="flex gap-2.5">
                <span aria-hidden="true" className="mt-0.5 shrink-0 text-fog">–</span>
                <span>GraphQL is mentioned; your profile lists REST only</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function DraftView() {
  return (
    <div className={viewSurface} aria-hidden="true">
      <div className="px-6 py-6 sm:px-7 sm:py-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-lg font-medium text-ink">
            Application draft
          </p>
          <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-night">
            Draft ready
          </span>
        </div>
        <p className="mt-1.5 text-sm text-fog">
          For “Senior React Developer” · freelancermap
        </p>
        <div className="mt-5 text-[15px] leading-relaxed text-mist">
          <p>Dear Sir or Madam,</p>
          <p className="mt-3">
            for your “Senior React Developer” project I bring exactly the
            experience your job post asks for: for seven years I have been
            building web applications with React and TypeScript, since
            2023 as a freelance developer for clients in the DACH region.
          </p>
          <p className="mt-3">
            Most recently I helped build a Next.js platform for a FinTech —
            including server-side rendering, integrating several payment
            and KYC providers and a component-based design system.
          </p>
          <p className="mt-3">
            I work fully remote, I am available from January and open to a
            runtime of six months with an option to extend.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 pt-1">
          <span className="inline-flex min-h-9 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night">
            Sent by your agent
          </span>
          <span className="inline-flex min-h-9 items-center rounded-full bg-ink/6 px-4 py-2 text-sm font-medium text-mist">
            Adjust draft
          </span>
        </div>
      </div>
    </div>
  );
}

export default async function Home() {
  const lang = await getLang();
  const de = lang === "de";
  const pricingTiers = pricingTiersFor(lang);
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
        <div className="shell relative pt-20 sm:pt-36">
          <Reveal>
            <div className="max-w-4xl">
              <RotatingHeadline />
              <div className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-3">
                <Link
                  href="/#warteliste"
                  className="glass-cta inline-flex min-h-9 items-center gap-2 rounded-full px-5 py-2 text-sm font-medium"
                >
                  {de ? "Auf die Warteliste" : "Join the waitlist"}
                  <span aria-hidden="true">→</span>
                </Link>
                <InstallButton />
                <Link
                  href="#how-it-works"
                  className="inline-flex min-h-9 items-center rounded-full px-3 py-2 text-sm font-medium text-ink transition hover:text-ink/65"
                >
                  {de ? "Mehr erfahren" : "Learn more"}
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Product view: Cursor-Muster — die echte App-Ansicht steht ruhig
              und exakt in der Container-Breite unter dem Hero-Text, als eine
              sauber gerahmte Fläche (Ring + weicher Schatten der Karte selbst).
              Keine Deko-Elemente dahinter, kein Breakout, keine Verzerrung. */}
          <Reveal delay={150} className="relative mt-14 sm:mt-16">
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

      {/* ---------- Statement: its own section right under the hero — platform logos free in the text flow, no chip backgrounds, generous space above and below ---------- */}
      <section className="shell pt-20 pb-28 sm:pt-28 sm:pb-36">
        <Reveal>
          <div className="max-w-4xl">
            <p className="font-display t-h2 t-statement text-ink">
              <LogoGlyph
                tone="petrol"
                className="mr-[0.14em] inline h-[0.66em] w-auto [vertical-align:-0.09em]"
              />
              {de
                ? "Myulo liest jedes Projekt auf "
                : "Myulo reads every project on "}
              {statementPlatforms.map((p, i) => (
                <span key={p.name}>
                  <PlatformLogo name={p.name} logo={p.logo} h={p.h} index={i} />
                  {i === statementPlatforms.length - 2
                    ? de
                      ? " und "
                      : " and "
                    : i < statementPlatforms.length - 1
                      ? " "
                      : ""}
                </span>
              ))}{" "}
              {de
                ? "— bewertet jedes gegen dein Profil und bringt die passenden in eine Ansicht. Der Agent bewirbt sich für dich — innerhalb der Leitplanken, die du setzt."
                : "— scores each one against your profile, and brings the ones that fit into one view. The agent applies for you — inside the guardrails you set."}
            </p>
            <p className="font-display t-h2 t-statement mt-10 text-ink">
              {de
                ? "Eine Web-App für erfahrene IT- und Design-Freelancer in der DACH-Region — 48 Plattformen, eine bewertete Ansicht."
                : "A web app for experienced IT and design freelancers in the DACH region — 48 platforms, one scored view."}
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------- Pricing: section 3 — three quiet cards, Basic in liquid glass ---------- */}
      <section className="shell pb-20 sm:pb-24">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Preise. Startpreise — monatlich kündbar, keine Einrichtungsgebühr."
              : "Pricing. Launch prices — cancel monthly, no setup fee."}
          </h2>
        </Reveal>
        {/* Editorial index instead of plan cards: name and price as a
            headline sentence, features as hairline rows (news-index
            pattern), Basic marked typographically as recommended. */}
        <Reveal>
          <div className="mt-10 ">
            {pricingTiers.map((tier) => (
              <article
                key={tier.name}
                className="py-9 sm:py-10"
              >
                <h3 className="font-display t-h2 max-w-3xl text-ink">
                  {tier.name} — {tier.price} {tier.note}.
                  {tier.highlighted && (
                    <span className="text-accent">
                      {" "}
                      {de ? "Empfohlen." : "Recommended."}
                    </span>
                  )}
                </h3>
                <ul className="mt-6 max-w-2xl gap-1.5">
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-center gap-3 py-3 text-mist"
                    >
                      <CheckIcon className="w-4 shrink-0 text-accent" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {"guarantee" in tier && tier.guarantee && (
                  <p className="mt-6 flex max-w-2xl items-start gap-2.5 leading-relaxed text-mist">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 h-[18px] w-[18px] shrink-0 text-accent" aria-hidden="true">
                      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                    <span>
                      <span className="font-medium text-ink">
                        {de ? "Garantiert." : "Guaranteed."}
                      </span>{" "}
                      {tier.guarantee}
                    </span>
                  </p>
                )}
                <Link
                  href="/#warteliste"
                  className={
                    tier.highlighted
                      ? "glass-btn font-display mt-7 inline-flex min-h-9 items-center justify-center rounded-full px-5 py-2 text-sm font-medium"
                      : "font-display mt-7 inline-flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                  }
                >
                  {tier.cta}
                </Link>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- Thesis: building is cheap — what gets scarce is overview, finding and trust ---------- */}
      <section className="shell py-12 sm:py-14">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Der Engpass ist nicht das Bauen. KI macht Bauen billig — knapp wird der Überblick: das richtige Projekt schnell finden und wissen, wem man vertrauen kann."
              : "The bottleneck isn't building. AI makes building cheap — what gets scarce is the overview: finding the right project fast, and knowing who to trust."}
          </h2>
        </Reveal>
      </section>

      {/* ---------- What the app does: real app views, free-standing ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>
            {de ? "Was unsere App macht." : "What our app does."}
          </h2>
        </Reveal>
        <div className="mt-14 flex flex-col gap-20 sm:mt-16 sm:gap-24">
          <Reveal>
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-14">
              <h3 className="font-display t-h2 text-ink">
                {de
                  ? "Sammeln. Die Projekte aller Plattformen, in einer Ansicht."
                  : "Collect. Every platform's projects, in one view."}
              </h3>
              <CollectView />
            </div>
          </Reveal>
          <Reveal>
            <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,21rem)] lg:gap-14">
              <div className="order-2 lg:order-1">
                <ScoreView />
              </div>
              <h3 className="font-display t-h2 order-1 text-ink lg:order-2">
                {de
                  ? "Score. Ein Score und eine Begründung für jedes Projekt."
                  : "Score. A score and a reason for every project."}
              </h3>
            </div>
          </Reveal>
          <Reveal>
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-14">
              <h3 className="font-display t-h2 text-ink">
                {de
                  ? "Entwurf. Aus der Ausschreibung geschrieben — gesendet innerhalb deiner Leitplanken."
                  : "Draft. Drafted from the job post — sent inside your guardrails."}
              </h3>
              <DraftView />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Live demo: match score with Claude ---------- */}
      <Reveal>
        <MatchDemo />
      </Reveal>

      {/* ---------- Score & Flow: die Kernbotschaft — aus Zufall wird ein konstanter Flow ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Mit KI kann heute fast jeder fast alles. Entscheidend ist, wer angefragt wird — Myulo macht aus Zufall einen konstanten Flow und verteilt Anfragen fair unter Gleichen."
              : "With AI, almost anyone can do almost anything. What decides is who gets asked — Myulo turns chance into a constant flow and shares requests fairly among equals."}
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-12 flex flex-wrap items-center gap-8 rounded-[24px] bg-panel p-6 sm:p-8">
            <ScoreRing score={demoMatches[0].score} size={120} />
            <div className="min-w-56 flex-1">
              {demoMatches[0].breakdown && (
                <ScoreBars breakdown={demoMatches[0].breakdown} shown showWeights />
              )}
            </div>
          </div>
        </Reveal>
        <Reveal delay={200}>
          <Link
            href="/docs/score"
            className="mt-8 inline-flex min-h-9 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
          >
            {de ? "So entsteht dein Score" : "How your score is built"}
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </section>

      {/* ---------- Who it's for (sits flush under the demo surface) ---------- */}
      <section>
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>
            {de ? "Gefunden werden, statt zu suchen." : "Be found, don't search."}
          </h2>
          </Reveal>
          {/* Editorial index instead of cards: quiet rows on the base
              surface, hairline separators, photo left, role and focus as
              sentences in the same large type (text rule). */}
          <div className="mt-10  sm:mt-12">
            {people.map((person) => (
              <article
                key={person.role.en}
                className="flex items-center gap-5 py-7 sm:gap-8 sm:py-9"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={person.img}
                  alt={person.role[lang]}
                  width={64}
                  height={64}
                  loading="lazy"
                  className="h-14 w-14 shrink-0 rounded-full bg-panel-3 object-cover sm:h-16 sm:w-16"
                />
                <div className="min-w-0">
                  <h3 className="font-display t-h2 text-ink">
                    {person.role[lang]}
                  </h3>
                  <p className="font-display t-h2 text-fog">
                    {person.focus[lang]}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Profile creation with AI ---------- */}
      <section className="shell grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Profil aus Lebenslauf oder Link — die KI baut es für dich."
              : "Profile from a CV or link — the AI builds it for you."}
          </h2>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-9 items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
          >
            {de ? "So sieht die Web-App aus" : "See what the web app looks like"}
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
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink/[0.06] text-[11px] font-medium text-ink">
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
      <section>
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>
              {de
                ? "Ein Profil. Jede Plattform. Änderungen fließen auf jede Plattform."
                : "One profile. Every platform. Changes flow to every platform."}
            </h2>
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
          <h2 className={headingClass}>
            {de ? "So funktioniert es" : "How it works"}
          </h2>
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
              <p className="font-display mt-6 text-sm font-medium tracking-widest text-fog">01</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Profil einmal erstellen" : "Create your profile once"}</h3>
              <p className="mt-2 leading-relaxed text-mist">{de ? "60 Sekunden, von der KI ausgewertet." : "60 seconds, parsed by AI."}</p>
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
                <span className="font-display rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-night">One view</span>
              </div>
              <p className="font-display mt-6 text-sm font-medium tracking-widest text-fog">02</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Plattformen verbinden" : "Connect your platforms"}</h3>
              <p className="mt-2 leading-relaxed text-mist">{de ? "Der Agent arbeitet in deiner eigenen Sitzung." : "The agent works in your own session."}</p>
            </div>
          </Reveal>
          {/* Step 3: scored matches */}
          <Reveal delay={160} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <ScoreRing score={89} size={72} />
              </div>
              <p className="font-display mt-6 text-sm font-medium tracking-widest text-fog">03</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Bewertete Matches erhalten" : "Get scored matches"}</h3>
              <p className="mt-2 leading-relaxed text-mist">{de ? "Jedes Projekt, mit einer Begründung zum Nachlesen." : "Every project, with a reason you can read."}</p>
            </div>
          </Reveal>
          {/* Step 4: the agent applies */}
          <Reveal delay={240} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <div className="w-full max-w-44 rounded-xl bg-ink/[0.04] p-3.5 ring-1 ring-ink/10">
                  <div className="h-1.5 w-3/4 rounded-full bg-ink/25" />
                  <div className="mt-2 h-1.5 w-full rounded-full bg-ink/15" />
                  <div className="mt-2 h-1.5 w-5/6 rounded-full bg-ink/15" />
                  <span className="font-display mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-night">
                    <CheckIcon className="w-3" />
                    Agent applies
                  </span>
                </div>
              </div>
              <p className="font-display mt-6 text-sm font-medium tracking-widest text-fog">04</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Der Agent bewirbt sich" : "The agent applies"}</h3>
              <p className="mt-2 leading-relaxed text-mist">{de ? "Innerhalb deiner Leitplanken: Mindest-Score, Tageslimit." : "Inside your guardrails: minimum score, daily limit."}</p>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-16 sm:mt-20">
            <h3 className="font-display t-h2 max-w-3xl text-ink">
              {de
                ? "Oder sag einfach, was du brauchst. Der Agent macht daraus Matches und Bewerbungen."
                : "Or just say what you need. The agent turns it into matches and applications."}
            </h3>
            <div
              aria-hidden="true"
              className="card-shadow mt-9 flex max-w-2xl items-center gap-2 rounded-full bg-panel py-1.5 pr-1.5 pl-5 ring-1 ring-ink/10"
            >
              <span className="min-w-0 flex-1 truncate text-sm text-fog">
                Find me React projects — remote, from €700 a day …
              </span>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-night">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                  <path d="M12 19V5" />
                  <path d="m5 12 7-7 7 7" />
                </svg>
              </span>
            </div>
            <p className="mt-5 flex max-w-2xl items-center gap-2.5 text-mist">
              <CheckIcon />
              <span>
                3 matches found — applications run inside your guardrails:
                from 80%, at most 5 a day.
              </span>
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------- Quality ---------- */}
      <section>
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>
              {de
                ? "Vertrauen statt Masse. Clients in der ganzen EU posten direkt auf Myulo — auch einen Zwei-Tage-Fix — und Freelancer bewerben sich mit einem Klick: höchstens 5 Bewerbungen pro Tag, nur über deinem Score, jeder Entwurf aus der echten Ausschreibung."
                : "Trust over volume. Clients across the EU post directly on Myulo — even a two-day fix — and freelancers apply in one click: at most 5 applications a day, only above your score, every draft from the real job post."}
            </h2>
          </Reveal>
        </div>
      </section>


      {/* ---------- FAQ ---------- */}
      <section>
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>
              {de ? "Fragen, ehrlich beantwortet" : "Questions, honestly answered"}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10 sm:mt-12">
              <FaqAccordion items={faqsFor(lang)} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- Waitlist at the bottom ---------- */}
      <section id="warteliste" className="shell scroll-mt-24 py-20 sm:py-24">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className={headingClass}>
              {de
                ? "Auf die Warteliste. Wir schreiben dir, wenn die Beta startet."
                : "Join the waitlist. We email you when the beta starts."}
            </h2>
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
          <h2 className="font-display t-hero mx-auto max-w-3xl font-medium text-ink">
            {de ? "Jede Plattform." : "Every platform."}
            <br />
            {de ? "Eine Ansicht." : "One view."}
          </h2>
          <div className="mt-9 flex justify-center">
            <Link
              href="/#warteliste"
              className="glass-cta inline-flex min-h-9 items-center gap-2 rounded-full px-5 py-2 text-sm font-medium"
            >
              {de ? "Auf die Warteliste" : "Join the waitlist"}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
