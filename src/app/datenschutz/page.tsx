import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalNotice from "@/components/LegalNotice";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Privacy Policy",
  description:
    "Privacy policy of Myulo: waitlist, login, storage and your rights — honest and short. The legal text itself is in German, as required.",
  path: "/datenschutz",
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="font-display text-xl font-medium text-ink">{title}</h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </div>
  );
}

export default function DatenschutzPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="mx-auto w-full max-w-3xl px-5 pt-14 pb-24 sm:px-8">
        <LegalNotice />
        <h1 className="font-display t-page font-medium text-ink">
          Privacy Policy
        </h1>
        <p className="mt-5 leading-relaxed text-mist">
          Stand: Dezember 2026. Diese Erklärung beschreibt den aktuellen
          MVP-Stand von Myulo – ehrlich und ohne Kleingedrucktes-Theater.
        </p>

        <div className="mt-10 flex flex-col gap-10 leading-relaxed text-mist">
          <Section title="Controller">
            <p>
              Stefan Dirnberger, Lindenstr. 15, 84036 Kumhausen, E-Mail:{" "}
              <a
                href="mailto:stefandirnberger@viawen.com"
                className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
              >
                stefandirnberger@viawen.com
              </a>
            </p>
          </Section>

          <Section title="Hosting">
            <p>
              Diese Website wird bei Vercel gehostet. Beim Aufruf verarbeitet
              Vercel technisch notwendige Verbindungsdaten (z. B. IP-Adresse,
              Zeitpunkt, abgerufene Seite), um die Seite auszuliefern und
              Missbrauch abzuwehren.
            </p>
          </Section>

          <Section title="Waitlist">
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
          </Section>

          <Section title="Account and login">
            <p>
              Bei der Registrierung speichern wir deinen Namen, deine
              E-Mail-Adresse und dein Passwort – das Passwort ausschließlich
              als kryptografischen Hash (scrypt mit individuellem Salz), nie
              im Klartext. Die Daten liegen in einem privaten Vercel-Blob-
              Speicher. Für den Login setzen wir ein technisch notwendiges
              Session-Cookie (httpOnly), das nach 7 Tagen abläuft. Es gibt
              keine Tracking- oder Werbe-Cookies.
            </p>
          </Section>

          <Section title="Profile and demo data">
            <p>
              Die Profil-Angaben in der Webapp (Skills, Tagessatz,
              Verfügbarkeit, Ausschlüsse) werden im aktuellen MVP-Stand nur
              lokal in deinem Browser gespeichert (localStorage) und nicht an
              unseren Server übertragen. Die im Dashboard gezeigten Projekte
              und Bewerbungen sind gekennzeichnete Demo-Daten.
            </p>
          </Section>

          <Section title="Images and external content">
            <p>
              Die Startseite kommt ohne extern eingebundene Fotos aus –
              alle Darstellungen werden direkt im Browser erzeugt. Es
              werden keine Inhalte von Bilderdiensten oder anderen
              Drittanbietern nachgeladen.
            </p>
          </Section>

          <Section title="No sharing">
            <p>
              Wir verkaufen keine Daten und geben sie nicht zu Werbezwecken
              an Dritte weiter. Eine Weitergabe erfolgt nur, wenn wir
              gesetzlich dazu verpflichtet sind.
            </p>
          </Section>

          <Section title="Your rights">
            <p>
              Du hast jederzeit das Recht auf Auskunft, Berichtigung und
              Löschung deiner gespeicherten Daten sowie auf Einschränkung
              der Verarbeitung und Datenübertragbarkeit. Schreib dazu einfach
              an die oben genannte E-Mail-Adresse. Außerdem besteht ein
              Beschwerderecht bei der zuständigen Datenschutz-Aufsichtsbehörde.
            </p>
          </Section>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
