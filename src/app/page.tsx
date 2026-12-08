import WaitlistForm from "@/components/WaitlistForm";
import DashboardPreview from "@/components/DashboardPreview";

const platforms = ["GULP", "freelancermap", "Malt", "freelance.de", "Upwork", "Fiverr"];

const partners = [
  { name: "GULP", src: "/logos/gulp.svg", className: "h-16 w-auto" },
  { name: "freelancermap", src: "/logos/freelancermap.svg", className: "h-7 w-auto" },
  { name: "Malt", src: "/logos/malt.svg", className: "h-8 w-auto" },
  { name: "freelance.de", src: "/logos/freelance-de.svg", className: "h-9 w-auto" },
  { name: "Upwork", src: "/logos/upwork.svg", className: "h-8 w-auto" },
  { name: "Fiverr", src: "/logos/fiverr.svg", className: "h-[30px] w-auto" },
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
    <main className="min-h-screen">
      {/* Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-display text-2xl font-black tracking-tight text-petrol">
          Myulo
        </span>
        <a
          href="#warteliste"
          className="rounded-full bg-petrol px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-petrol-dark"
        >
          Auf die Warteliste
        </a>
      </header>

      {/* Hero */}
      <section className="mx-auto w-full max-w-6xl px-6 pt-16 pb-24 sm:pt-24">
        <h1 className="font-display max-w-3xl text-5xl leading-[1.02] font-black tracking-tight text-petrol sm:text-7xl">
          Alle Plattformen. Eine Ansicht.
        </h1>
        <p className="mt-8 max-w-2xl text-xl leading-relaxed text-ink/80">
          freelancermap, GULP, Malt &amp; Co. sind voll und unübersichtlich.
          Myulo ist der eine ruhige Bildschirm für alles: deine Matches,
          deine Bewerbungen, dein Profil.
        </p>
        <div className="mt-10">
          <WaitlistForm />
        </div>
        <p className="mt-4 text-sm text-ink/50">
          Geschlossene Beta. Keine Massenbewerbungen – versprochen.
        </p>
        <div className="mt-16 sm:mt-20">
          <DashboardPreview />
        </div>
      </section>

      {/* Partner-Plattformen */}
      <section className="border-y border-petrol/10">
        <div className="mx-auto w-full max-w-6xl px-6 py-14">
          <h2 className="font-display text-center text-2xl font-extrabold tracking-tight text-petrol sm:text-3xl">
            Alle großen Freelancer-Plattformen. Ein Profil.
          </h2>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-12 gap-y-8">
            {partners.map((p) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={p.name} src={p.src} alt={p.name} className={p.className} />
            ))}
          </div>
        </div>
      </section>

      {/* Profil in 60 Sekunden */}
      <section className="bg-cream">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 py-24 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 className="font-display text-4xl font-black tracking-tight text-petrol sm:text-5xl">
              Dein Profil in 60 Sekunden.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-ink/80">
              Profil anlegen nervt – deshalb macht es die KI. CV hochladen oder
              Profil-Link einfügen: Myulo liest Skills, Sätze und Erfahrung
              heraus und baut dein Profil. Du bestätigst nur noch.
            </p>
            <a
              href="#warteliste"
              className="mt-8 inline-block rounded-full bg-petrol px-6 py-3 font-semibold text-white transition hover:bg-petrol-dark"
            >
              Profil per KI erstellen
            </a>
          </div>
          <div className="rounded-3xl border-2 border-dashed border-petrol/30 bg-beige p-8">
            <div className="flex h-40 flex-col items-center justify-center rounded-2xl bg-white/70 px-6 text-center">
              <p className="font-display text-lg font-bold text-petrol">
                CV hier ablegen
              </p>
              <p className="mt-1 text-sm text-ink/60">
                PDF oder Word – die KI liest den Rest.
              </p>
            </div>
            <div className="mt-4 flex gap-3">
              <span className="w-full rounded-xl border border-petrol/25 bg-white px-4 py-3 text-base text-ink/40">
                Oder Profil-Link einfügen …
              </span>
              <a
                href="#warteliste"
                className="shrink-0 rounded-xl bg-mint px-5 py-3 font-semibold text-petrol-dark transition hover:brightness-95"
              >
                Los
              </a>
            </div>
            <p className="mt-4 text-sm text-ink/50">
              Kein Formular mit 40 Feldern. Ein Upload genügt.
            </p>
          </div>
        </div>
      </section>

      {/* Ein Profil. Alle Plattformen. */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-petrol sm:text-5xl">
          Einmal pflegen. Überall synchron.
        </h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink/80">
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
              className="rounded-full bg-petrol px-5 py-2.5 font-display text-base font-bold text-white"
            >
              {p}
            </span>
          ))}
        </div>
        <p className="mt-10 max-w-3xl rounded-2xl bg-petrol/10 px-6 py-5 text-base leading-relaxed text-petrol">
          Ehrlich gesagt: Wo eine Plattform keinen direkten Zugang erlaubt,
          bereitet Myulo alles vor und du bestätigst mit einem Klick. Kein
          Scraping, keine Tricks – deine Accounts bleiben sicher.
        </p>
      </section>

      {/* So funktioniert's */}
      <section className="bg-petrol text-white">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-black tracking-tight sm:text-5xl">
            So funktioniert&rsquo;s
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((step, i) => (
              <div key={step.title}>
                <span className="font-display text-6xl font-black text-mint">
                  {i + 1}
                </span>
                <h3 className="font-display mt-4 text-2xl font-extrabold">
                  {step.title}
                </h3>
                <p className="mt-3 leading-relaxed text-white/80">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Qualität */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight text-petrol sm:text-5xl">
          Weniger bewerben. Mehr gewinnen.
        </h2>
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-ink/80">
          Keine Massenbewerbungen. Maximal 5 am Tag, nur Projekte über deiner
          Pass-Schwelle – mit echten Details aus der Ausschreibung statt
          Textbausteinen. Denn wenn alle mit generischen KI-Texten auf alles
          schießen, gewinnt am Ende keiner. Wir machen das Gegenteil.
        </p>
      </section>

      {/* Preise */}
      <section className="bg-cream">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display text-4xl font-black tracking-tight text-petrol sm:text-5xl">
            Preise
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-white p-8">
              <h3 className="font-display text-xl font-extrabold text-petrol">Free</h3>
              <p className="font-display mt-4 text-5xl font-black text-ink">
                0&nbsp;€
              </p>
              <p className="mt-1 text-sm text-ink/50">für immer kostenlos</p>
              <p className="mt-5 leading-relaxed text-ink/80">
                Projekt-Alerts von 1 Plattform, Matching-Score inklusive.
              </p>
            </div>
            <div className="rounded-3xl bg-petrol p-8 text-white">
              <h3 className="font-display text-xl font-extrabold text-mint">Basis</h3>
              <p className="font-display mt-4 text-5xl font-black">
                29&nbsp;€
              </p>
              <p className="mt-1 text-sm text-white/60">pro Monat</p>
              <p className="mt-5 leading-relaxed text-white/85">
                Alle Plattformen, Matching mit Begründung und
                Bewerbungsentwürfe. Ein gewonnener Projekttag zahlt den Monat
                mehrfach.
              </p>
            </div>
            <div className="rounded-3xl bg-white p-8">
              <h3 className="font-display text-xl font-extrabold text-petrol">Pro</h3>
              <p className="font-display mt-4 text-5xl font-black text-ink">
                59&nbsp;€
              </p>
              <p className="mt-1 text-sm text-ink/50">pro Monat</p>
              <p className="mt-5 leading-relaxed text-ink/80">
                Alles aus Basis, dazu priorisierte Matches, mehr Volumen und
                Follow-up-Automatisierung.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-6xl px-6 py-24">
        <h2 className="font-display text-4xl font-black tracking-tight text-petrol sm:text-5xl">
          Fragen, ehrlich beantwortet
        </h2>
        <div className="mt-12 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-display text-xl font-extrabold text-ink">{f.q}</h3>
              <p className="mt-3 leading-relaxed text-ink/80">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Warteliste */}
      <section id="warteliste" className="bg-petrol text-white">
        <div className="mx-auto w-full max-w-6xl px-6 py-24">
          <h2 className="font-display max-w-2xl text-4xl font-black tracking-tight sm:text-5xl">
            Auf die Warteliste.
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">
            Myulo startet als geschlossene Beta mit wenigen Plätzen. Trag
            dich ein – wir melden uns per E-Mail, sobald deiner frei wird.
          </p>
          <div className="mt-10">
            <WaitlistForm variant="dark" />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 py-10 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between">
        <p>Myulo – ein Projekt von forma.si</p>
        <div className="flex gap-6">
          <a href="https://forma-si.de" className="font-medium text-petrol hover:underline">
            forma-si.de
          </a>
          <a
            href="https://www.instagram.com/howclaudeai/"
            className="font-medium text-petrol hover:underline"
          >
            Instagram @howclaudeai
          </a>
        </div>
      </footer>
    </main>
  );
}
