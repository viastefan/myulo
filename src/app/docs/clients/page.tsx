import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "For clients",
  description:
    "Post jobs directly on Myulo — also small quick jobs — manage your postings and receive applications from verified freelancer profiles.",
  path: "/docs/clients",
});

export default async function ClientsDocsPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Für Clients" : "For clients"}</DocTitle>
      <DocLead>
        {de
          ? "Schnell jemanden finden — EU-weit, auch für kleine Dinge. Poste direkt auf Myulo, und die passenden Freelancer sehen deinen Job neben jedem Plattform-Projekt, bewertet gegen ihre Profile."
          : "Find someone fast — across the EU, also for small things. Post directly on Myulo and the right freelancers see your job next to every platform project, scored against their profiles."}
      </DocLead>

      <DocSection title={de ? "Einen Job posten" : "Posting a job"}>
        <p>
          {de
            ? "Ein kurzes Formular, unter einer Minute: Titel, ein paar Sätze zur Aufgabe und zum erwarteten Ergebnis, deine Firma, ein Tagessatz-Rahmen, die Skills, die du brauchst, die Dauer und der Arbeitsmodus (remote oder hybrid). Ein Posting braucht einen Budgetrahmen, eine Dauer und Skills — dieser Mindeststandard hält den Marktplatz für alle sauber."
            : "One short form, under a minute: title, a few sentences about the task and the expected result, your company, a day-rate range, the skills you need, the duration and the working mode (remote or hybrid). A posting needs a budget range, a duration and skills — that minimum standard keeps the marketplace clean for everyone."}
        </p>
      </DocSection>

      <DocSection title="Quick Jobs">
        <p>
          {de
            ? "Ein kaputter Checkout, ein kleines Widget, ein Fix bis morgen: Wähle die Kategorie „Quick Job“ mit einer Dauer von ein oder zwei Tagen. Quick Jobs gehen an Freelancer, die gerade verfügbar sind und gut passen — nicht an alle."
            : "A broken checkout, a small widget, a fix by tomorrow: choose the “Quick job” category with a duration of one or two days. Quick jobs are pushed to freelancers who are available right now and match well — not broadcast to everyone."}
        </p>
      </DocSection>

      <DocSection title={de ? "Deine Postings und dein Postfach" : "Your postings and inbox"}>
        <p>
          {de
            ? "Unter „Deine Postings“ öffnest und schließt du jedes Posting und liest die eingegangenen Bewerbungen — jede mit dem Freelancer-Score als Ring und derselben Detailansicht wie auf der Freelancer-Seite. Jede Bewerbung kommt von einem echten Myulo-Profil mit Skills, Satz und — wenn der Trust Record wächst — einer verifizierten Projekt-Historie, die du prüfen kannst, bevor du dich festlegst."
            : "Under “Your postings” you open and close each posting and read the applications it received — each with the freelancer score as a ring and the same detail view as on the freelancer side. Every application comes from a real Myulo profile with skills, rate and — as the Trust Record grows — a verified project history you can check before you commit."}
        </p>
      </DocSection>

      <DocSection title={de ? "Was es kostet" : "What it costs"}>
        <p>
          {de
            ? "Posten ist kostenlos. Du zahlst für Sicherheit: Ein Verified Check der Historie eines Freelancers kostet 79 €, und Agenturen, die regelmäßig einstellen, nutzen den Agentur-Plan für 299 €. Auf die Arbeit selbst fällt keine Gebühr an — Myulo verdient an Verifizierung, nicht an Volumen."
            : "Posting is free. You pay for certainty: a Verified Check of a freelancer’s history costs €79, and agencies that hire regularly use the €299 agency plan. There is no fee on the work itself — Myulo earns on verification, not on volume."}
        </p>
      </DocSection>
    </>
  );
}
