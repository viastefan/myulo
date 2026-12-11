import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Platform connections",
  description:
    "How Myulo connects to 49 platforms: your own alerts first, official APIs where they exist, assist mode everywhere else — in waves.",
  path: "/docs/plattformen",
});

export default async function PlattformenDocsPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Plattform-Verbindungen" : "Platform connections"}</DocTitle>
      <DocLead>
        {de
          ? "Myulo scrapet nie und speichert niemals deine Plattform-Passwörter. Jede Verbindung nutzt einen Weg, der dir gehört — deine Alerts, eine offizielle API oder deine eigene Sitzung."
          : "Myulo never scrapes and never stores your platform passwords. Every connection uses a route that belongs to you — your alerts, an official API, or your own session."}
      </DocLead>

      <DocSection title={de ? "Weg 1: Deine Alerts (funktioniert heute)" : "Route 1: Your alerts (works today)"}>
        <p>
          {de
            ? "Die meisten Plattformen senden dir bereits Projekt-Alerts per E-Mail. Mit deiner Zustimmung wertet Myulo genau diese Mails aus: Projekt, Satz, Skills und Passung landen als bewertete Matches in deiner Ansicht. Du widerrufst die Zustimmung jederzeit, mit Wirkung für die Zukunft."
            : "Most platforms already send you project alerts by email. With your consent, Myulo evaluates exactly those emails: project, rate, skills and fit land in your view as scored matches. You revoke the consent at any time, with effect for the future."}
        </p>
      </DocSection>

      <DocSection title={de ? "Weg 2: Offizielle APIs" : "Route 2: Official APIs"}>
        <p>
          {de
            ? "Wo eine Plattform eine API oder ein Partnerprogramm anbietet — zum Beispiel Freelancer.com und RemoteOK — verbindet sich Myulo direkt darüber. Diese Verbindungen vertiefen wir zuerst; sie sind das Modell für die Partnerschafts-Vereinbarungen, die wir mit den großen DACH-Plattformen verhandeln."
            : "Where a platform offers an API or partner programme — for example Freelancer.com and RemoteOK — Myulo connects through it directly. These connections are the first ones we deepen, and the model for the partnership agreements we are negotiating with the big DACH platforms."}
        </p>
      </DocSection>

      <DocSection title={de ? "Weg 3: Assist-Modus in deiner Sitzung" : "Route 3: Assist mode in your session"}>
        <p>
          {de
            ? "Für alles andere arbeitet der Agent in deiner eigenen eingeloggten Sitzung und bereitet die Bewerbung dort vor; der letzte Klick bleibt auf der Plattform. Das ist der Standard-Modus, bis eine Plattform-Vereinbarung existiert — transparent für dich und fair gegenüber der Plattform."
            : "For everything else, the agent works inside your own logged-in session and prepares the application there; the final click stays on the platform. It is the standard mode until a platform agreement exists — transparent for you and fair to the platform."}
        </p>
      </DocSection>

      <DocSection title={de ? "Wellen" : "Waves"}>
        <p>
          {de ? (
            <>
              19 der{" "}
              <Link href="/plattformen" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">
                49 Plattformen
              </Link>{" "}
              speisen deine Ansicht ab Launch; der Rest folgt in Wellen, DACH
              zuerst. Auf der Plattformen-Seite in der App siehst du den
              Live-Status jeder Verbindung.
            </>
          ) : (
            <>
              19 of the{" "}
              <Link href="/plattformen" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">
                49 platforms
              </Link>{" "}
              feed your view from launch; the rest follow in waves, DACH
              first. On the platforms page inside the app you see the live
              status of every connection.
            </>
          )}
        </p>
      </DocSection>
    </>
  );
}
