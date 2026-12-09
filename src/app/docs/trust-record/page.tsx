import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Trust Record",
  description:
    "The Trust Record: a verified, portable project history for freelancers and a reliability record for clients. Proof, not promises.",
  path: "/docs/trust-record",
});

export default async function TrustRecordDocsPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>Trust Record</DocTitle>
      <DocLead>
        {de
          ? "Verifizierte Arbeits-Historie für Freelancer. Beweis statt Versprechen. Der Trust Record ist die tragbare Historie, die Qualität sichtbar macht — auf beiden Seiten des Marktplatzes."
          : "Verified work history for freelancers. Proof, not promises. The Trust Record is the portable history that makes quality visible — on both sides of the marketplace."}
      </DocLead>

      <DocSection title={de ? "Für Freelancer: eine Historie, die mitreist" : "For freelancers: a history that travels"}>
        <p>
          {de
            ? "Deine Projekt-Historie ist heute über Plattformen verstreut, die nicht miteinander sprechen. Der Trust Record sammelt deine verifizierten Projekte — Rolle, Branche, Dauer, Ergebnis — in einem Datensatz, der dir gehört und mit dir reist, zu jedem Client und jeder Plattform."
            : "Your project history today is scattered across platforms that don’t talk to each other. The Trust Record collects your verified projects — role, industry, duration, outcome — into one record that belongs to you and travels with you, to every client and every platform."}
        </p>
      </DocSection>

      <DocSection title={de ? "Für Clients: Sicherheit vor der Entscheidung" : "For clients: certainty before you commit"}>
        <p>
          {de
            ? "Prüfe vor der Beauftragung den Datensatz: Ein Verified Check (79 €) bestätigt die Historie eines Freelancers — echte Projekte, echte Dauern, echte Branchen. Agenturen, die regelmäßig prüfen, nutzen den Agentur-Plan für 299 €. Kein Check verkauft dir einen Menschen; er verifiziert Fakten."
            : "Before you hire, check the record: a Verified Check (€79) confirms a freelancer’s history — real projects, real durations, real industries. Agencies that check regularly use the €299 agency plan. No check sells you a person; it verifies facts."}
        </p>
      </DocSection>

      <DocSection title={de ? "Auch Clients haben einen Datensatz" : "Clients have a record too"}>
        <p>
          {de
            ? "Vertrauen läuft in beide Richtungen. Zuverlässige Clients — klare Postings, faire Budgets, echte Antworten — bauen einen eigenen sichtbaren Datensatz auf. Freelancer sehen, mit wem sie es zu tun haben, bevor sie eine Bewerbung investieren."
            : "Trust runs both ways. Reliable clients — clear postings, fair budgets, real answers — build a visible record of their own. Freelancers see who they are dealing with before they invest an application."}
        </p>
      </DocSection>

      <DocSection title={de ? "Warum es fürs Matching zählt" : "Why it matters for matching"}>
        <p>
          {de
            ? "Ein starker Datensatz verbessert deine Sichtbarkeit; Spam senkt sie. Das ist Absicht: Auf Myulo wird Reputation durch abgeschlossene Arbeit verdient und durch Fluten verloren — niemals gekauft."
            : "A strong record improves your visibility; spam lowers it. That is deliberate: on Myulo, reputation is earned by finished work and lost by flooding — never bought."}
        </p>
      </DocSection>
    </>
  );
}
