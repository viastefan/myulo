import type { ReactNode } from "react";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import LegalNotice from "@/components/LegalNotice";

/**
 * Einheitliches Gerüst der Rechtstexte (Impressum, Datenschutz, AGB):
 * gleiche Shell, gleiche Kopf-Typo, gleiche Abschnitts-Abstände und
 * Lesespalte (max-w-3xl) — die Texte selbst bleiben deutsch und
 * unverändert, nur die Präsentation ist jetzt ein System.
 */
export default function LegalShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />
      <section className="shell pt-20 pb-24 sm:pt-28">
        <div className="max-w-3xl">
          <LegalNotice />
          <h1 className="font-display t-page font-medium text-ink">{title}</h1>
          {intro}
          <div className="mt-12 flex flex-col gap-12 leading-relaxed text-mist">
            {children}
          </div>
        </div>
      </section>
      <SiteEnd />
    </main>
  );
}

/** Ein Rechts-Abschnitt: ruhige Zwischenüberschrift, Text mit Abstand. */
export function LegalSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-ink">
        {title}
      </h2>
      <div className="mt-3.5 flex flex-col gap-3">{children}</div>
    </section>
  );
}

/** Verbindungs-Link im Fließtext der Rechtstexte. */
export function LegalMailLink() {
  return (
    <a
      href="mailto:stefandirnberger@viawen.com"
      className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
    >
      stefandirnberger@viawen.com
    </a>
  );
}
