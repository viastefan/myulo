import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Getting started",
  description:
    "Create a Myulo account as a freelancer or client, try the demo, and install Myulo on your phone like an app.",
  path: "/docs/erste-schritte",
});

export default async function ErsteSchrittePage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Erste Schritte" : "Getting started"}</DocTitle>
      <DocLead>
        {de
          ? "Zwei Rollen, ein Konto: Freelancer finden Projekte aller Plattformen in einer Ansicht; Clients posten Jobs direkt und erhalten Bewerbungen in einem Postfach."
          : "Two roles, one account: freelancers find projects from every platform in one view; clients post jobs directly and receive applications in one inbox."}
      </DocLead>

      <DocSection title={de ? "1. Zuerst die Demo ansehen" : "1. Try the demo first"}>
        <p>
          {de ? (
            <>
              Auf der <Link href="/login" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">Anmeldeseite</Link> findest
              du zwei Demo-Konten — eines pro Rolle. Sie zeigen das volle
              Produkt mit Beispieldaten, ganz ohne Registrierung.
            </>
          ) : (
            <>
              On the <Link href="/login" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">sign-in page</Link> you
              will find two demo accounts — one for each role. They show the full
              product with sample data, no registration needed.
            </>
          )}
        </p>
      </DocSection>

      <DocSection title={de ? "2. Konto erstellen" : "2. Create your account"}>
        <p>
          {de ? (
            <>
              Registriere dich mit Name, E-Mail und Passwort und wähle deine
              Rolle: <strong className="font-medium text-ink">Freelancer</strong> oder{" "}
              <strong className="font-medium text-ink">Client</strong>. Du kannst
              Myulo später auch von der anderen Seite nutzen — die Rolle
              entscheidet nur, welchen Startbildschirm du zuerst siehst.
            </>
          ) : (
            <>
              Register with your name, email and a password, and choose your
              role: <strong className="font-medium text-ink">Freelancer</strong> or{" "}
              <strong className="font-medium text-ink">Client</strong>. You can use
              Myulo from the other side later as well — the role decides which
              home screen you see first.
            </>
          )}
        </p>
      </DocSection>

      <DocSection title={de ? "3. Freelancer: dein Profil in 60 Sekunden" : "3. Freelancers: your profile in 60 seconds"}>
        <p>
          {de
            ? "Füge deinen Lebenslauf oder ein bestehendes Plattform-Profil ein — die Auswertung füllt Skills, Tagessatz, Verfügbarkeit und Ausschlüsse aus. Dieses Master-Profil ist die Basis für jeden Score und jeden Bewerbungsentwurf. Harte Ausschlüsse gewinnen immer: Was dort steht, beendet ein Projekt sofort — kein Score kann es retten."
            : "Paste your CV or an existing platform profile — the AI fills in skills, day rate, availability and exclusions. This master profile is the basis for every score and every application draft. Hard exclusions always win: what is written there kills a project instantly, no score can save it."}
        </p>
      </DocSection>

      <DocSection title={de ? "4. Clients: ersten Job posten" : "4. Clients: post your first job"}>
        <p>
          {de ? (
            <>
              Ein kurzes Formular: Titel, was zu tun ist, Budgetrahmen, Skills,
              Dauer. Klein und dringend? Wähle{" "}
              <strong className="font-medium text-ink">Quick Job</strong> — gebaut
              für Aufgaben von ein bis zwei Tagen. Dein Posting erscheint in
              derselben Ansicht, die Freelancer für alle Plattformen nutzen,
              markiert als „Direkt auf Myulo“.
            </>
          ) : (
            <>
              One short form: title, what needs to be done, budget range, skills,
              duration. Small and urgent? Choose{" "}
              <strong className="font-medium text-ink">Quick job</strong> — it is
              built for tasks of a day or two. Your posting appears in the same
              view freelancers use for all platforms, marked “Direct on Myulo”.
            </>
          )}
        </p>
      </DocSection>

      <DocSection title={de ? "5. Myulo aufs Handy installieren" : "5. Install Myulo on your phone"}>
        <p>
          {de ? (
            <>
              Myulo ist eine Web-App, die sich wie eine native installiert. Auf
              dem iPhone: Myulo in Safari öffnen, <strong className="font-medium text-ink">Teilen</strong> tippen
              und dann <strong className="font-medium text-ink">„Zum Home-Bildschirm“</strong> —
              Myulo startet danach im Vollbild vom Home-Bildschirm und hält dich
              angemeldet. Auf Android bietet Chrome die Installation direkt an.
            </>
          ) : (
            <>
              Myulo is a web app that installs like a native one. On iPhone, open
              Myulo in Safari, tap <strong className="font-medium text-ink">Share</strong> and
              then <strong className="font-medium text-ink">“Add to Home Screen”</strong> —
              Myulo then starts full-screen from your home screen and keeps you
              signed in. On Android, Chrome offers the install directly.
            </>
          )}
        </p>
      </DocSection>
    </>
  );
}
