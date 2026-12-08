import Link from "next/link";
import WaitlistForm from "@/components/WaitlistForm";
import DashboardPreview from "@/components/DashboardPreview";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const partners = [
  { name: "GULP", src: "/logos/gulp.svg", className: "h-14 w-auto" },
  { name: "freelancermap", src: "/logos/freelancermap.svg", className: "h-6 w-auto" },
  { name: "Malt", src: "/logos/malt.svg", className: "h-7 w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de.svg", className: "h-8 w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", className: "h-7 w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", className: "h-[26px] w-auto" },
];

const heroPhoto =
  "https://images.pexels.com/photos/5749152/pexels-photo-5749152.jpeg?auto=compress&cs=tinysrgb&w=750";

const people = [
  {
    photo:
      "https://images.pexels.com/photos/16542148/pexels-photo-16542148/free-photo-of-smiling-woman-with-black-hair.jpeg?w=600",
    alt: "Porträt einer Frontend-Entwicklerin",
    role: "Frontend-Entwicklerin, München",
    focus: "Sucht React- und Next.js-Projekte, nur remote, Start ab Januar.",
  },
  {
    photo:
      "https://images.pexels.com/photos/3115024/pexels-photo-3115024.jpeg?auto=compress&cs=tinysrgb&dpr=1&w=500",
    alt: "Porträt eines UX-Designers",
    role: "UX-Designer, Berlin",
    focus: "Sucht Produkt-Design-Projekte in FinTech und SaaS, 3–6 Monate Laufzeit.",
  },
  {
    photo:
      "https://images.pexels.com/photos/6144059/pexels-photo-6144059.jpeg?auto=compress&cs=tinysrgb&w=600&loading=lazy",
    alt: "Porträt eines Backend-Entwicklers",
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

export default function Home() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-14 pb-20 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="font-display text-5xl leading-[1.02] font-black tracking-tight text-white sm:text-6xl">
              Alle Plattformen. Eine Ansicht.
            </h1>
            <p className="mt-7 text-xl leading-relaxed text-mist">
              freelancermap, GULP, Malt &amp; Co. sind voll und
              unübersichtlich. Myulo ist der eine ruhige Bildschirm für alles:
              deine Matches, deine Bewerbungen, dein Profil.
            </p>
            <div className="mt-9">
              <WaitlistForm />
            </div>
            <p className="mt-4 text-sm text-fog">
              Geschlossene Beta. Keine Massenbewerbungen – versprochen.
            </p>
          </div>
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={heroPhoto}
              alt="Freelancer an seinem Schreibtisch mit Laptop"
              className="aspect-[4/3] w-full rounded-3xl object-cover ring-1 ring-white/10"
              loading="eager"
            />
            <div className="absolute bottom-4 left-4 rounded-2xl bg-night/85 px-4 py-3 ring-1 ring-white/10 backdrop-blur">
              <p className="text-sm font-semibold text-white">
                3 neue Matches heute
              </p>
              <p className="text-xs text-mist">
                Bestes Projekt: 94 % – React, remote, Start Januar
              </p>
            </div>
          </div>
        </div>
        <div className="mt-16 sm:mt-20">
          <DashboardPreview />
        </div>
      </section>

      {/* Plattform-Logos */}
      <section className="border-y border-white/8">
        <div className="mx-auto w-full max-w-6xl px-6 py-14">
          <h2 className="font-display text-center text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Alle großen Freelancer-Plattformen. Ein Profil.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {partners.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={p.name}
                src={p.src}
                alt={p.name}
                className={`${p.className} brightness-0 invert opacity-60`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Für wen */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">
          Gebaut für Freelancer wie diese.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist">
          Erfahrene Spezialisten, die ihre Zeit nicht in fünf Plattform-Tabs
          verlieren wollen – sondern in einer Ansicht sehen, was wirklich zu
          ihnen passt.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {people.map((person) => (
            <article
              key={person.role}
              className="overflow-hidden rounded-3xl bg-panel ring-1 ring-white/8"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={person.photo}
                alt={person.alt}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="p-6">
                <h3 className="font-display text-lg font-extrabold text-white">
                  {person.role}
                </h3>
                <p className="mt-2 leading-relaxed text-mist">{person.focus}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Profil in 60 Sekunden */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
              Dein Profil in 60 Sekunden.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-mist">
              Profil anlegen nervt – deshalb macht es die KI. CV hochladen
              oder Profil-Link einfügen: Myulo liest Skills, Sätze und
              Erfahrung heraus und baut dein Profil. Du bestätigst nur noch.
            </p>
            <Link
              href="/login"
              className="mt-8 inline-block rounded-full bg-white px-6 py-3 font-semibold text-night transition hover:bg-white/85"
            >
              Profil per KI erstellen
            </Link>
          </div>
          <div className="rounded-3xl border-2 border-dashed border-white/15 bg-night p-8">
            <div className="flex h-40 flex-col items-center justify-center rounded-2xl bg-white/4 px-6 text-center ring-1 ring-white/8">
              <p className="font-display text-lg font-bold text-white">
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
                className="shrink-0 rounded-xl bg-white px-5 py-3 font-semibold text-night transition hover:bg-white/85"
              >
                Los
              </Link>
            </div>
            <p className="mt-4 text-sm text-fog">
              Kein Formular mit 40 Feldern. Ein Upload genügt.
            </p>
          </div>
        </div>
      </section>

      {/* Ein Profil. Alle Plattformen. */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">
          Einmal pflegen. Überall synchron.
        </h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          Die KI erstellt aus deinem CV oder Profil-Link ein Master-Profil
          und spielt es in alle deine Accounts ein – jeweils angepasst an
          Felder, Formate und Ton der Plattform. Du pflegst dein Profil nur
          noch an einer Stelle: Änderst du Satz, Skills oder Verfügbarkeit,
          zieht Myulo die Änderung in jedem verbundenen Profil nach.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          {platforms.map((p) => (
            <span
              key={p}
              className="font-display rounded-full bg-panel-2 px-5 py-2.5 text-base font-bold text-white ring-1 ring-white/10"
            >
              {p}
            </span>
          ))}
        </div>
        <p className="mt-10 max-w-3xl rounded-2xl bg-panel px-6 py-5 text-base leading-relaxed text-mist ring-1 ring-white/8">
          Ehrlich gesagt: Wo eine Plattform keinen direkten Zugang erlaubt,
          bereitet Myulo alles vor und du bestätigst mit einem Klick. Kein
          Scraping, keine Tricks – deine Accounts bleiben sicher.
        </p>
      </section>

      {/* So funktioniert's */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
            So funktioniert&rsquo;s
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.title}>
                <span className="font-display text-6xl font-black text-white/25">
                  {i + 1}
                </span>
                <h3 className="font-display mt-4 text-2xl font-extrabold text-white">
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-mist">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qualität */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">
          Weniger bewerben. Mehr gewinnen.
        </h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-mist">
          Keine Massenbewerbungen. Maximal 5 am Tag, nur Projekte über deiner
          Pass-Schwelle – mit echten Details aus der Ausschreibung statt
          Textbausteinen. Denn wenn alle mit generischen KI-Texten auf alles
          schießen, gewinnt am Ende keiner. Wir machen das Gegenteil.
        </p>
      </section>

      {/* Preise */}
      <section className="border-y border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
            Preise
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-panel-2 p-8 ring-1 ring-white/8">
              <h3 className="font-display text-xl font-extrabold text-white">Free</h3>
              <p className="font-display mt-4 text-5xl font-black text-white">
                0&nbsp;€
              </p>
              <p className="mt-1 text-sm text-fog">für immer kostenlos</p>
              <p className="mt-5 leading-relaxed text-mist">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-8 text-night">
              <h3 className="font-display text-xl font-extrabold">Basis</h3>
              <p className="font-display mt-4 text-5xl font-black">29&nbsp;€</p>
              <p className="mt-1 text-sm text-night/50">pro Monat</p>
              <p className="mt-5 leading-relaxed text-night/75">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe. Ein gewonnener Projekttag zahlt den Monat
                mehrfach.
              </p>
            </div>
            <div className="rounded-3xl bg-panel-2 p-8 ring-1 ring-white/8">
              <h3 className="font-display text-xl font-extrabold text-white">Pro</h3>
              <p className="font-display mt-4 text-5xl font-black text-white">
                59&nbsp;€
              </p>
              <p className="mt-1 text-sm text-fog">pro Monat</p>
              <p className="mt-5 leading-relaxed text-mist">
                Alles aus Basis, dazu priorisierte Matches, mehr Volumen und
                Follow-up-Automatisierung.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display text-4xl font-black tracking-tight text-white sm:text-5xl">
          Fragen, ehrlich beantwortet
        </h2>
        <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-display text-xl font-extrabold text-white">{f.q}</h3>
              <p className="mt-3 leading-relaxed text-mist">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Warteliste */}
      <section id="warteliste" className="border-t border-white/8 bg-panel">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-white sm:text-5xl">
            Auf die Warteliste.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
            Myulo startet als geschlossene Beta mit wenigen Plätzen. Trag
            dich ein – wir melden uns per E-Mail, sobald deiner frei wird.
          </p>
          <div className="mt-10">
            <WaitlistForm />
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
