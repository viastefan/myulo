import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Plattformen – Myulo",
  description:
    "Myulo verbindet GULP, freelancermap, Malt, freelance.de, Upwork und Fiverr in einer Ansicht.",
};

const platformDetails = [
  {
    name: "GULP",
    src: "/logos/gulp.svg",
    logoClass: "h-12 w-auto",
    description:
      "IT-Projekte großer Unternehmen, vermittelt über Randstad Professional. Oft lange Laufzeiten von 6 bis 12 Monaten und viele Starts zum Quartalsbeginn.",
    volume: "ca. 40 neue Projekte pro Tag",
  },
  {
    name: "freelancermap",
    src: "/logos/freelancermap.svg",
    logoClass: "h-6 w-auto",
    description:
      "Die größte Projektbörse im DACH-Raum. Sehr viele Ausschreibungen – umso wichtiger ist ein Score, der die wenigen passenden herausfiltert.",
    volume: "ca. 120 neue Projekte pro Tag",
  },
  {
    name: "Malt",
    src: "/logos/malt.svg",
    logoClass: "h-7 w-auto",
    description:
      "Europäische Plattform mit direktem Kundenkontakt. Stark bei Design, Entwicklung und Marketing – Aufträge kommen oft als direkte Anfrage.",
    volume: "ca. 25 neue Anfragen pro Tag",
  },
  {
    name: "freelance.de",
    src: "/logos/freelance-de.svg",
    logoClass: "h-8 w-auto",
    description:
      "Deutsche Projektbörse mit vielen Mittelstands-Projekten. Dein Profil wird hier aus deinem Master-Profil gespeist – inklusive aller Änderungen.",
    volume: "ca. 60 neue Projekte pro Tag",
  },
  {
    name: "Upwork",
    src: "/logos/upwork.svg",
    logoClass: "h-7 w-auto",
    description:
      "Die internationale Plattform. Myulo filtert den weltweiten Strom auf DACH-Kunden, Remote-Projekte und deine Skills herunter.",
    volume: "international, auf DACH gefiltert",
  },
  {
    name: "Fiverr",
    src: "/logos/fiverr.svg",
    logoClass: "h-[24px] w-auto",
    description:
      "Hier fragen Kunden gezielt Leistungen an statt Projekte auszuschreiben. Myulo zeigt dir passende Briefings in derselben Ansicht.",
    volume: "Briefings statt Ausschreibungen",
  },
];

export default function PlattformenPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-24">
        <h1 className="font-display t-page max-w-3xl font-medium text-ink">
          Sechs Plattformen. Eine Ansicht.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Statt in sechs Postfächern zu suchen: Myulo wird die Projekte
          dieser Plattformen in einer Ansicht sammeln und gegen dein Profil
          bewerten. Aktuell ist die Warteliste offen.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {platformDetails.map((p) => (
            <article
              key={p.name}
              className="flex flex-col rounded-2xl bg-panel p-7 ring-1 ring-ink/10"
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
                  Anbindung über Projekt-Alerts
                </span>
              </div>
              <p className="mt-5 flex-1 leading-relaxed text-mist">
                {p.description}
              </p>
              <p className="mt-5 flex items-center justify-between border-t border-ink/8 pt-4 text-sm">
                <span className="text-fog">{p.volume}</span>
                <span className="font-medium text-fog">API-Anbindung folgt</span>
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-2xl bg-panel p-7 ring-1 ring-ink/10 sm:p-8">
          <h2 className="font-display text-2xl font-medium text-ink">
            Wie die Verbindung funktioniert
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-mist">
            Ehrlich und ohne Tricks: Zum Start richtest du bei jeder
            Plattform deinen normalen Projekt-Alert ein und leitest die
            Alert-Mails an deine persönliche Myulo-Adresse weiter. Daraus
            liest Myulo die Projekte – kein Scraping, keine
            Passwort-Weitergabe, keine Umgehung von Plattform-Regeln. Wenn
            Plattformen offizielle API-Schnittstellen öffnen, stellen wir
            die Verbindung darauf um.
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
