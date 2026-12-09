import type { Metadata } from "next";
import LegalShell, {
  LegalSection,
  LegalMailLink,
} from "@/components/LegalShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy",
  description:
    "Privacy policy of Myulo: waitlist, login, storage and your rights — honest and short. The legal text itself is in German, as required.",
  path: "/datenschutz",
});

export default function DatenschutzPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      intro={
        <p className="mt-5 leading-relaxed text-mist">
          Stand: Dezember 2026. Diese Erklärung beschreibt den aktuellen
          MVP-Stand von Myulo – ehrlich und ohne Kleingedrucktes-Theater.
        </p>
      }
    >
          <LegalSection title="Controller">
            <p>
              Stefan Dirnberger, Lindenstr. 15, 84036 Kumhausen, E-Mail: <LegalMailLink />
            </p>
          </LegalSection>

          <LegalSection title="Hosting">
            <p>
              Diese Website wird bei Vercel gehostet. Beim Aufruf verarbeitet
              Vercel technisch notwendige Verbindungsdaten (z. B. IP-Adresse,
              Zeitpunkt, abgerufene Seite), um die Seite auszuliefern und
              Missbrauch abzuwehren.
            </p>
          </LegalSection>

          <LegalSection title="Waitlist">
            <p>
              Wenn du dich in die Warteliste einträgst, speichern wir deinen
              Namen und deine E-Mail-Adresse, um dich zu informieren, sobald
              ein Beta-Platz frei wird. Die Speicherung erfolgt in einem
              privaten Vercel-Blob-Speicher; falls eine Bestätigungsmail
              versendet wird, zusätzlich über den Versanddienst Resend
              (Audience „Myulo Waitlist", Absender hallo@festag.app).
              Rechtsgrundlage ist deine Einwilligung (Art. 6 Abs. 1 lit. a
              DSGVO). Du kannst sie jederzeit per E-Mail widerrufen – dann
              löschen wir deinen Eintrag.
            </p>
          </LegalSection>

          <LegalSection title="Account and login">
            <p>
              Myulo kennt keine Passwörter: Die Anmeldung läuft über einen
              6-stelligen Einmal-Code, den wir dir per E-Mail schicken. Wir
              speichern deinen Namen und deine E-Mail-Adresse; vom Code
              speichern wir ausschließlich einen kryptografischen Hash
              (SHA-256), nie den Klartext. Der Code ist 10 Minuten gültig
              und nur einmal verwendbar. Die Daten liegen in einem privaten
              Vercel-Blob-Speicher. Für den Login setzen wir ein technisch
              notwendiges Session-Cookie (httpOnly), das nach 7 Tagen
              abläuft. Es gibt keine Tracking- oder Werbe-Cookies.
            </p>
          </LegalSection>

          <LegalSection title="Profile and demo data">
            <p>
              Die Profil-Angaben in der Webapp (Skills, Tagessatz,
              Verfügbarkeit, Ausschlüsse) werden im aktuellen MVP-Stand nur
              lokal in deinem Browser gespeichert (localStorage) und nicht an
              unseren Server übertragen. Die im Dashboard gezeigten Projekte
              und Bewerbungen sind gekennzeichnete Demo-Daten.
            </p>
          </LegalSection>

          <LegalSection title="Images and external content">
            <p>
              Die Startseite kommt ohne extern eingebundene Fotos aus –
              alle Darstellungen werden direkt im Browser erzeugt. Es
              werden keine Inhalte von Bilderdiensten oder anderen
              Drittanbietern nachgeladen.
            </p>
          </LegalSection>

          <LegalSection title="No sharing">
            <p>
              Wir verkaufen keine Daten und geben sie nicht zu Werbezwecken
              an Dritte weiter. Eine Weitergabe erfolgt nur, wenn wir
              gesetzlich dazu verpflichtet sind.
            </p>
          </LegalSection>

          <LegalSection title="Your rights">
            <p>
              Du hast jederzeit das Recht auf Auskunft, Berichtigung und
              Löschung deiner gespeicherten Daten sowie auf Einschränkung
              der Verarbeitung und Datenübertragbarkeit. Schreib dazu einfach
              an die oben genannte E-Mail-Adresse. Außerdem besteht ein
              Beschwerderecht bei der zuständigen Datenschutz-Aufsichtsbehörde.
            </p>
          </LegalSection>
    </LegalShell>
  );
}
