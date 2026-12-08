import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import InstallButton from "@/components/InstallButton";
import DashboardPreview from "@/components/DashboardPreview";
import MatchDemo from "@/components/MatchDemo";
import AppShowcase from "@/components/AppShowcase";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const people = [
  {
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "Frontend-Entwicklerin, München",
    focus: "React- und Next.js-Projekte, nur remote, Start ab Januar.",
  },
  {
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "UX-Designer, Berlin",
    focus: "Produkt-Design-Projekte in FinTech und SaaS.",
  },
  {
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=128&h=128&fit=crop&crop=faces",
    role: "Backend-Entwickler, Hamburg",
    focus: "Node.js- und API-Projekte, Tagessatz ab 800 €.",
  },
];

const steps = [
  {
    title: "Profil erstellen",
    text: "CV oder Profil-Link einfügen – die KI erstellt dein Master-Profil.",
  },
  {
    title: "Projekte mit Score sehen",
    text: "Alle Projekte in einer Ansicht, jedes mit Score und Begründung.",
  },
  {
    title: "Bewerbung freigeben",
    text: "Myulo schreibt den Entwurf – du prüfst und gibst ihn frei.",
  },
];

const faqs = [
  {
    q: "Ist das Spam?",
    a: "Nein. Myulo bewirbt dich nur auf konkrete Ausschreibungen über deiner Score-Schwelle – maximal 5 am Tag, jede von dir freigegeben.",
  },
  {
    q: "Woher kommen die Projekte?",
    a: "Aus den Projekt-Alerts, die du bei den Plattformen ohnehin abonniert hast. Du leitest deine Alert-Mails an Myulo weiter – wir lesen keine Plattform-Websites aus und scrapen nicht.",
  },
  {
    q: "Muss ich jede Bewerbung freigeben?",
    a: "Ja. Myulo entwirft, du prüfst und sendest – ohne deine Freigabe geht nichts raus.",
  },
  {
    q: "Wie kommt mein Profil auf die Plattformen?",
    a: "Die KI erstellt aus deinem CV ein Master-Profil und passt es an die Felder jeder Plattform an. Wo kein direkter Zugang erlaubt ist, bestätigst du die Übertragung selbst.",
  },
  {
    q: "Für wen ist Myulo gemacht?",
    a: "Für erfahrene IT- und Design-Freelancer im DACH-Raum, die auf mehreren Plattformen aktiv sind.",
  },
];

const headingClass = "font-display t-h2 max-w-2xl font-semibold text-ink";
const cardClass =
  "card-shadow card-lift h-full rounded-2xl bg-panel p-6 ring-1 ring-ink/10 hover:ring-ink/20 sm:p-7";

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

export default function Home() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      {/* ---------- Hero: nur Headline, ein Button, darunter die Produkt-Ansicht ---------- */}
      <section className="relative overflow-hidden">
        <div className="shell relative pt-24 sm:pt-36">
          <Reveal>
            <div className="max-w-3xl">
              <h1 className="font-display t-hero font-medium text-ink">
                Clients &amp; developers.
                <br />
                Matched. Properly organized.
              </h1>
              <div className="mt-9 flex flex-wrap items-center gap-x-2.5 gap-y-3">
                <Link
                  href="/#warteliste"
                  className="inline-flex min-h-9 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-night transition hover:bg-ink/85"
                >
                  Auf die Warteliste
                  <span aria-hidden="true">→</span>
                </Link>
                <InstallButton />
                <Link
                  href="#so-funktionierts"
                  className="inline-flex min-h-9 items-center rounded-full px-3 py-2 text-sm font-medium text-ink transition hover:text-ink/65"
                >
                  Mehr erfahren
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Produkt-Vorschau: groß inszeniert, klickbar in die Demo – ohne Glow-Bühne, die Karte trägt allein */}
          <Reveal delay={150} className="relative mt-16 pb-16 sm:mt-20 sm:pb-24 lg:-mx-6 xl:-mx-10">
            <Link
              href="/app"
              className="group relative block rounded-[20px] focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
              aria-label="Demo ansehen: Myulo-Dashboard öffnen"
            >
              <DashboardPreview />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ---------- These: Erstellen wird beliebig ---------- */}
      <section className="shell py-16 sm:py-20">
        <Reveal>
          <h2 className={headingClass}>Erstellen wird beliebig.</h2>
          <p className="lead mt-4 max-w-2xl text-mist">
            KI macht Bauen billig und für jeden verfügbar – knapp wird
            nicht die Umsetzung, sondern der Überblick.
          </p>
        </Reveal>
      </section>

      {/* ---------- Problem: Überblick und Vertrauen werden knapp ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-16 sm:py-20">
          <Reveal>
            <h2 className={headingClass}>Der Engpass ist nicht das Bauen.</h2>
            <p className="lead mt-4 max-w-2xl text-mist">
              Projekte und Anbieter werden immer mehr – entscheiden wird,
              wer schnell die Richtigen findet und wem man vertrauen kann.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- App-Abschnitt ---------- */}
      <AppShowcase />

      {/* ---------- Live-Demo: Match-Score mit Claude ---------- */}
      <Reveal>
        <MatchDemo />
      </Reveal>

      {/* ---------- Für wen (schließt bündig an die Demo-Fläche oben an) ---------- */}
      <section className="border-b border-ink/[0.06] bg-panel">
        <div className="shell py-16 sm:py-20">
          <Reveal>
            <h2 className={headingClass}>Gefunden werden statt suchen.</h2>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {people.map((person, i) => (
              <Reveal key={person.role} delay={i * 100} className="h-full">
                <article className={cardClass}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={person.img}
                    alt=""
                    width={48}
                    height={48}
                    loading="lazy"
                    className="mb-6 h-12 w-12 rounded-full bg-panel-3 object-cover ring-1 ring-ink/15"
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

      {/* ---------- Profil-Erstellung per KI ---------- */}
      <section className="shell grid gap-12 py-16 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>Profil aus CV oder Link.</h2>
          <p className="lead mt-4 max-w-xl text-mist">
            CV oder Profil-Link einfügen – die KI erstellt daraus dein
            Profil.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-11 items-center rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-ink/85"
          >
            So sieht die Web-App aus
          </Link>
        </Reveal>
        <Reveal delay={120}>
          {/* Mini-UI: Profil-Import, als Produktfläche gebaut */}
          <div
            aria-hidden="true"
            className="card-shadow overflow-hidden rounded-2xl bg-panel ring-1 ring-ink/10"
          >
            <div className="flex items-center justify-between border-b border-ink/[0.06] bg-panel-2 px-5 py-3.5">
              <span className="text-sm font-medium text-ink">
                Profil-Import
              </span>
              <span className="rounded-full bg-ink/10 px-2.5 py-1 text-xs font-medium text-mist ring-1 ring-ink/20">
                Beispiel
              </span>
            </div>
            <div className="px-5 py-5">
              <div className="flex items-center justify-between gap-4 rounded-xl bg-ink/[0.04] px-4 py-3 ring-1 ring-ink/[0.06]">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ink/[0.06] text-[11px] font-semibold text-ink ring-1 ring-ink/10">
                    PDF
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink">
                      Lebenslauf.pdf
                    </span>
                  </span>
                </span>
                <CheckIcon className="w-5 shrink-0 text-mist" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["React · 6 J.", "TypeScript · 5 J.", "Next.js · 4 J.", "Node.js · 5 J.", "Remote", "Start: Januar"].map(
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
              <div className="mt-5 flex items-center gap-3 border-t border-ink/[0.06] pt-4">
                <span className="min-w-0 flex-1 truncate rounded-lg bg-ink/[0.04] px-3.5 py-2.5 text-sm text-ink ring-1 ring-ink/[0.06]">
                  Oder Profil-Link einfügen …
                </span>
                <span className="shrink-0 rounded-lg bg-ink text-night px-4 py-2.5 text-sm font-medium">
                  Profil erstellen
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Ein Profil. Alle Plattformen. ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-16 sm:py-20">
          <Reveal>
            <h2 className={headingClass}>Ein Profil für alle Plattformen.</h2>
            <p className="lead mt-4 max-w-3xl text-mist">
              Du pflegst dein Master-Profil an einer Stelle – Änderungen
              gehen in deine Plattform-Profile.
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

      {/* ---------- So funktioniert's ---------- */}
      <section id="so-funktionierts" className="shell scroll-mt-20 py-16 sm:py-20">
        <Reveal>
          <h2 className={headingClass}>So funktioniert&rsquo;s</h2>
        </Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 100}>
              <span className="font-display text-sm font-semibold tracking-widest text-fog">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display mt-3 text-[15px] font-semibold text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 leading-relaxed text-mist">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Qualität ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-16 sm:py-20">
          <Reveal>
            <h2 className={headingClass}>Vertrauen statt Masse.</h2>
            <p className="lead mt-4 max-w-3xl text-mist">
              Maximal <strong className="font-semibold text-ink">5</strong>{" "}
              Bewerbungen am Tag, nur über deiner Score-Schwelle – jeder
              Entwurf aus der konkreten Ausschreibung.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Preise ---------- */}
      <section className="shell py-16 sm:py-20">
        <Reveal>
          <h2 className={headingClass}>Preise</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Reveal className="h-full">
            <div className={cardClass}>
              <h3 className="font-display text-[15px] font-semibold text-ink">Free</h3>
              <p className="font-display mt-4 text-3xl font-bold tracking-tight text-ink">
                0&nbsp;€
              </p>
              {/* Platzhalter in gleicher Höhe wie die „pro Monat"-Zeile der anderen Karten – hält die Textkante bündig */}
              <p aria-hidden="true" className="mt-1.5 text-sm opacity-0 select-none">
                pro Monat
              </p>
              <p className="mt-5 leading-relaxed text-mist">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="h-full">
            <div className="card-shadow card-lift h-full rounded-2xl bg-ink p-6 text-night sm:p-7">
              <h3 className="font-display text-[15px] font-semibold">Basis</h3>
              <p className="font-display mt-4 text-3xl font-bold tracking-tight">
                29&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-night">pro Monat</p>
              <p className="mt-5 leading-relaxed text-night">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe aus der Ausschreibung.
              </p>
            </div>
          </Reveal>
          <Reveal delay={200} className="h-full">
            <div className={cardClass}>
              <h3 className="font-display text-[15px] font-semibold text-ink">Pro</h3>
              <p className="font-display mt-4 text-3xl font-bold tracking-tight text-ink">
                59&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-fog">pro Monat</p>
              <p className="mt-5 leading-relaxed text-mist">
                Alles aus Basis, dazu Follow-up-Automatisierung und
                Auswertungen zu deinen Bewerbungen.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-16 sm:py-20">
          <Reveal>
            <h2 className={headingClass}>Fragen, ehrlich beantwortet</h2>
          </Reveal>
          <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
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

      {/* ---------- Warteliste unten ---------- */}
      <section id="warteliste" className="shell scroll-mt-24 py-16 sm:py-20">
        <Reveal>
          <div className="max-w-2xl">
            <h2 className={headingClass}>Auf die Warteliste.</h2>
            <p className="lead mt-4 text-mist">
              Die Warteliste ist offen – wir melden uns, sobald die Beta
              startet.
            </p>
            <div className="mt-9">
              <WaitlistForm variant="hero" />
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Abschluss: eine große Zeile, ein Button ---------- */}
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
              className="inline-flex min-h-9 items-center gap-2 rounded-full bg-ink px-5 py-2 text-sm font-semibold text-night transition hover:bg-ink/85"
            >
              Auf die Warteliste
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
