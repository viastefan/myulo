import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Impressum – Myulo",
  description: "Impressum von Myulo, ein Projekt von Stefan Dirnberger (forma.si).",
};

export default function ImpressumPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="mx-auto w-full max-w-3xl px-6 pt-12 pb-24">
        <h1 className="font-display text-5xl font-black tracking-tight text-white">
          Impressum
        </h1>

        <div className="mt-10 flex flex-col gap-10 leading-relaxed text-mist">
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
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
            <h2 className="font-display text-xl font-extrabold text-white">
              Kontakt
            </h2>
            <p className="mt-3">
              E-Mail:{" "}
              <a
                href="mailto:stefandirnberger@viawen.com"
                className="font-medium text-white underline decoration-white/30 underline-offset-4 transition hover:decoration-white"
              >
                stefandirnberger@viawen.com
              </a>
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
              Verantwortlich für den Inhalt
            </h2>
            <p className="mt-3">
              Stefan Dirnberger, Anschrift wie oben.
            </p>
          </div>

          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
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
