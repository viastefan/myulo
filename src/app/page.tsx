import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import InstallButton from "@/components/InstallButton";
import DashboardPreview from "@/components/DashboardPreview";
import NetworkMosaic from "@/components/NetworkMosaic";
import RotatingHeadline from "@/components/RotatingHeadline";
import MatchDemo from "@/components/MatchDemo";
import PricingCards from "@/components/PricingCards";
import AppShowcase from "@/components/AppShowcase";
import AppDoesText from "@/components/AppDoesText";
import ComparisonSection from "@/components/ComparisonSection";
import TutorialVideos from "@/components/TutorialVideos";
import {
  PlatformGroups,
  PlatformSummary,
} from "@/components/PlatformCoverage";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import Reveal from "@/components/Reveal";
import ScrollFlow from "@/components/ScrollFlow";
import { LogoGlyph } from "@/components/LogoMark";
import FaqAccordion from "@/components/FaqAccordion";
import { faqsFor } from "@/lib/faqs";
import { softwareApplicationJsonLd } from "@/lib/seo";
import { getLang, type Lang } from "@/lib/i18n";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { demoMatches } from "@/lib/data";
import {
  aiEfficiencyLevel,
  computeAiEfficiency,
  demoAiUsage,
  pickBi as pickAiBi,
} from "@/lib/ai-efficiency";
import { AiEfficiencyBars, BoltGlyph } from "@/components/AiEfficiency";

/** Beispiel-Wert des AI Efficiency Score (Demo-Persona, live aus
 *  ihrer Selbstauskunft gerechnet — Kap. 19 im Masterplan). */
const demoEfficiency = computeAiEfficiency(demoAiUsage);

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

/* Beispiel-Team der Team-Aufträge-Vorschau (Masterplan Kap. 20):
   Beispiel-Werte in einer als „Vorschau" gekennzeichneten Fläche —
   die Funktion ist in Entwicklung, nichts davon ist ein Live-Team. */
const teamExample = [
  {
    role: { en: "Frontend development", de: "Frontend-Entwicklung" },
    score: 94,
    ai: 88,
    note: { en: "Available now", de: "Ab sofort verfügbar" },
    confirmed: true,
  },
  {
    role: { en: "Backend development", de: "Backend-Entwicklung" },
    score: 91,
    ai: 84,
    note: { en: "Available from January", de: "Ab Januar verfügbar" },
    confirmed: true,
  },
  {
    role: { en: "UX design", de: "UX-Design" },
    score: 89,
    ai: 79,
    note: { en: "Available now", de: "Ab sofort verfügbar" },
    confirmed: true,
  },
  {
    role: { en: "DevOps", de: "DevOps" },
    score: 87,
    ai: 82,
    note: { en: "Available from February", de: "Ab Februar verfügbar" },
    confirmed: false,
  },
];

/* Ablauf der Team-Aufträge in fünf Schritten (Masterplan Kap. 20.2/20.8):
   kurz nach Apple-Maßstab — ein Gedanke pro Schritt, keine Fließtexte. */
const teamSteps = [
  {
    title: { en: "Describe the project", de: "Vorhaben beschreiben" },
    text: {
      en: "You describe what needs to be built — in the chat, one sentence to start.",
      de: "Du beschreibst, was entstehen soll — im Chat, ein Satz zum Start.",
    },
  },
  {
    title: { en: "Role plan", de: "Rollen-Plan" },
    text: {
      en: "Myulo derives the roles. You approve the plan before anyone is asked.",
      de: "Myulo leitet die Rollen ab. Du gibst den Plan frei, bevor jemand angefragt wird.",
    },
  },
  {
    title: { en: "One team proposal", de: "Ein Team-Vorschlag" },
    text: {
      en: "One team instead of forty applications — match score, AI efficiency and trust record for every member.",
      de: "Ein Team statt vierzig Bewerbungen — Match-Score, AI Efficiency und Trust Record je Mitglied.",
    },
  },
  {
    title: { en: "Everyone confirms", de: "Alle bestätigen" },
    text: {
      en: "You and every member actively say yes. Only then is the team complete.",
      de: "Du und jedes Mitglied sagen aktiv zu. Erst dann steht das Team.",
    },
  },
  {
    title: { en: "One project starts", de: "Ein Projekt startet" },
    text: {
      en: "Everyone starts together in one project. You coordinate — the team delivers.",
      de: "Alle starten gemeinsam in einem Projekt. Du koordinierst — das Team liefert.",
    },
  },
];

/* Paket 2 (9. Dez. 2026): Abschnitts-Überschriften laufen BREITER
   (max-w-5xl statt 3xl) — Abschnitte, deren Inhalt nicht weiter nach
   rechts kann, nutzen die Shell-Breite aus, statt links zu enden. */
const headingClass = "font-display t-h2 tx-inset max-w-5xl text-ink";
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
  { name: "freelancermap", logo: "/logos/freelancermap.svg", logoLight: "/logos/freelancermap-light.svg", h: "h-[0.76em]" },
  { name: "GULP", logo: "/logos/gulp-wordmark.svg", logoLight: "/logos/gulp-wordmark-light.svg", h: "h-[0.68em]" },
  { name: "Malt", logo: "/logos/malt.svg", h: "h-[0.76em]" },
  { name: "freelance.de", logo: "/logos/freelance-de-wordmark.png", logoLight: "/logos/freelance-de-wordmark-light.png", h: "h-[0.84em]" },
  { name: "Upwork", logo: "/logos/upwork.svg", h: "h-[0.72em]" },
  { name: "Fiverr", logo: "/logos/fiverr.svg", h: "h-[0.76em]" },
];

function PlatformLogo({
  name,
  logo,
  logoLight,
  h,
  index = 0,
}: {
  name: string;
  logo: string;
  logoLight?: string;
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
        className={`partner-logo-strong w-auto ${h} ${logoLight ? "logo-dark-v" : ""}`}
      />
      {logoLight && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={logoLight}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`partner-logo-strong logo-light-v w-auto ${h}`}
        />
      )}
    </span>
  );
}

/* Free-standing platform logo with a dark-mode swap: dark wordmarks
   trade places with their light variant on dark surfaces — never a
   container behind them (user rule, 9 Dec 2026). Used by the product
   views below (collect rows, score view, step cards). */
function FreeLogo({
  src,
  lightSrc,
  cls,
  alt = "",
}: {
  src: string;
  lightSrc?: string;
  cls: string;
  alt?: string;
}) {
  return (
    <span className="logo-swap inline-flex items-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={`partner-logo-strong ${cls} ${lightSrc ? "logo-dark-v" : ""}`}
      />
      {lightSrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={lightSrc}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className={`partner-logo-strong logo-light-v ${cls}`}
        />
      )}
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
  "card-shadow view-lift overflow-hidden rounded-[20px] bg-panel ring-1 ring-ink/10 hover:ring-ink/20";

const collectRows = [
  { logo: "/logos/freelancermap.svg", logoLight: "/logos/freelancermap-light.svg", name: "freelancermap", h: "h-[21px] w-auto", title: "Senior React Developer", facts: "FinTech · Remote · €780 / day", score: 94 },
  { logo: "/logos/gulp-wordmark.svg", logoLight: "/logos/gulp-wordmark-light.svg", name: "GULP", h: "h-[20px] w-auto", title: "Next.js Frontend for E-Commerce Platform", facts: "Retail group · Remote · €720 / day", score: 89 },
  { logo: "/logos/malt.svg", logoLight: undefined, name: "Malt", h: "h-[21px] w-auto", title: "TypeScript Fullstack — Platform Team", facts: "SaaS · Hybrid Munich · €800 / day", score: 86 },
  { logo: "/logos/freelance-de-wordmark.png", logoLight: "/logos/freelance-de-wordmark-light.png", name: "freelance.de", h: "h-[22px] w-auto", title: "Frontend Developer for Design System", facts: "Insurance · Remote · €750 / day", score: 82 },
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
            className="hover-row -mx-3 flex items-center gap-4 rounded-xl px-3 py-4 sm:gap-5"
          >
            <span className="hidden w-40 shrink-0 items-center sm:flex">
              <FreeLogo src={r.logo} lightSrc={r.logoLight} cls={r.h} />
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

const jobQualifications = [
  { label: "React — 6+ years, senior level", ok: true },
  { label: "TypeScript — daily driver", ok: true },
  { label: "Next.js — SSR and design systems", ok: true },
  { label: "GraphQL — your profile lists REST only", ok: false },
];

const jobChips = ["Frontend", "FinTech", "Remote", "€780 / day", "6 months"];

const jobAvatars = [
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=64&h=64&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=64&h=64&fit=crop&crop=faces",
  "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=64&h=64&fit=crop&crop=faces",
];

/* Job-Detail im Produkt-Stil (ausgebaut, Nutzer-Auftrag 9. Dez. 2026):
   großes Plattform-Logo, Score-Ring, Kategorie-Chips, abgehakte
   Qualifikationen mit ehrlicher Lücke, Avatar-Stapel der passenden
   Profile und die Score-Aufschlüsselung — lesbar groß wie in der App. */
function ScoreView() {
  const example = demoMatches[0];
  return (
    <div className={viewSurface} aria-hidden="true">
      <div className="px-6 py-6 sm:px-7 sm:py-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          {/* Plattform-Logo FREI stehend und groß — nie in einem weißen
              Container (Nutzer-Korrektur 9. Dez. 2026); im Darkmode
              tauscht die Wortmarke gegen ihre helle Fassung. */}
          <span className="mt-1">
            <FreeLogo
              src="/logos/freelancermap.svg"
              lightSrc="/logos/freelancermap-light.svg"
              cls="h-[30px] w-auto"
            />
          </span>
          <ScoreRing score={example.score} size={84} />
        </div>
        <p className="font-display mt-5 text-[22px] leading-tight font-medium text-ink">
          Senior React Developer
        </p>
        <p className="mt-1.5 text-sm text-fog">
          FinTech, Frankfurt · Remote · Starts January · 6 months
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {jobChips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-ink/[0.05] px-3 py-1.5 text-xs font-medium text-mist"
            >
              {chip}
            </span>
          ))}
        </div>
        <p className="mt-5 text-[15px] leading-relaxed text-mist">
          Why it fits: the stack matches your profile 100% — React,
          TypeScript, Next.js. Remote, and the start fits your
          availability. One honest gap, named before the client finds it.
        </p>
        <div className="mt-6">
          <p className="text-sm font-medium text-ink">
            What the post asks for
          </p>
          <ul className="mt-3 flex flex-col gap-2.5">
            {jobQualifications.map((q) => (
              <li
                key={q.label}
                className="flex items-center gap-3 text-[15px] text-mist"
              >
                {q.ok ? (
                  <span className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-berry">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth={3.2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-[12px] w-[12px]"
                      aria-hidden="true"
                    >
                      <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
                    </svg>
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-ink/[0.07] text-[13px] font-medium text-fog"
                  >
                    –
                  </span>
                )}
                <span>{q.label}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex items-center gap-3.5">
          <span className="flex -space-x-2.5">
            {jobAvatars.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={src}
                src={src}
                alt=""
                loading="lazy"
                className="h-8 w-8 rounded-full object-cover ring-2 ring-panel"
              />
            ))}
          </span>
          <p className="text-sm text-fog">
            12 profiles match this post — requests rotate fairly among them
          </p>
        </div>
        {example.breakdown && (
          <div className="mt-7">
            <ScoreBars breakdown={example.breakdown} shown />
          </div>
        )}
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
            for your “Senior React Developer” project I bring seven years
            of experience with React and TypeScript — since 2023 as a
            freelance developer for clients in the DACH region.
          </p>
          <p className="mt-3">
            Most recently I helped build a Next.js platform for a FinTech,
            including server-side rendering and a component-based design
            system.
          </p>
          <p className="mt-3">
            I work fully remote and am available from January.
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
    <main id="main-content" className="min-h-screen bg-night">
      {/* Strukturdaten: SoftwareApplication mit den echten Preisen (GEO/SEO) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationJsonLd),
        }}
      />
      <SiteHeader darkStart />

      {/* ---------- Hero: rotating headline and one button row only — the statement is its own section below.
          Gradient-Reveal-Sprache (Nutzer-Vorgabe 9. Dez. 2026): kein
          Haarlinien-Raster mehr — nur ein weicher Salbei-Schimmer über
          dem Hero; extrem ruhige Typo, viel Luft, die Produkt-Ansicht
          als einzige, präzise Produkt-Andeutung.
          Website-Update 10. Dez. 2026 (Stefan: „Light Mode neu, Dark
          Mode neu, Videos kleiner, alles besser darstellen"): Die
          ganze Startseite läuft jetzt in EINEM ruhigeren Rhythmus —
          mehr Luft über dem Hero (pt 124/176 → 140/200), einheitliche
          Sektions-Abstände (py-24/sm:py-28, Aussagen py-16/sm:py-20),
          engere Headline-Zeilenhöhen (globals.css), kleinere Tutorial-
          Videos und Geräte-Bühne, ruhigerer Score-Bereich (Panels auf
          max-w-6xl begrenzt). Inhalte und Farbwelt unverändert. ---------- */}
      <section className="relative -mt-10 overflow-hidden sm:-mt-12">
        {/* Dunkle Startzone: Die Seite beginnt oben dunkel und läuft
            weich ins Creme aus (Verlauf in globals.css, .hero-dark-bg)
            — Header und Hero-Text stehen anfangs weiß darauf. Die
            Sektion ist um die Header-Höhe nach oben gezogen, damit
            die dunkle Zone auch HINTER dem (transparenten) Header
            liegt und die Seite wirklich ab dem ersten Pixel dunkel
            startet; der Innenabstand oben wächst um denselben Betrag,
            damit der Inhalt exakt an seiner Position bleibt. */}
        <div aria-hidden="true" className="hero-dark-bg" />
        <div aria-hidden="true" className="hero-glow" />
        <div className="shell relative pt-[140px] sm:pt-[200px]">
          <Reveal>
            {/* Paket 2: Der erste Container (Hero-Text) ist etwas
                SCHMALER als bisher (max-w-3xl statt 4xl). */}
            <div className="on-dark-zone tx-inset max-w-3xl">
              <RotatingHeadline />
              <div className="mt-7 flex flex-wrap items-center gap-x-2.5 gap-y-3">
                <Link
                  href="/#warteliste"
                  className="glass-cta inline-flex min-h-11 items-center gap-2 rounded-full px-5 py-2 text-sm font-medium"
                >
                  {de ? "Auf die Warteliste" : "Join the waitlist"}
                  <span aria-hidden="true">→</span>
                </Link>
                <InstallButton />
                <Link
                  href="#how-it-works"
                  className="inline-flex min-h-11 items-center rounded-full px-3 py-2 text-sm font-medium text-ink transition hover:text-mist"
                >
                  {de ? "Mehr erfahren" : "Learn more"}
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Product view: Die echte App-Ansicht steht im ÄUSSEREN
              Container — sichtbar BREITER als die eingerückte
              Überschrift-Spalte darüber (Nutzer-Vorgabe 9. Dez. 2026,
              22:56 Uhr): gestufter Breakout, mobil ohne, ab sm leicht,
              auf Desktop läuft die Ansicht fast bis an die
              Viewport-Kanten. Die Sektion clippt per overflow-hidden,
              es entsteht kein horizontaler Scrollbalken. */}
          <Reveal delay={150} className="relative mt-16 sm:mt-20 sm:-mx-2 lg:-mx-10 xl:-mx-12">
            {/* App-Bühne (Design-Update 11. Dez. 2026): Die echte
                App-Ansicht steht als ruhiges Produkt-Fenster auf einer
                Salbei-Fläche — Panel-Rahmen (Radius 24, feiner Ring,
                Lift-Schatten), damit die Vorschau als das EINE
                Hauptelement des Hero steht statt als Deko. */}
            <div className="card-sage p-2 shadow-[var(--shadow-lift)] ring-1 ring-ink/10 sm:p-3">
              <Link
                href="/app"
                className="group relative block rounded-[18px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
                aria-label="See the demo: open the Myulo dashboard"
              >
                <DashboardPreview />
              </Link>
            </div>
          </Reveal>

          {/* Netzwerk-Mosaik: Portraits + Plattform-Blasen, fein
              verbunden — die Bildsprache des Netzwerks unter der
              Produkt-Ansicht (Nutzer-Vorbild, in Myulo-Farben).
              Design-Update 11. Dez. 2026: ruhiger eingebettet — gleiche
              Shell-Breite wie der Rest, deutlich mehr Luft zur Bühne. */}
          <Reveal delay={220} className="relative mt-16 sm:mt-20">
            <NetworkMosaic />
          </Reveal>
        </div>
      </section>

      {/* ---------- Statement: its own section right under the hero — platform logos free in the text flow, no chip backgrounds, generous space above and below.
          Gradient Reveal: Beim Scrollen zieht die dunkle Fläche mit
          salbeigrüner Verlaufskante über diesen Abschnitt (ScrollFlow);
          der Folgeabschnitt (Preise) ist wieder hell. ---------- */}
      {/* ---------- Tutorials: drei kleine Video-Container direkt unter
          dem Hero (Paket 2, Nutzer-Vorgabe 9. Dez. 2026) — echte
          Menschen als Poster, Klick spielt im Container. ---------- */}
      <section className="shell pt-24 sm:pt-28">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Drei kurze Videos. Echte Menschen, die echte App."
              : "Three short videos. Real people, the real app."}
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-10 sm:mt-14">
            <TutorialVideos />
          </div>
        </Reveal>
      </section>

      <ScrollFlow>
        <div className="shell pt-14 pb-24 sm:pt-20 sm:pb-28">
        <Reveal>
          <div className="tx-inset max-w-6xl">
            <p className="font-display t-h2 t-statement text-ink">
              <LogoGlyph
                tone="brand"
                className="mr-[0.14em] inline h-[0.66em] w-auto [vertical-align:-0.09em]"
              />
              {de
                ? "Myulo liest jedes Projekt auf "
                : "Myulo reads every project on "}
              {statementPlatforms.map((p, i) => (
                <span key={p.name}>
                  <PlatformLogo name={p.name} logo={p.logo} logoLight={p.logoLight} h={p.h} index={i} />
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
                ? "Für erfahrene IT- und Design-Freelancer in der DACH-Region."
                : "For experienced IT and design freelancers in the DACH region."}
            </p>
          </div>
        </Reveal>
        </div>
      </ScrollFlow>

      {/* ---------- Vergleich: der alte Weg vs. Myulo — die Brücke vom
          Statement zu den Preisen (eigenes Modul, Einbau 9. Dez. 2026) ---------- */}
      <ComparisonSection />

      {/* ---------- Pricing: section 3 — three quiet cards, Basic in liquid glass ---------- */}
      <section className="shell pb-24 sm:pb-28">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Preise. Startpreise — monatlich kündbar, keine Einrichtungsgebühr."
              : "Pricing. Launch prices — cancel monthly, no setup fee."}
          </h2>
        </Reveal>
        <div className="mt-10">
          <PricingCards tiers={pricingTiers} de={de} />
        </div>
      </section>

      {/* ---------- Thesis: building is cheap — what gets scarce is overview, finding and trust ---------- */}
      <section className="shell py-24 sm:py-28">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Der Engpass ist nicht das Bauen. KI macht Bauen billig — knapp wird der Überblick: das richtige Projekt schnell finden und wissen, wem man vertrauen kann."
              : "The bottleneck isn't building. AI makes building cheap — what gets scarce is the overview: finding the right project fast, and knowing who to trust."}
          </h2>
        </Reveal>
      </section>

      {/* ---------- What the app does: EIN Fließtext links neben dem
          Container (Nutzer-Vorgabe 9. Dez. 2026 — keine gestapelten
          Einzel-Headlines mehr), darunter Job-Detail und Entwurf. ---------- */}
      <section className="shell py-24 sm:py-28">
        <Reveal>
          <h2 className={headingClass}>
            {de ? "Was unsere App macht." : "What our app does."}
          </h2>
        </Reveal>
        <Reveal>
          <div className="mt-12 grid items-center gap-10 sm:mt-14 lg:grid-cols-[minmax(0,24rem)_1fr] lg:gap-16">
            {/* Fließtext mit Scroll-Markierung: Die Schritte stehen in
                Grau, der aktive wird beim Scrollen markiert
                (AppDoesText + .app-does-step in globals.css). */}
            <AppDoesText
              steps={
                de
                  ? [
                      {
                        lead: "Sammeln.",
                        text: "Die Projekte aller Plattformen landen in einer Ansicht — GULP, freelancermap, Malt, freelance.de, Upwork und Fiverr, live aus deinen eigenen Sitzungen gelesen, entdoppelt und nach Passung sortiert statt nach Einstellzeit.",
                      },
                      {
                        lead: "Bewerten.",
                        text: "Jedes Projekt bekommt einen Score gegen dein Profil — mit ausgeschriebener Begründung: was passt, was fehlt und welche harte Regel den Score deckelt. Du liest das Warum, bevor du entscheidest.",
                      },
                      {
                        lead: "Entwerfen.",
                        text: "Für Projekte über deiner Schwelle schreibt Myulo die Bewerbung aus der Ausschreibung selbst — in deiner Stimme, aus deinem Profil, nichts erfunden. Du gibst jeden Entwurf frei oder lässt den Agenten innerhalb deiner Leitplanken senden.",
                      },
                    ]
                  : [
                      {
                        lead: "Collect.",
                        text: "Every platform's projects land in one view — GULP, freelancermap, Malt, freelance.de, Upwork and Fiverr, read live from your own sessions, deduplicated and sorted by fit, not by posting time.",
                      },
                      {
                        lead: "Score.",
                        text: "Every project gets a score against your profile, with the reasoning written out: what matches, what is missing, and which hard rule caps it. You read the why before you decide.",
                      },
                      {
                        lead: "Draft.",
                        text: "For the projects above your threshold, Myulo writes the application from the job post itself — in your voice, from your profile, nothing invented. You approve each draft, or let the agent send inside your guardrails.",
                      },
                    ]
              }
            />
            <CollectView />
          </div>
        </Reveal>
        <div className="mt-14 grid items-start gap-6 sm:mt-16 lg:grid-cols-2">
          <Reveal className="h-full">
            <ScoreView />
          </Reveal>
          <Reveal delay={120} className="h-full">
            <DraftView />
          </Reveal>
        </div>
      </section>

      {/* ---------- Live demo: match score with Claude ---------- */}
      <Reveal>
        <MatchDemo />
      </Reveal>

      {/* ---------- Score & Flow: die Kernbotschaft — aus Zufall wird ein konstanter Flow ---------- */}
      <section className="shell py-24 sm:py-28">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Mit KI kann heute fast jeder fast alles. Entscheidend ist, wer angefragt wird — Myulo macht aus Zufall einen konstanten Flow und verteilt Anfragen fair unter Gleichen."
              : "With AI, almost anyone can do almost anything. What decides is who gets asked — Myulo turns chance into a constant flow and shares requests fairly among equals."}
          </h2>
        </Reveal>
        <Reveal delay={120}>
          <div className="mt-12 flex max-w-6xl flex-wrap items-center gap-8 card p-7 sm:p-10">
            <div className="flex flex-col items-center gap-2.5">
              <ScoreRing score={demoMatches[0].score} size={120} />
              <p className="text-[13px] text-fog">
                {de ? "Beispiel-Score, live gerechnet" : "Example score, computed live"}
              </p>
            </div>
            <div className="min-w-56 flex-1">
              {demoMatches[0].breakdown && (
                <ScoreBars breakdown={demoMatches[0].breakdown} shown showWeights />
              )}
            </div>
          </div>
        </Reveal>
        {/* Der zweite Wert: AI Efficiency Score (Kap. 19) — eigenständig
            neben dem Match-Score, für Clients bei jedem Match sichtbar. */}
        <Reveal delay={160}>
          {/* AI Efficiency Score auf der Salbei-Fläche (Design-Update
              11. Dez. 2026): die Score-Fläche als .card-sage inszeniert —
              ruhig getönt statt einer weiteren neutralen Karte. */}
          <div className="card-sage mt-8 max-w-6xl p-7 sm:p-10">
            <div className="flex flex-wrap items-start gap-8">
              <div className="flex flex-col items-center gap-2.5">
                <span className="flex items-center gap-2 text-brand-bright">
                  <BoltGlyph className="h-7 w-7" />
                  <span className="font-display text-6xl font-semibold text-ink tabular-nums">
                    {demoEfficiency.total}
                  </span>
                </span>
                <p className="text-center text-[13px] leading-snug text-fog">
                  AI Efficiency Score ·{" "}
                  {pickAiBi(lang, aiEfficiencyLevel(demoEfficiency.total).label)}
                  <br />
                  {de
                    ? "Beispiel-Wert, live gerechnet"
                    : "Example value, computed live"}
                </p>
              </div>
              <div className="min-w-56 flex-1">
                <h3 className="font-display text-xl font-medium text-ink">
                  {de
                    ? "Skills kann jeder behaupten. Effizienz sieht man."
                    : "Anyone can claim skills. Efficiency shows."}
                </h3>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-mist">
                  {de
                    ? "Der AI Efficiency Score misst, wie effizient ein Freelancer mit KI liefert: Ergebnis pro Token, erster Prompt sitzt, wenige Schleifen, kaum Nacharbeit. Clients sehen ihn bei jedem Match — und wissen vorher, wer das Ziel mit weniger Tokenverbrauch erreicht."
                    : "The AI Efficiency Score measures how efficiently a freelancer delivers with AI: result per token, first prompt lands, few loops, barely any rework. Clients see it on every match — and know in advance who reaches the goal with less token spend."}
                </p>
                <div className="mt-5">
                  <AiEfficiencyBars breakdown={demoEfficiency} shown showWeights />
                </div>
                <p className="mt-4 text-[13px] leading-relaxed text-fog">
                  {de
                    ? "Heute eine berechnete Schätzung aus Selbstauskunft und Profildaten — die echte Messung aus echten Sessions folgt über Works with Claude."
                    : "Today a computed estimate from self-report and profile data — true measurement from real sessions follows via Works with Claude."}{" "}
                  <Link
                    href="/docs/score"
                    className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                  >
                    {de ? "So rechnet Myulo" : "How Myulo computes it"}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </Reveal>
        {/* So läuft das Matching: drei ruhige Schritte unter dem Panel */}
        <Reveal delay={160}>
          <div className="mt-12 grid max-w-6xl gap-8 sm:grid-cols-3 sm:gap-6">
            {[
              {
                n: "01",
                title: de ? "Score mit Begründung" : "A score with a reason",
                text: de
                  ? "Sechs Komponenten, offen gewichtet — Skills, Erfahrung, Verfügbarkeit, Budget, Zuverlässigkeit, Sprache und Region."
                  : "Six components, openly weighted — skills, experience, availability, budget, reliability, language and region.",
              },
              {
                n: "02",
                title: de ? "Fair verteilt unter Gleichen" : "Shared fairly among equals",
                text: de
                  ? "Innerhalb eines ±5-Punkte-Bands entscheidet nicht der Zufall: Wer zuletzt weniger Anfragen bekam, ist zuerst dran."
                  : "Inside a ±5-point band it is not chance that decides: whoever received fewer requests recently goes first.",
              },
              {
                n: "03",
                title: de ? "Garantie zählt mit" : "The guarantee counts",
                text: de
                  ? "Basic garantiert 3 Matches über deiner Schwelle im Monat, Pro 5 — sonst ist der Monat frei."
                  : "Basic guarantees 3 matches above your threshold each month, Pro 5 — or the month is free.",
              },
            ].map((step) => (
              <div key={step.n}>
                <p className="font-display text-sm font-medium text-berry">
                  {step.n}
                </p>
                <h3 className="font-display mt-2 text-[17px] font-medium text-ink">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-fog">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
        <Reveal delay={200}>
          <Link
            href="/docs/score"
            className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
          >
            {de ? "So entsteht dein Score" : "How your score is built"}
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </section>

      {/* ---------- Who it's for (sits flush under the demo surface) ---------- */}
      <section>
        <div className="shell py-24 sm:py-28">
          <Reveal>
            <h2 className={headingClass}>
            {de ? "Gefunden werden, statt zu suchen." : "Be found, don't search."}
          </h2>
          </Reveal>
          {/* Editorial index instead of cards: quiet rows on the base
              surface, hairline separators, photo left, role and focus as
              sentences in the same large type (text rule). */}
          <div className="tx-inset mt-10 sm:mt-12">
            {people.map((person, i) => (
              <article
                key={person.role.en}
                className={`group grid items-center gap-x-10 gap-y-2 py-7 sm:py-9 lg:grid-cols-2 ${
                  i > 0 ? "border-t border-ink/10" : ""
                }`}
              >
                <div className="flex min-w-0 items-center gap-5 sm:gap-8">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={person.img}
                    alt={person.role[lang]}
                    width={64}
                    height={64}
                    loading="lazy"
                    className="h-14 w-14 shrink-0 rounded-full bg-panel-3 object-cover transition duration-500 group-hover:scale-105 sm:h-16 sm:w-16"
                  />
                  <h3 className="font-display t-h2 text-ink">
                    {person.role[lang]}
                  </h3>
                </div>
                <p className="font-display t-h2 text-fog lg:pl-6">
                  {person.focus[lang]}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Profile creation with AI: eigener Erklär-Abschnitt
          mit Ablauf in Schritten, ehrlicher Daten-Notiz und App-CTA
          (Feinschliff 9. Dez. 2026) ---------- */}
      <section className="shell grid gap-12 py-24 sm:py-28 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Profil aus Lebenslauf oder Link — die KI baut es für dich."
              : "Profile from a CV or link — the AI builds it for you."}
          </h2>
          <ol className="mt-10 flex flex-col gap-7">
            {[
              {
                n: "01",
                title: de
                  ? "Lebenslauf hochladen oder LinkedIn-Link einfügen"
                  : "Upload your CV or paste your LinkedIn link",
                text: de
                  ? "Ein PDF oder ein Link genügt — kein Formular, kein Abtippen deiner Stationen."
                  : "A PDF or a link is enough — no form, no re-typing your history.",
              },
              {
                n: "02",
                title: de
                  ? "Die KI liest Skills und Erfahrung aus"
                  : "The AI reads out skills and experience",
                text: de
                  ? "Technologien mit Jahren, Rollen, Tagessatz, Verfügbarkeit und Sprachen werden erkannt und sortiert."
                  : "Technologies with years, roles, day rate, availability and languages are recognised and sorted.",
              },
              {
                n: "03",
                title: de ? "Entwurf prüfen und anpassen" : "Review and adjust the draft",
                text: de
                  ? "Du siehst alles vorab. Nichts geht ungeprüft in dein Profil — du änderst, was nicht stimmt."
                  : "You see everything first. Nothing enters your profile unchecked — you fix what is wrong.",
              },
              {
                n: "04",
                title: de
                  ? "Fertig in 60 Sekunden — mit erster Score-Schätzung"
                  : "Done in 60 seconds — with a first score estimate",
                text: de
                  ? "Dein Master-Profil steht, und Myulo schätzt sofort, wie du gegen echte Projekte abschneidest."
                  : "Your master profile is ready, and Myulo immediately estimates how you score against real projects.",
              },
            ].map((step) => (
              <li key={step.n} className="flex gap-5">
                <span className="font-display pt-0.5 text-sm font-medium text-berry">
                  {step.n}
                </span>
                <span>
                  <span className="font-display block text-[17px] font-medium text-ink">
                    {step.title}
                  </span>
                  <span className="mt-1 block max-w-md text-[15px] leading-relaxed text-mist">
                    {step.text}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-9 max-w-md text-[13.5px] leading-relaxed text-fog">
            {de
              ? "Ehrlich zu deinen Daten: Dein Lebenslauf bleibt in deinem privaten Profil-Speicher und wird nur für dein Profil ausgewertet — kein Verkauf, keine Weitergabe an Dritte. Details in der "
              : "Honestly, about your data: your CV stays in your private profile store and is only parsed for your profile — never sold, never passed to third parties. Details in the "}
            <Link href="/datenschutz" className="text-mist underline decoration-ink/25 underline-offset-4 transition hover:text-ink">
              {de ? "Datenschutzerklärung" : "privacy policy"}
            </Link>
            .
          </p>
          <Link
            href="/login"
            className="btn btn-primary mt-8 min-h-[44px] gap-2 px-5 text-[15px]"
          >
            {de ? "Profil in der App erstellen" : "Create your profile in the app"}
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
        <Reveal delay={120} className="h-full">
          {/* Mini UI: profile import, built as a product surface — same height as its column */}
          <div
            aria-hidden="true"
            className="card-shadow flex h-full flex-col overflow-hidden rounded-[24px] bg-panel ring-1 ring-ink/10"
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
        <div className="shell pt-24 sm:pt-28">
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

      {/* ---------- Plattform-Abdeckung: alle Plattformen aus
          src/data/platforms.json, gruppiert als ruhige Kacheln mit
          ehrlichem Status-Punkt (Live / Teilweise / Geplant, aus
          apiStatus/alerts abgeleitet — Zahlen werden gezählt, nie
          hartkodiert). Design-Update 11. Dez. 2026. ---------- */}
      <section className="shell pt-14 pb-24 sm:pt-16 sm:pb-28">
        <Reveal>
          <p className="t-kicker tx-inset text-petrol">
            {de ? "Plattform-Abdeckung" : "Platform coverage"}
          </p>
          <h2 className={`${headingClass} mt-4`}>
            {de ? "Jede Plattform. Eine Ansicht." : "Every platform. One view."}
          </h2>
        </Reveal>
        <Reveal delay={100}>
          <div className="mt-10 sm:mt-12">
            <PlatformSummary lang={lang} />
          </div>
        </Reveal>
        <Reveal delay={140}>
          <div className="mt-12 sm:mt-14">
            <PlatformGroups lang={lang} />
          </div>
        </Reveal>
        <Reveal delay={180}>
          <Link
            href="/plattformen"
            className="mt-10 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
          >
            {de ? "Alle Plattformen ansehen" : "See all platforms"}
            <span aria-hidden="true">→</span>
          </Link>
        </Reveal>
      </section>

      {/* ---------- How it works: 4 steps ---------- */}
      <section id="how-it-works" className="shell scroll-mt-20 py-24 sm:py-28">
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
              <p className="font-display mt-6 text-sm font-medium tracking-[0.02em] text-fog">01</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Profil einmal erstellen" : "Create your profile once"}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{de ? "60 Sekunden, von der KI ausgewertet." : "60 seconds, parsed by AI."}</p>
            </div>
          </Reveal>
          {/* Step 2: connect */}
          <Reveal delay={80} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 flex-col items-center justify-center gap-2 sm:h-32" aria-hidden="true">
                <div className="flex items-center gap-3.5">
                  {statementPlatforms.slice(0, 4).map((p) => (
                    <FreeLogo key={p.name} src={p.logo} lightSrc={p.logoLight} cls="h-[15px] w-auto" />
                  ))}
                </div>
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-fog" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v13m0 0l-5-5m5 5l5-5" />
                </svg>
                <span className="font-display rounded-full bg-ink px-3 py-1.5 text-[11px] font-medium text-night">One view</span>
              </div>
              <p className="font-display mt-6 text-sm font-medium tracking-[0.02em] text-fog">02</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Plattformen verbinden" : "Connect your platforms"}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{de ? "Der Agent arbeitet in deiner eigenen Sitzung." : "The agent works in your own session."}</p>
            </div>
          </Reveal>
          {/* Step 3: scored matches */}
          <Reveal delay={160} className="h-full">
            <div className={cardClass}>
              <div className="flex h-28 items-center justify-center sm:h-32" aria-hidden="true">
                <ScoreRing score={89} size={72} />
              </div>
              <p className="font-display mt-6 text-sm font-medium tracking-[0.02em] text-fog">03</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Bewertete Matches erhalten" : "Get scored matches"}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{de ? "Jedes Projekt, mit einer Begründung zum Nachlesen." : "Every project, with a reason you can read."}</p>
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
              <p className="font-display mt-6 text-sm font-medium tracking-[0.02em] text-fog">04</p>
              <h3 className="font-display mt-2 text-[15px] font-medium text-ink">{de ? "Der Agent bewirbt sich" : "The agent applies"}</h3>
              <p className="mt-2 text-sm leading-relaxed text-mist">{de ? "Innerhalb deiner Leitplanken: Mindest-Score, Tageslimit." : "Inside your guardrails: minimum score, daily limit."}</p>
            </div>
          </Reveal>
        </div>

        <Reveal>
          <div className="mt-16 sm:mt-20">
            <h3 className="font-display t-h2 max-w-4xl text-ink">
              {de
                ? "Oder sag einfach, was du brauchst. Der Agent macht daraus Matches und Bewerbungen."
                : "Or just say what you need. The agent turns it into matches and applications."}
            </h3>
            <div
              aria-hidden="true"
              className="card-shadow mt-9 flex max-w-3xl items-center gap-2 rounded-full bg-panel py-1.5 pr-1.5 pl-5 ring-1 ring-ink/10"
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
            <p className="mt-5 flex max-w-3xl items-center gap-2.5 text-mist">
              <CheckIcon className="w-5 shrink-0 text-berry" />
              <span>
                3 matches found — applications run inside your guardrails:
                from 80%, at most 5 a day.
              </span>
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------- Quality: ruhiges Statement — engerer Rhythmus
          wie die Thesis-Sektion (Abschnitts-Feinschliff 10. Dez. 2026) ---------- */}
      <section>
        <div className="shell py-24 sm:py-28">
          <Reveal>
            <h2 className={headingClass}>
              {de
                ? "Vertrauen statt Masse. Clients in der ganzen EU posten direkt auf Myulo — auch einen Zwei-Tage-Fix — und Freelancer bewerben sich mit einem Klick: höchstens 5 pro Tag, nur über deinem Score."
                : "Trust over volume. Clients across the EU post directly on Myulo — even a two-day fix — and freelancers apply in one click: at most 5 a day, only above your score."}
            </h2>
          </Reveal>
        </div>
      </section>


      {/* ---------- Team-Aufträge: volles Konzept (Masterplan Kap. 20.8,
          Masterbrand 12. Dez. 2026) — Ablauf in fünf Schritten, Rollen
          Client (koordiniert) / Freelancer (wirken mit), ehrlicher
          Entwicklungs-Stand ohne Live-Behauptung; Einstieg über die
          Warteliste, Anmeldungen aus dieser Sektion tragen die
          Kampagnen-Quelle „team-auftraege". ---------- */}
      <section id="team-auftraege" className="shell scroll-mt-24 py-24 sm:py-28">
        <Reveal>
          <h2 className={headingClass}>
            {de
              ? "Ein Auftrag. Myulo stellt dein Team zusammen."
              : "One job. Myulo assembles your team."}
          </h2>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-mist">
            {de
              ? "Andere Plattformen geben dir einzelne Leute — du suchst, prüfst und koordinierst jeden selbst. Myulo gibt dir das Team: Du beschreibst nur dein Vorhaben, die Zusammenstellung übernimmt Myulo."
              : "Other platforms give you individual people — you search, vet and coordinate each one yourself. Myulo gives you the team: you simply describe your project, and Myulo handles the assembly."}
          </p>
        </Reveal>
        <div className="mt-14 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            {/* Ablauf in fünf Schritten — ein Gedanke pro Schritt */}
            <ol>
              {teamSteps.map((step, i) => (
                <li
                  key={step.title.en}
                  className={`flex gap-5 py-5 ${i > 0 ? "border-t border-ink/10" : "pt-0"}`}
                >
                  <span className="font-display text-lg font-semibold text-berry">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-display text-[17px] font-medium text-ink">
                      {step.title[lang]}
                    </p>
                    <p className="mt-1 max-w-md text-[15px] leading-relaxed text-mist">
                      {step.text[lang]}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            {/* Rollen: Der Client koordiniert, die Freelancer wirken mit */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-[20px] bg-panel px-5 py-5 ring-1 ring-ink/10">
                <p className="font-display text-[15px] font-semibold text-ink">
                  {de ? "Du koordinierst" : "You coordinate"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-mist">
                  {de
                    ? "Als Client planst du, entscheidest und nimmst ab — du arbeitest nicht mit und wirst nicht als Mitglied gezählt."
                    : "As the client you plan, decide and sign off — you don't work along, and you're not counted as a member."}
                </p>
              </div>
              <div className="rounded-[20px] bg-panel px-5 py-5 ring-1 ring-ink/10">
                <p className="font-display text-[15px] font-semibold text-ink">
                  {de ? "Sie wirken mit" : "They contribute"}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-mist">
                  {de
                    ? "Jeder Freelancer mit eigenem Konto, eigener Rolle und aktiver Zusage — niemand wird still in ein Team gebucht."
                    : "Every freelancer with their own account, their own role and an active confirmation — nobody is booked into a team silently."}
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={120} className="h-full">
          {/* Vorschau-Fläche im selben ruhigen Karten-System wie der
              Profil-Import: So wird ein Team-Vorschlag aussehen —
              Beispiel-Werte, per Chip als Vorschau gekennzeichnet. */}
          <div
            aria-hidden="true"
            className="card-shadow flex h-full flex-col overflow-hidden rounded-[24px] bg-panel ring-1 ring-ink/10"
          >
            <div className="flex items-center justify-between bg-panel-2 px-5 py-3.5">
              <span className="text-sm font-medium text-ink">
                {de ? "Team-Vorschlag" : "Team proposal"}
              </span>
              <span className="rounded-full bg-ink/10 px-2.5 py-1 text-xs font-medium text-mist">
                {de ? "Vorschau" : "Preview"}
              </span>
            </div>
            <div className="flex flex-1 flex-col justify-center px-5 py-2">
              {teamExample.map((member, i) => (
                <div
                  key={member.role.en}
                  className={`flex items-center gap-4 py-4 ${
                    i > 0 ? "border-t border-ink/10" : ""
                  }`}
                >
                  <ScoreRing score={member.score} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] font-medium text-ink">
                      {member.role[lang]}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-fog">
                      <BoltGlyph className="h-3.5 w-3.5 shrink-0 text-brand-bright" />
                      <span>
                        AI Efficiency {member.ai} · {member.note[lang]}
                      </span>
                    </p>
                  </div>
                  <span
                    className={
                      member.confirmed
                        ? "rounded-full bg-ink px-2.5 py-1 text-xs font-medium text-night"
                        : "rounded-full bg-ink/10 px-2.5 py-1 text-xs font-medium text-mist"
                    }
                  >
                    {member.confirmed
                      ? de
                        ? "Bestätigt"
                        : "Confirmed"
                      : de
                        ? "Wartet"
                        : "Pending"}
                  </span>
                </div>
              ))}
            </div>
            <div className="bg-panel-2 px-5 py-3.5">
              <p className="text-[13px] text-mist">
                {de
                  ? "Sobald alle bestätigt haben, startet das gemeinsame Projekt."
                  : "Once everyone has confirmed, the shared project starts."}
              </p>
            </div>
          </div>
          </Reveal>
        </div>
        <Reveal>
          <p className="mt-14 max-w-2xl text-base leading-relaxed text-mist">
            {de
              ? "Team-Aufträge sind in Entwicklung und folgen auf den direkten Marktplatz — noch kannst du kein Team beauftragen. In der App kannst du eine Team-Anfrage schon vormerken; hier trägst du dich auf die Warteliste ein, und wir schreiben dir, sobald die ersten Teams zusammengestellt werden."
              : "Team jobs are in development and follow the direct marketplace — you can't commission a team yet. In the app you can already save a team request; here, join the waitlist and we'll email you as soon as the first teams are being assembled."}
          </p>
          <div className="mt-8 max-w-xl">
            <WaitlistForm variant="hero" campaign="team-auftraege" />
          </div>
        </Reveal>
      </section>

      {/* ---------- FAQ ---------- */}
      <section>
        <div className="shell py-24 sm:py-28">
          <Reveal>
            <h2 className={headingClass}>
              {de ? "Fragen, ehrlich beantwortet" : "Questions, honestly answered"}
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-10 sm:mt-12">
              {/* Startseite: nur die 5 wichtigsten Fragen, größer gesetzt —
                  der volle Katalog steht auf /faq (Feinschliff). */}
              <FaqAccordion items={faqsFor(lang).slice(0, 5)} large />
            </div>
          </Reveal>
          <Reveal delay={140}>
            <Link
              href="/faq"
              className="mt-9 inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
            >
              {de ? "Alle Fragen ansehen" : "See all questions"}
              <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- App section: last content section before the closing call ---------- */}
      <AppShowcase />

      {/* ---------- Closing + Waitlist in EINEM Abschnitt (zusammengeführt,
          Nutzer-Vorgabe 9. Dez. 2026): die Aussage „Every platform. One
          view." trägt direkt die Wartelisten-Anmeldung — kein doppelter
          Abschnitt mehr. Anker #warteliste bleibt für alle CTAs. ---------- */}
      <section id="warteliste" className="shell scroll-mt-24 py-24 sm:py-28">
        <Reveal>
          {/* Abschluss-CTA (Design-Update 11. Dez. 2026): die EINZIGE
              Burgund-Vollfläche der Seite (.card-accent) — Aussage und
              Warteliste auf einer Fläche; das Formular sitzt in einer
              ruhigen Creme-Insel, damit es exakt wie bisher liest. */}
          <div className="card-accent px-6 py-14 text-center sm:px-10 sm:py-16">
            <h2 className="font-display t-hero mx-auto max-w-3xl font-medium">
              {de ? "Jede Plattform." : "Every platform."}
              <br />
              {de ? "Eine Ansicht." : "One view."}
            </h2>
            <p className="t-sub mx-auto mt-6 max-w-xl text-mist">
              {de
                ? "Auf die Warteliste — wir schreiben dir, wenn die Beta startet. Kostenlos und unverbindlich."
                : "Join the waitlist — we email you when the beta starts. Free and non-binding."}
            </p>
            <div className="mx-auto mt-9 max-w-xl rounded-[24px] bg-night p-4 text-left sm:p-5">
              <WaitlistForm variant="hero" />
            </div>
          </div>
        </Reveal>
      </section>

      <SiteEnd />
    </main>
  );
}
