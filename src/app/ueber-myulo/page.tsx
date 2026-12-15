import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocSection } from "@/components/DocBlocks";
import WaitlistSection from "@/components/WaitlistSection";

export const metadata: Metadata = pageMeta({
  title: "About Myulo",
  description:
    "Myulo finds freelance projects across the whole EU — for freelancers and for clients. Built by Stefan Dirnberger (forma.si) in Bavaria.",
  path: "/ueber-myulo",
});

export default async function UeberMyuloPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            {de ? "Über Myulo" : "About Myulo"}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            {de
              ? "Myulo findet Arbeit in der ganzen EU — für Freelancer und für Clients. Immer schnell, auch für kleine Dinge, und immer Qualität statt Masse."
              : "Myulo finds work across the whole EU — for freelancers and for clients. Always fast, also for small things, and always about quality instead of volume."}
          </p>

          <DocSection title={de ? "Warum es Myulo gibt" : "Why Myulo exists"}>
            <p>
              {de
                ? "Freelancer-Projekte sind über Dutzende Plattformen verstreut, jede mit eigenem Postfach, eigenem Format und eigener Bewerbungsflut. Freelancer verschwenden ihre Vormittage mit dem Durchklicken von Portalen; Clients ertrinken in Copy-Paste-Bewerbungen und erfahren nichts darüber, wer wirklich gut ist. Myulo bringt jede Plattform in eine Ansicht, bewertet jedes Projekt ehrlich — und rationiert Bewerbungen, damit Qualität etwas wert bleibt."
                : "Freelance projects are scattered across dozens of platforms, each with its own inbox, its own format and its own flood of applications. Freelancers waste their mornings clicking through portals; clients drown in copy-paste applications and learn nothing about who is actually good. Myulo puts every platform into one view, scores every project honestly — and rations applications so that quality stays worth something."}
            </p>
          </DocSection>

          <DocSection title={de ? "Was Myulo nicht ist" : "What Myulo is not"}>
            <p>
              {de
                ? "Keine weitere Jobbörse und keine Spam-Maschine. Myulo verkauft kein Bewerbungsvolumen, scrapet keine Plattformen und nimmt keinen Anteil an deinem Tagessatz. Es verdient an Verifizierung: der Trust Record, eine tragbare, verifizierte Projekt-Historie für Freelancer — und ein Zuverlässigkeits-Datensatz für Clients."
                : "Not another job board, and not a spam machine. Myulo does not sell application volume, does not scrape platforms and does not take a cut of your day rate. It earns on verification: the Trust Record, a portable, verified project history for freelancers — and a reliability record for clients."}
            </p>
          </DocSection>

          <DocSection title={de ? "Wer es baut" : "Who builds it"}>
            <p>
              {de
                ? "Myulo wird von Stefan Dirnberger gebaut, einem freiberuflichen Webentwickler und Designer aus Kumhausen bei Landshut in Bayern — und ist ein Projekt von forma.si. Er baut das Produkt, das er selbst gebraucht hätte: sieben Jahre Freelance-Arbeit, jede Plattform in ihrem eigenen Tab offen, jeden Morgen dasselbe Klicken. Myulo ist die eine Ansicht, die die Tabs ersetzt hat."
                : "Myulo is built by Stefan Dirnberger, a freelance web developer and designer from Kumhausen near Landshut in Bavaria — and a project of forma.si. He builds the product he needed himself: seven years of freelance work, every platform open in its own tab, every morning the same clicking. Myulo is the one view that replaced the tabs."}
            </p>
          </DocSection>

          {/* Wartelisten-Abschluss direkt auf dieser Seite (UX-Fix
              9. Dez. 2026, zweite Runde) — Ziel des Header-CTAs hier. */}
          <WaitlistSection className="mt-16" />
        </div>
      </section>

      <SiteEnd />
    </main>
  );
}
