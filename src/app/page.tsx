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
    title: "Profil per KI erstellen",
    text: "In 60 Sekunden aus CV oder Profil-Link. Daraus entsteht dein Master-Profil – und wird in alle deine Plattform-Accounts eingespielt.",
  },
  {
    title: "Passende Projekte erhalten",
    text: "Jeden Tag neue Projekte mit Score und Begründung, warum sie zu dir passen – und warum nicht.",
  },
  {
    title: "Bewerbung freigeben",
    text: "Myulo schreibt den Entwurf mit echten Details aus der Ausschreibung. Du prüfst ihn und gibst mit einem Klick frei.",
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
    a: "Die KI baut aus deinem CV oder Profil-Link ein Master-Profil und überträgt es in deine Accounts – angepasst an Felder, Formate und Ton jeder Plattform. Änderst du etwas, bleiben alle Profile synchron. Wo eine Plattform keinen direkten Zugang erlaubt, bereitet Myulo alles vor und du bestätigst mit einem Klick.",
  },
  {
    q: "Für wen ist Myulo gemacht?",
    a: "Für erfahrene Freelancer in IT und Design im DACH-Raum, die auf mehreren Plattformen aktiv sind und ihre begrenzten Bewerbungen für die richtigen Projekte einsetzen wollen – statt für alle.",
  },
];

const headingClass = "font-display t-h2 max-w-2xl font-medium text-white";
const leadClass = "mt-5 max-w-2xl text-lg leading-relaxed text-mist";
const cardClass =
  "h-full rounded-2xl bg-panel p-7 ring-1 ring-white/10 transition duration-300 hover:ring-white/20";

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
              <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-medium text-mist ring-1 ring-white/10">
                <span className="h-1.5 w-1.5 rounded-full bg-steel" />
                Geschlossene Beta – jetzt Plätze sichern
              </span>
              <h1 className="font-display t-hero mt-7 font-medium text-white">
                Alle Plattformen.
                <br />
                Eine Ansicht.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-mist">
                freelancermap, GULP, Malt &amp; Co. sind voll und
                unübersichtlich. Myulo ist der eine ruhige Bildschirm für
                alles: deine Matches, deine Bewerbungen, dein Profil.
              </p>
              <div id="warteliste" className="mt-9 flex w-full scroll-mt-28 justify-center">
                <WaitlistForm variant="hero" />
              </div>
              <p className="mt-4 text-sm text-fog">
                Keine Massenbewerbungen – versprochen.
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
                  className={`${p.className} brightness-0 invert opacity-40`}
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
      <section className="border-y border-white/[0.06] bg-panel">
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
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] ring-1 ring-white/10">
                    <CheckIcon className="w-4.5 text-white" />
                  </span>
                  <h3 className="font-display mt-5 text-lg font-medium text-white">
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

      {/* ---------- Profil in 60 Sekunden ---------- */}
      <section className="shell grid gap-12 py-20 sm:py-24 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 className={headingClass}>Dein Profil in 60 Sekunden.</h2>
          <p className="mt-6 text-lg leading-relaxed text-mist">
            Profil anlegen nervt – deshalb macht es die KI. CV hochladen oder
            Profil-Link einfügen: Myulo liest Skills, Sätze und Erfahrung
            heraus und baut dein Profil. Du bestätigst nur noch.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-block rounded-full bg-marine text-white hover:bg-marine-2 px-6 py-3 font-medium transition"
          >
            Profil per KI erstellen
          </Link>
        </Reveal>
        <Reveal delay={120}>
          {/* Mini-UI: Profil-Import, als Produktfläche gebaut */}
          <div
            aria-hidden="true"
            className="overflow-hidden rounded-2xl bg-panel ring-1 ring-white/10"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] bg-panel-2 px-5 py-3.5">
              <span className="text-sm font-medium text-white">
                Profil-Import
              </span>
              <span className="rounded-full bg-steel/10 px-2.5 py-1 text-xs font-medium text-steel ring-1 ring-steel/25">
                Fertig in 48 Sek.
              </span>
            </div>
            <div className="px-5 py-5">
              <div className="flex items-center justify-between gap-4 rounded-xl bg-white/[0.04] px-4 py-3 ring-1 ring-white/[0.06]">
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/[0.06] text-[11px] font-semibold text-white ring-1 ring-white/10">
                    PDF
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-white">
                      Lebenslauf.pdf
                    </span>
                    <span className="block text-xs text-fog">
                      Skills, Sätze und Erfahrung erkannt
                    </span>
                  </span>
                </span>
                <CheckIcon className="w-5 shrink-0 text-steel" />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["React · 6 J.", "TypeScript · 5 J.", "Next.js · 4 J.", "Node.js · 5 J.", "Remote", "Start: Januar"].map(
                  (chip) => (
                    <span
                      key={chip}
                      className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-white/10"
                    >
                      {chip}
                    </span>
                  ),
                )}
              </div>
              <div className="mt-5 flex items-center gap-3 border-t border-white/[0.06] pt-4">
                <span className="min-w-0 flex-1 truncate rounded-lg bg-white/[0.04] px-3.5 py-2.5 text-sm text-white/40 ring-1 ring-white/[0.06]">
                  Oder Profil-Link einfügen …
                </span>
                <span className="shrink-0 rounded-lg bg-marine px-4 py-2.5 text-sm font-medium text-white">
                  Profil erstellen
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ---------- Ein Profil. Alle Plattformen. ---------- */}
      <section className="border-y border-white/[0.06] bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Einmal pflegen. Überall synchron.</h2>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
              Die KI erstellt aus deinem CV oder Profil-Link ein Master-Profil
              und spielt es in alle deine Accounts ein – jeweils angepasst an
              Felder, Formate und Ton der Plattform. Du pflegst dein Profil
              nur noch an einer Stelle: Änderst du Satz, Skills oder
              Verfügbarkeit, zieht Myulo die Änderung in jedem verbundenen
              Profil nach.
            </p>
            <div className="mt-10 flex flex-wrap gap-2.5">
              {platforms.map((p) => (
                <span
                  key={p}
                  className="font-display rounded-full bg-panel-2 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/10 transition hover:ring-white/25"
                >
                  {p}
                </span>
              ))}
            </div>
            <p className="mt-10 max-w-3xl rounded-2xl bg-night px-6 py-5 text-base leading-relaxed text-mist ring-1 ring-white/[0.08]">
              Ehrlich gesagt: Wo eine Plattform keinen direkten Zugang
              erlaubt, bereitet Myulo alles vor und du bestätigst mit einem
              Klick. Kein Scraping, keine Tricks – deine Accounts bleiben
              sicher.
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
              <h3 className="font-display mt-3 text-xl font-medium text-white">
                {step.title}
              </h3>
              <p className="mt-2.5 leading-relaxed text-mist">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Qualität ---------- */}
      <section className="border-y border-white/[0.06] bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Weniger bewerben. Mehr gewinnen.</h2>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
              Keine Massenbewerbungen. Maximal{" "}
              <strong className="font-semibold text-white">5</strong> am Tag,
              nur Projekte über deiner Pass-Schwelle – mit echten Details aus
              der Ausschreibung statt Textbausteinen. Denn wenn alle mit
              generischen KI-Texten auf alles schießen, gewinnt am Ende
              keiner. Wir machen das Gegenteil.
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
              <h3 className="font-display text-lg font-medium text-white">Free</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight text-white">
                0&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-fog">für immer kostenlos</p>
              <p className="mt-5 leading-relaxed text-mist">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="h-full">
            <div className="h-full rounded-2xl bg-white p-7 text-night transition duration-300 hover:ring-4 hover:ring-white/10">
              <h3 className="font-display text-lg font-medium">Basis</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight">
                29&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-night/50">pro Monat</p>
              <p className="mt-5 leading-relaxed text-night/75">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe. Ein gewonnener Projekttag zahlt den Monat
                mehrfach.
              </p>
            </div>
          </Reveal>
          <Reveal delay={200} className="h-full">
            <div className={cardClass}>
              <h3 className="font-display text-lg font-medium text-white">Pro</h3>
              <p className="font-display mt-4 text-5xl font-semibold tracking-tight text-white">
                59&nbsp;€
              </p>
              <p className="mt-1.5 text-sm text-fog">pro Monat</p>
              <p className="mt-5 leading-relaxed text-mist">
                Alles aus Basis, dazu priorisierte Matches, mehr Volumen und
                Follow-up-Automatisierung.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="border-y border-white/[0.06] bg-panel">
        <div className="shell py-20 sm:py-24">
          <Reveal>
            <h2 className={headingClass}>Fragen, ehrlich beantwortet</h2>
          </Reveal>
          <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={(i % 2) * 80}>
                <h3 className="font-display text-lg font-medium text-white">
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
              Myulo startet als geschlossene Beta mit wenigen Plätzen. Trag
              dich ein – wir melden uns per E-Mail, sobald deiner frei wird.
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
