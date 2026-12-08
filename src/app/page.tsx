import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import DashboardPreview from "@/components/DashboardPreview";
import MatchDemo from "@/components/MatchDemo";
import AppShowcase from "@/components/AppShowcase";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const partners = [
  { name: "GULP", src: "/logos/gulp.svg", className: "h-8 w-auto" },
  { name: "freelancermap", src: "/logos/freelancermap.svg", className: "h-4 w-auto" },
  { name: "Malt", src: "/logos/malt.svg", className: "h-[18px] w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de.svg", className: "h-[22px] w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", className: "h-[18px] w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", className: "h-[17px] w-auto" },
];

const people = [
  {
    role: "Frontend-Entwicklerin, München",
    focus: "Sucht React- und Next.js-Projekte, nur remote, Start ab Januar.",
  },
  {
    role: "UX-Designer, Berlin",
    focus: "Sucht Produkt-Design-Projekte in FinTech und SaaS, 3–6 Monate Laufzeit.",
  },
  {
    role: "Backend-Entwickler, Hamburg",
    focus: "Sucht Node.js- und API-Projekte, Tagessatz ab 800 €, keine Festanstellung.",
  },
];

const steps = [
  {
    title: "Profil erstellen",
    text: "Du fügst deinen CV oder Profil-Link ein. Die KI liest Skills, Sätze und Erfahrung heraus und erstellt daraus dein Master-Profil.",
  },
  {
    title: "Projekte mit Score sehen",
    text: "Myulo sammelt die Projekte deiner Plattformen in einer Ansicht und bewertet jedes gegen dein Profil – mit Score und Begründung.",
  },
  {
    title: "Bewerbung freigeben",
    text: "Myulo schreibt den Entwurf aus den Details der Ausschreibung. Du prüfst ihn und gibst ihn frei – ohne deine Freigabe geht nichts raus.",
  },
];

const faqs = [
  {
    q: "Ist das Spam?",
    a: "Nein. Myulo bewirbt dich nur auf konkrete, öffentlich ausgeschriebene Projekte – und nur, wenn der Score über deiner Schwelle liegt. Maximal 5 Bewerbungen am Tag, jede von dir freigegeben. Massenversand ohne Ausschreibungsbezug gibt es bei uns nicht.",
  },
  {
    q: "Woher kommen die Projekte?",
    a: "Aus den Projekt-Alerts, die du bei den Plattformen ohnehin abonniert hast. Du leitest deine Alert-Mails an Myulo weiter – wir lesen keine Plattform-Websites aus und scrapen nicht.",
  },
  {
    q: "Muss ich jede Bewerbung freigeben?",
    a: "Ja. Standard ist: Myulo entwirft, du prüfst und sendest. Ohne deine Freigabe geht nichts raus – und das Tool erfindet keine Referenzen dazu, es nutzt nur dein hinterlegtes Profil.",
  },
  {
    q: "Wie kommt mein Profil auf die Plattformen?",
    a: "Aus deinem CV oder Profil-Link erstellt die KI ein Master-Profil. Ziel ist, dass es in deine Plattform-Accounts übernommen wird – angepasst an Felder und Formate der jeweiligen Plattform. Wo eine Plattform keinen direkten Zugang erlaubt, bereitet Myulo die Übertragung vor und du bestätigst sie selbst.",
  },
  {
    q: "Für wen ist Myulo gemacht?",
    a: "Für erfahrene Freelancer in IT und Design im DACH-Raum, die auf mehreren Plattformen aktiv sind und ihre begrenzten Bewerbungen für die richtigen Projekte einsetzen wollen – statt für alle.",
  },
];

const headingClass = "font-display t-h2 max-w-2xl font-medium text-ink";
const leadClass = "mt-5 max-w-2xl text-lg leading-relaxed text-mist";
const cardClass =
  "h-full rounded-2xl bg-panel p-7 ring-1 ring-ink/10 transition duration-300 hover:ring-ink/15";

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

      {/* ---------- Hero: reduziert, Vorschau als Visual ---------- */}
      <section className="relative overflow-hidden">
        <div className="hero-glow pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="shell relative pt-16 pb-20 sm:pt-24">
          <Reveal>
            <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
              <h1 className="font-display t-hero font-medium text-ink">
                Alle Plattformen.
                <br />
                Eine Ansicht.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
                Myulo sammelt Projekte von freelancermap, GULP, Malt &amp; Co.
                in einer Ansicht – mit Score und Begründung gegen dein Profil
                und einem Bewerbungsentwurf dazu. Du gibst frei.
              </p>
              <div id="warteliste" className="mt-9 flex w-full scroll-mt-28 justify-center">
                <WaitlistForm variant="hero" />
              </div>
              <p className="mt-4 text-sm text-fog">
                Aktuell ist die Warteliste offen. Kein Massenversand.
              </p>
            </div>
          </Reveal>

          {/* Plattform-Logos unter dem Hero-Formular */}
          <Reveal delay={120}>
            <div className="mt-14 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
              {partners.map((p) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={p.name}
                  src={p.src}
                  alt={p.name}
                  className={`${p.className} partner-logo`}
                />
              ))}
            </div>
          </Reveal>

          {/* Produkt-Vorschau */}
          <Reveal delay={150} className="mt-16 sm:mt-20">
            <div className="relative mx-auto max-w-5xl">
              <DashboardPreview />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-night to-transparent"
                aria-hidden="true"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- App-Abschnitt ---------- */}
      <AppShowcase />

      {/* ---------- Live-Demo: Match-Score mit Claude ---------- */}
      <Reveal>
        <MatchDemo />
      </Reveal>

      {/* ---------- Für wen ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Gebaut für Freelancer wie diese.</h2>
            <p className={leadClass}>
              Erfahrene Spezialisten, die ihre Zeit nicht in fünf
              Plattform-Tabs verlieren wollen – sondern in einer Ansicht
              sehen, was wirklich zu ihnen passt.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {people.map((person, i) => (
              <Reveal key={person.role} delay={i * 100} className="h-full">
                <article className={cardClass}>
                  <h3 className="font-display text-lg font-medium text-ink">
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
      <section className="shell grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>Profil aus CV oder Link.</h2>
          <p className="mt-6 text-lg leading-relaxed text-mist">
            Statt Formulare auszufüllen, fügst du deinen CV oder einen
            Profil-Link ein. Die KI liest Skills, Sätze und Erfahrung heraus
            und erstellt daraus dein Profil. Du prüfst es und passt es an.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-block rounded-full bg-ink text-night hover:bg-ink/85 px-6 py-3 font-medium transition"
          >
            So sieht die Web-App aus
          </Link>
        </Reveal>
        <Reveal delay={120}>
          {/* Mini-UI: Profil-Import, als Produktfläche gebaut */}
          <div
            aria-hidden="true"
            className="overflow-hidden rounded-2xl bg-panel ring-1 ring-ink/10"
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
                    <span className="block text-xs text-fog">
                      Skills, Sätze und Erfahrung erkannt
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
                <span className="min-w-0 flex-1 truncate rounded-lg bg-ink/[0.04] px-3.5 py-2.5 text-sm text-ink/40 ring-1 ring-ink/[0.06]">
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
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Ein Profil für alle Plattformen.</h2>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
              Dein Master-Profil pflegst du an einer Stelle. Ziel ist, dass
              Änderungen an Satz, Skills oder Verfügbarkeit in deine
              verbundenen Plattform-Profile übernommen werden – angepasst an
              die Felder und Formate der jeweiligen Plattform.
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
            <p className="mt-10 max-w-3xl text-base leading-relaxed text-fog">
              Ehrlich gesagt: Wo eine Plattform keinen direkten Zugang
              erlaubt, bereitet Myulo die Übertragung vor und du bestätigst
              sie selbst. Kein Scraping, keine Passwort-Weitergabe.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- So funktioniert's ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>So funktioniert&rsquo;s</h2>
        </Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 100}>
              <span className="font-display text-sm font-semibold tracking-widest text-fog">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display mt-3 text-xl font-medium text-ink">
                {step.title}
              </h3>
              <p className="mt-2.5 leading-relaxed text-mist">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Qualität ---------- */}
      <section className="border-y border-ink/[0.06] bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Qualität statt Masse.</h2>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
              Keine Massenbewerbungen: maximal{" "}
              <strong className="font-semibold text-ink">5</strong> am Tag,
              nur Projekte über deiner Score-Schwelle, und jeder Entwurf
              entsteht aus den Details der konkreten Ausschreibung – nicht
              aus Textbausteinen.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Preise ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <h2 className={headingClass}>Preise</h2>
        </Reveal>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          <Reveal className="h-full">
            <div className={cardClass}>
              <h3 className="font-display text-lg font-medium text-ink">Free</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight text-ink">
                0&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-fog">für immer kostenlos</p>
              <p className="mt-5 leading-relaxed text-mist">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="h-full">
            <div className="card-shadow h-full rounded-2xl bg-ink p-7 text-night transition duration-300">
              <h3 className="font-display text-lg font-medium">Basis</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight">
                29&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-night/50">pro Monat</p>
              <p className="mt-5 leading-relaxed text-night/75">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe aus der Ausschreibung.
              </p>
            </div>
          </Reveal>
          <Reveal delay={200} className="h-full">
            <div className={cardClass}>
              <h3 className="font-display text-lg font-medium text-ink">Pro</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight text-ink">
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
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Fragen, ehrlich beantwortet</h2>
          </Reveal>
          <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={(i % 2) * 80}>
                <h3 className="font-display text-lg font-medium text-ink">
                  {f.q}
                </h3>
                <p className="mt-2.5 leading-relaxed text-mist">{f.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Warteliste unten ---------- */}
      <section className="shell py-20 sm:py-24">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h2 className={headingClass}>Auf die Warteliste.</h2>
            <p className="mt-5 text-lg leading-relaxed text-mist">
              Myulo ist noch nicht gestartet. Die Warteliste ist offen – wir
              melden uns per E-Mail, sobald die Beta startet.
            </p>
            <div className="mt-9 flex w-full justify-center">
              <WaitlistForm variant="hero" />
            </div>
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
