import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";
import { DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "About Myulo",
  description:
    "Myulo finds freelance projects across the whole EU — for freelancers and for clients. Built by Stefan Dirnberger (forma.si) in Bavaria.",
  path: "/ueber-myulo",
});

export default function UeberMyuloPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            About Myulo
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            Myulo finds work across the whole EU — for freelancers and for
            clients. Always fast, also for small things, and always about
            quality instead of volume.
          </p>

          <DocSection title="Why Myulo exists">
            <p>
              Freelance projects are scattered across dozens of platforms,
              each with its own inbox, its own format and its own flood of
              applications. Freelancers waste their mornings clicking
              through portals; clients drown in copy-paste applications and
              learn nothing about who is actually good. Myulo puts every
              platform into one view, scores every project honestly — and
              rations applications so that quality stays worth something.
            </p>
          </DocSection>

          <DocSection title="What Myulo is not">
            <p>
              Not another job board, and not a spam machine. Myulo does not
              sell application volume, does not scrape platforms and does
              not take a cut of your day rate. It earns on verification:
              the Trust Record, a portable, verified project history for
              freelancers — and a reliability record for clients.
            </p>
          </DocSection>

          <DocSection title="Who builds it">
            <p>
              Myulo is built by Stefan Dirnberger, a freelance web
              developer and designer from Kumhausen near Landshut in
              Bavaria — and a project of forma.si. He builds the product he
              needed himself: seven years of freelance work, every platform
              open in its own tab, every morning the same clicking. Myulo
              is the one view that replaced the tabs.
            </p>
          </DocSection>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
