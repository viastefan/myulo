import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LegalNotice from "@/components/LegalNotice";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Imprint",
  description:
    "Imprint of Myulo, a project by Stefan Dirnberger (forma.si). The legal text itself is in German, as required.",
  path: "/impressum",
});

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="mx-auto w-full max-w-3xl px-5 pt-14 pb-24 sm:px-8">
        <LegalNotice />
        <h1 className="font-display t-page font-medium text-ink">
          Imprint
        </h1>

        <div className="mt-10 flex flex-col gap-10 leading-relaxed text-mist">
          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Anbieter
            </h2>
            <p className="mt-3">
              Stefan Dirnberger
              <br />
              Lindenstr. 15
              <br />
              84036 Kumhausen
              <br />
              Deutschland
            </p>
            <p className="mt-3">
              Myulo ist ein Projekt von forma.si.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Contact
            </h2>
            <p className="mt-3">
              E-Mail:{" "}
              <a
                href="mailto:stefandirnberger@viawen.com"
                className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
              >
                stefandirnberger@viawen.com
              </a>
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Responsible for the content
            </h2>
            <p className="mt-3">
              Stefan Dirnberger, Anschrift wie oben.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-medium text-ink">
              Hinweis zu Plattform-Namen
            </h2>
            <p className="mt-3">
              GULP, freelancermap, Malt, freelance.de, Upwork und Fiverr sind
              Marken der jeweiligen Inhaber. Ihre Nennung auf dieser Website
              beschreibt ausschließlich, dass Myulo mit Projekt-Alerts dieser
              Plattformen arbeitet – es besteht keine Partnerschaft und keine
              Empfehlung durch die Plattformen.
            </p>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
