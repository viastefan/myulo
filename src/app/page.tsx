import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import DashboardPreview from "@/components/DashboardPreview";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Reveal from "@/components/Reveal";
import {
  ScribbleUnderline,
  ScribbleArrow,
  ScribbleCircle,
  ScribbleStar,
  ScribbleCheck,
} from "@/components/Scribbles";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const partners = [
  { name: "GULP", src: "/logos/gulp.svg", className: "h-9 w-auto" },
  { name: "freelancermap", src: "/logos/freelancermap.svg", className: "h-[18px] w-auto" },
  { name: "Malt", src: "/logos/malt.svg", className: "h-5 w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de.svg", className: "h-6 w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", className: "h-5 w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", className: "h-[19px] w-auto" },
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

const headingClass =
  "font-display max-w-2xl text-4xl font-medium leading-[1.12] tracking-tight text-white sm:text-5xl";

export default function Home() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      {/* ---------- Hero: maximal reduziert ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-14 pb-16 sm:pt-20">
        <Reveal>
          <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
            <div>
              <h1 className="font-display text-[44px] leading-[1.08] font-medium tracking-tight text-white sm:text-6xl lg:text-[64px]">
                Alle Plattformen.
                <br />
                <span className="relative inline-block pb-3">
                  Eine Ansicht.
                  <ScribbleUnderline className="absolute bottom-0 left-0 w-full text-sand" />
                </span>
              </h1>
              <p className="mt-7 max-w-lg text-lg leading-loose text-mist">
                freelancermap, GULP, Malt &amp; Co. sind voll und
                unübersichtlich. Myulo ist der eine ruhige Bildschirm für
                alles: deine Matches, deine Bewerbungen, dein Profil.
              </p>

              <div id="warteliste" className="relative mt-11 scroll-mt-28">
                <ScribbleArrow className="absolute -top-[74px] right-3 hidden w-14 -scale-x-100 rotate-[128deg] text-sand sm:block" />
                <WaitlistForm variant="hero" />
              </div>
              <p className="mt-4 text-sm text-fog">
                Geschlossene Beta. Keine Massenbewerbungen – versprochen.
              </p>
            </div>

            <div className="relative mx-auto w-full max-w-[420px]">
              <ScribbleCircle className="absolute -top-10 -right-4 w-36 text-sand/45 rotate-12 sm:-right-10 sm:w-44" />
              <ScribbleStar className="absolute top-24 -left-3 w-8 text-sand sm:-left-8" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/happy-customer.png"
                alt="Lachender Freelancer mit Laptop – freigestellt"
                className="animate-float-y relative w-full"
                loading="eager"
              />
              <div className="absolute bottom-10 -left-2 flex -rotate-3 items-center gap-2 rounded-2xl bg-panel-2/90 px-4 py-2.5 ring-1 ring-white/12 backdrop-blur sm:-left-8">
                <ScribbleCheck className="w-6 shrink-0 text-sand" />
                <p className="text-sm font-medium text-white">
                  3 neue Matches heute
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Plattform-Logos, klein unter dem Hero */}
        <Reveal delay={150}>
          <div className="mt-16 flex flex-wrap items-center justify-center gap-x-10 gap-y-5 border-t border-white/5 pt-9 sm:mt-20">
            {partners.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.name}
                src={p.src}
                alt={p.name}
                className={`${p.className} brightness-0 invert opacity-45`}
              />
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- Dashboard-Vorschau ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-8 pb-24">
        <Reveal>
          <h2 className={headingClass}>
            So sieht{" "}
            <span className="relative inline-block pb-2">
              deine Ansicht
              <ScribbleUnderline className="absolute bottom-0 left-0 w-full text-sand" />
            </span>{" "}
            aus.
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-loose text-mist">
            Statt fünf Plattform-Tabs: eine Liste mit den wenigen Projekten,
            die wirklich zu dir passen – mit Score, Begründung und fertigem
            Bewerbungsentwurf.
          </p>
        </Reveal>
        <Reveal delay={120} className="mt-12">
          <DashboardPreview />
        </Reveal>
      </section>

      {/* ---------- Für wen (ohne Fotos) ---------- */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className={headingClass}>Gebaut für Freelancer wie diese.</h2>
            <p className="mt-5 max-w-2xl text-lg leading-loose text-mist">
              Erfahrene Spezialisten, die ihre Zeit nicht in fünf
              Plattform-Tabs verlieren wollen – sondern in einer Ansicht
              sehen, was wirklich zu ihnen passt.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {people.map((person, i) => (
              <Reveal key={person.role} delay={i * 120}>
                <article className="h-full rounded-3xl bg-panel-2 p-7 ring-1 ring-white/8 transition duration-300 hover:-translate-y-1 hover:ring-sand/40">
                  <ScribbleCheck className="w-8 text-sand" />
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
      <section className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <h2 className={headingClass}>Dein Profil in 60 Sekunden.</h2>
          <p className="mt-6 text-lg leading-loose text-mist">
            Profil anlegen nervt – deshalb macht es die KI. CV hochladen oder
            Profil-Link einfügen: Myulo liest Skills, Sätze und Erfahrung
            heraus und baut dein Profil. Du bestätigst nur noch.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-medium text-night transition hover:bg-sand"
          >
            Profil per KI erstellen
          </Link>
        </Reveal>
        <Reveal delay={120}>
          <div className="relative rounded-3xl border-2 border-dashed border-white/15 bg-panel p-8">
            <ScribbleArrow className="absolute -top-12 -left-6 hidden w-14 rotate-[160deg] text-sand lg:block" />
            <div className="flex h-40 flex-col items-center justify-center rounded-2xl bg-white/4 px-6 text-center ring-1 ring-white/8">
              <p className="font-display text-lg font-medium text-white">
                CV hier ablegen
              </p>
              <p className="mt-1 text-sm text-fog">
                PDF oder Word – die KI liest den Rest.
              </p>
            </div>
            <div className="mt-4 flex gap-3">
              <span className="w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-base text-white/35">
                Oder Profil-Link einfügen …
              </span>
              <Link
                href="/login"
                className="shrink-0 rounded-xl bg-white px-5 py-3 font-medium text-night transition hover:bg-sand"
              >
                Los
              </Link>
            </div>
            <p className="mt-4 text-sm text-fog">
              Kein Formular mit 40 Feldern. Ein Upload genügt.
            </p>
          </div>
        </Reveal>
      </section>

      {/* ---------- Ein Profil. Alle Plattformen. ---------- */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className={headingClass}>Einmal pflegen. Überall synchron.</h2>
            <p className="mt-6 max-w-3xl text-lg leading-loose text-mist">
              Die KI erstellt aus deinem CV oder Profil-Link ein Master-Profil
              und spielt es in alle deine Accounts ein – jeweils angepasst an
              Felder, Formate und Ton der Plattform. Du pflegst dein Profil
              nur noch an einer Stelle: Änderst du Satz, Skills oder
              Verfügbarkeit, zieht Myulo die Änderung in jedem verbundenen
              Profil nach.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              {platforms.map((p) => (
                <span
                  key={p}
                  className="font-display rounded-full bg-panel-2 px-5 py-2.5 text-base font-medium text-white ring-1 ring-white/10 transition hover:ring-sand/40"
                >
                  {p}
                </span>
              ))}
            </div>
            <p className="mt-10 max-w-3xl rounded-2xl bg-night px-6 py-5 text-base leading-relaxed text-mist ring-1 ring-white/8">
              Ehrlich gesagt: Wo eine Plattform keinen direkten Zugang
              erlaubt, bereitet Myulo alles vor und du bestätigst mit einem
              Klick. Kein Scraping, keine Tricks – deine Accounts bleiben
              sicher.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- So funktioniert's ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal>
          <h2 className={headingClass}>So funktioniert&rsquo;s</h2>
        </Reveal>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={i * 120}>
              <span className="font-display text-5xl font-semibold text-sand/70">
                {i + 1}
              </span>
              <h3 className="font-display mt-4 text-2xl font-medium text-white">
                {step.title}
              </h3>
              <p className="mt-3 leading-relaxed text-mist">{step.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Qualität ---------- */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className={headingClass}>
              Weniger bewerben. Mehr gewinnen.
            </h2>
            <p className="mt-6 max-w-3xl text-lg leading-loose text-mist">
              Keine Massenbewerbungen. Maximal{" "}
              <span className="relative inline-flex items-center justify-center px-1.5 font-medium text-white">
                5
                <ScribbleCircle className="absolute w-[2.4em] text-sand" />
              </span>{" "}
              am Tag, nur Projekte über deiner Pass-Schwelle – mit echten
              Details aus der Ausschreibung statt Textbausteinen. Denn wenn
              alle mit generischen KI-Texten auf alles schießen, gewinnt am
              Ende keiner. Wir machen das Gegenteil.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- Preise ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal>
          <h2 className={headingClass}>Preise</h2>
        </Reveal>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          <Reveal>
            <div className="h-full rounded-3xl bg-panel p-8 ring-1 ring-white/8 transition duration-300 hover:-translate-y-1">
              <h3 className="font-display text-xl font-medium text-white">Free</h3>
              <p className="font-display mt-4 text-5xl font-semibold text-white">
                0&nbsp;€
              </p>
              <p className="mt-1 text-sm text-fog">für immer kostenlos</p>
              <p className="mt-5 leading-relaxed text-mist">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="h-full rounded-3xl bg-white p-8 text-night transition duration-300 hover:-translate-y-1">
              <h3 className="font-display text-xl font-medium">Basis</h3>
              <p className="font-display mt-4 text-5xl font-semibold">29&nbsp;€</p>
              <p className="mt-1 text-sm text-night/50">pro Monat</p>
              <p className="mt-5 leading-relaxed text-night/75">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe. Ein gewonnener Projekttag zahlt den Monat
                mehrfach.
              </p>
            </div>
          </Reveal>
          <Reveal delay={240}>
            <div className="h-full rounded-3xl bg-panel p-8 ring-1 ring-white/8 transition duration-300 hover:-translate-y-1">
              <h3 className="font-display text-xl font-medium text-white">Pro</h3>
              <p className="font-display mt-4 text-5xl font-semibold text-white">
                59&nbsp;€
              </p>
              <p className="mt-1 text-sm text-fog">pro Monat</p>
              <p className="mt-5 leading-relaxed text-mist">
                Alles aus Basis, dazu priorisierte Matches, mehr Volumen und
                Follow-up-Automatisierung.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <Reveal>
            <h2 className={headingClass}>Fragen, ehrlich beantwortet</h2>
          </Reveal>
          <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
            {faqs.map((f, i) => (
              <Reveal key={f.q} delay={(i % 2) * 100}>
                <h3 className="font-display text-xl font-medium text-white">
                  {f.q}
                </h3>
                <p className="mt-3 leading-relaxed text-mist">{f.a}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Warteliste unten ---------- */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <Reveal>
          <h2 className={headingClass}>Auf die Warteliste.</h2>
          <p className="mt-6 max-w-2xl text-lg leading-loose text-mist">
            Myulo startet als geschlossene Beta mit wenigen Plätzen. Trag
            dich ein – wir melden uns per E-Mail, sobald deiner frei wird.
          </p>
          <div className="relative mt-10">
            <ScribbleArrow className="absolute -top-[74px] left-40 hidden w-14 -scale-x-100 rotate-[128deg] text-sand sm:block" />
            <WaitlistForm variant="hero" />
          </div>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
