import type { Metadata } from "next";
import LegalShell, { LegalSection } from "@/components/LegalShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Terms",
  description:
    "Terms of use of Myulo (draft): accounts, marketplace postings, applications, fees and liability. The legal text itself is in German.",
  path: "/agb",
});

/**
 * AGB — ENTWURF. Aufbau und Inhalte folgen dem Produktstand (Phase 1 +
 * Marktplatz-Grundlagen), die rechtliche Prüfung durch einen Anwalt
 * steht noch aus; das ist auf der Seite offen gekennzeichnet.
 */
export default function AgbPage() {
  return (
    <LegalShell
      title="Allgemeine Geschäftsbedingungen"
      intro={
        <p className="mt-6 card px-5 py-4 text-sm leading-relaxed text-mist">
          <strong className="font-medium text-ink">Entwurf:</strong> Diese
          Bedingungen sind ein Arbeitsentwurf und werden vor dem
          kommerziellen Start anwaltlich geprüft. Es gilt die jeweils hier
          veröffentlichte Fassung.
        </p>
      }
    >
          <LegalSection title="§ 1 Geltungsbereich und Anbieter">
            <p>
              Diese Bedingungen gelten für die Nutzung von Myulo, einem
              Angebot von Stefan Dirnberger, Lindenstr. 15, 84036 Kumhausen
              („Myulo"). Myulo ist eine Vermittlungs- und
              Informationsplattform für freiberufliche Projekte in der EU.
            </p>
          </LegalSection>

          <LegalSection title="§ 2 Leistungsbeschreibung">
            <p>
              Myulo sammelt Projektangebote verschiedener Plattformen in
              einer Ansicht, bewertet sie anhand des Nutzerprofils
              (Matching-Score) und unterstützt bei Bewerbungen. Zusätzlich
              können Auftraggeber („Clients") eigene Projekte direkt auf
              Myulo einstellen, auf die sich Freelancer innerhalb von Myulo
              bewerben können.
            </p>
            <p>
              Myulo ist nicht Partei der Verträge, die zwischen Freelancern
              und Auftraggebern zustande kommen, und schuldet weder die
              Vermittlung eines bestimmten Projekts noch einen bestimmten
              Erfolg einer Bewerbung. Der Matching-Score ist eine
              Entscheidungshilfe, keine Zusage.
            </p>
          </LegalSection>

          <LegalSection title="§ 3 Konto und Rollen">
            <p>
              Für die Nutzung ist ein Konto erforderlich (Rolle
              „Freelancer" oder „Client"). Die Angaben bei der
              Registrierung müssen zutreffend sein. Zugangsdaten sind
              vertraulich zu behandeln; ein Konto ist nicht übertragbar.
            </p>
          </LegalSection>

          <LegalSection title="§ 4 Regeln für Bewerbungen">
            <p>
              Bewerbungen über Myulo unterliegen Mengen- und
              Qualitätsregeln (u. a. Tagesbudget von höchstens 5
              Bewerbungen, Mindest-Score, individuelle Bezugnahme auf das
              jeweilige Projekt). Massen- oder Spam-Bewerbungen sind
              untersagt und können zur Einschränkung oder Sperrung des
              Kontos führen.
            </p>
          </LegalSection>

          <LegalSection title="§ 5 Regeln für Projekteinstellungen (Clients)">
            <p>
              Eingestellte Projekte müssen wahrheitsgemäß beschrieben sein
              und mindestens Budgetrahmen, Dauer und gesuchte Fähigkeiten
              enthalten. Untersagt sind insbesondere Scheinangebote,
              irreführende Angaben und Inhalte, die gegen geltendes Recht
              verstoßen. Myulo darf Einstellungen prüfen, ablehnen und
              entfernen.
            </p>
          </LegalSection>

          <LegalSection title="§ 6 Entgelte">
            <p>
              Die Grundnutzung und das Einstellen von Projekten sind
              kostenfrei. Kostenpflichtige Zusatzleistungen (z. B. Verified
              Check, Agentur-Abo) werden vor Abschluss mit Preis und
              Leistungsumfang ausgewiesen; es gelten die dort genannten
              Bedingungen.
            </p>
          </LegalSection>

          <LegalSection title="§ 7 Zahlungsabwicklung">
            <p>
              Vergütungen für vermittelte Projekte werden unmittelbar
              zwischen Freelancer und Auftraggeber abgerechnet. Myulo
              nimmt keine Zahlungen für Projekte entgegen und bietet keine
              Treuhandfunktion an.
            </p>
          </LegalSection>

          <LegalSection title="§ 8 Haftung">
            <p>
              Myulo haftet unbeschränkt bei Vorsatz und grober
              Fahrlässigkeit sowie für Schäden aus der Verletzung von
              Leben, Körper oder Gesundheit. Bei einfacher Fahrlässigkeit
              haftet Myulo nur für die Verletzung wesentlicher
              Vertragspflichten, begrenzt auf den vertragstypisch
              vorhersehbaren Schaden. Für Inhalte Dritter (insbesondere
              Projekteinstellungen und Plattformdaten) übernimmt Myulo
              keine Gewähr.
            </p>
          </LegalSection>

          <LegalSection title="§ 9 Laufzeit und Kündigung">
            <p>
              Das Nutzungsverhältnis kann von beiden Seiten jederzeit
              beendet werden. Bei Verstößen gegen diese Bedingungen kann
              Myulo das Konto nach vorheriger Ankündigung sperren; bei
              schweren Verstößen auch ohne Ankündigung.
            </p>
          </LegalSection>

          <LegalSection title="§ 10 Schlussbestimmungen">
            <p>
              Es gilt deutsches Recht. Sollten einzelne Bestimmungen
              unwirksam sein, bleibt die Wirksamkeit der übrigen
              Bestimmungen unberührt. Myulo kann diese Bedingungen mit
              Wirkung für die Zukunft ändern; Änderungen werden den
              Nutzern rechtzeitig angekündigt.
            </p>
          </LegalSection>
    </LegalShell>
  );
}
