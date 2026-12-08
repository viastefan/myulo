import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "FAQ – Myulo",
  description:
    "Ehrliche Antworten: Ist Myulo Spam? Woher kommen die Projekte? Muss ich jede Bewerbung freigeben?",
};

const faqs = [
  {
    q: "Ist das Spam?",
    a: "Nein. Myulo bewirbt dich nur auf konkrete, öffentlich ausgeschriebene Projekte – und nur, wenn der Score über deiner Schwelle liegt. Maximal 5 Bewerbungen am Tag, jede von dir freigegeben. Massenversand ohne Ausschreibungsbezug gibt es bei uns nicht. Genau deshalb funktioniert Myulo auch dann noch, wenn generische KI-Bewerbungen längst aussortiert werden.",
  },
  {
    q: "Woher kommen die Projekte?",
    a: "Aus den Projekt-Alerts, die du bei den Plattformen ohnehin abonniert hast. Du richtest bei GULP, freelancermap, Malt, freelance.de, Upwork oder Fiverr deinen normalen Alert ein und leitest die Mails an deine persönliche Myulo-Adresse weiter. Wir lesen keine Plattform-Websites aus und scrapen nicht.",
  },
  {
    q: "Ist das erlaubt?",
    a: "Ja – weil Myulo nur durch die Vordertür arbeitet: Wir werten ausschließlich die Projekt-Alerts aus deinem eigenen Postfach aus, und nur mit deiner ausdrücklichen Einwilligung, die du jederzeit widerrufen kannst. Wo es offizielle Schnittstellen gibt, nutzen wir die. Dein Profil gleichen wir nicht heimlich ab: Myulo bereitet alles vor, du bestätigst jeden Abgleich selbst mit einem Klick. Wir scrapen keine Plattformen und umgehen keine Zugänge – und ohne deine Freigabe geht keine Bewerbung raus.",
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
    q: "Was passiert, wenn alle Freelancer Myulo nutzen?",
    a: "Dann gewinnt nicht der Lauteste, sondern der Passendste. Myulo ist bewusst als Qualitätsfilter gebaut: harte Ausschlüsse, Mindest-Score und ein Tagesdeckel sorgen dafür, dass Auftraggeber wenige, dafür wirklich passende Bewerbungen bekommen. Das ist unser Verkaufsargument – auf beiden Seiten des Marktes.",
  },
  {
    q: "Für wen ist Myulo gemacht?",
    a: "Für erfahrene Freelancer in IT und Design im DACH-Raum, die auf mehreren Plattformen aktiv sind und ihre begrenzten Bewerbungen für die richtigen Projekte einsetzen wollen – statt für alle.",
  },
  {
    q: "Was kostet Myulo?",
    a: "Free ist für immer kostenlos (1 Plattform). Basis kostet 29 € im Monat für alle Plattformen inklusive Bewerbungsentwürfen, Pro 59 € mit priorisierten Matches und Follow-up-Automatisierung. Monatlich kündbar.",
  },
  {
    q: "Sind meine Daten bei Myulo sicher?",
    a: "Dein Passwort wird nur gehasht gespeichert, deine Profildaten liegen in einem privaten, nicht öffentlichen Speicher. Wir verkaufen keine Daten und geben nichts an Dritte weiter. Details stehen in der Datenschutzerklärung.",
  },
];

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl font-bold text-ink">
          Fragen, ehrlich beantwortet.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          Kein Marketing-Sprech. Hier steht auch, was Myulo bewusst nicht
          tut.
        </p>

        <div className="mt-14 grid gap-x-14 gap-y-10 md:grid-cols-2">
          {faqs.map((f) => (
            <div key={f.q}>
              <h2 className="font-display text-[15px] font-semibold text-ink">
                {f.q}
              </h2>
              <p className="mt-3 leading-relaxed text-mist">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
