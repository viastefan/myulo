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

      <section className="mx-auto w-full max-w-6xl px-6 pt-12 pb-24">
        <h1 className="font-display max-w-3xl text-5xl leading-[1.05] font-black tracking-tight text-white sm:text-6xl">
          Sechs Plattformen. Eine Ansicht.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Du musst nicht mehr in sechs Postfächern suchen. Myulo liest die
          Projekt-Alerts aller großen Plattformen, bewertet jedes Projekt
          gegen dein Profil und zeigt dir nur die Treffer – an einem Ort.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {platformDetails.map((p) => (
            <article
              key={p.name}
              className="flex flex-col rounded-3xl bg-panel p-7 ring-1 ring-white/8"
            >
              <div className="flex items-center justify-between gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.src}
                  alt={p.name}
                  className={`${p.logoClass} brightness-0 invert opacity-80`}
                />
                <span className="rounded-full bg-white/8 px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white ring-1 ring-white/10">
                  Alert-Anbindung aktiv
                </span>
              </div>
              <p className="mt-5 flex-1 leading-relaxed text-mist">
                {p.description}
              </p>
              <p className="mt-5 flex items-center justify-between border-t border-white/8 pt-4 text-sm">
                <span className="text-fog">{p.volume}</span>
                <span className="font-medium text-fog">API-Anbindung folgt</span>
              </p>
            </article>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-panel p-7 ring-1 ring-white/8 sm:p-8">
          <h2 className="font-display text-2xl font-extrabold text-white">
            Wie die Verbindung funktioniert
          </h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-mist">
            Ehrlich und ohne Tricks: Du richtest bei jeder Plattform deinen
            normalen Projekt-Alert ein und leitest die Alert-Mails an deine
            persönliche Myulo-Adresse weiter. Myulo liest daraus die Projekte
            – kein Scraping, keine Passwort-Weitergabe, keine Umgehung von
            Plattform-Regeln. Wo Plattformen später offizielle
            API-Schnittstellen öffnen, stellen wir die Verbindung automatisch
            darauf um.
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
