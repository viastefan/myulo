import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import DocsNav from "@/components/DocsNav";
import DocsEndCta from "@/components/DocsEndCta";
import WaitlistSection from "@/components/WaitlistSection";

/** Docs-Bereich: ruhige Seitenleiste (Desktop) bzw. Chip-Zeile (Mobil),
 *  gleiches Designsystem, Trennung über Abstände statt Linien. */
export default function DocsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />
      <div className="shell pt-16 pb-24 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
          <aside>
            <p className="font-display text-[15px] font-semibold text-ink">
              Documentation
            </p>
            <DocsNav />
          </aside>
          <article className="min-w-0 max-w-3xl">
            {children}
            <DocsEndCta />
            {/* Wartelisten-Abschluss auch in der Doku (UX-Fix 9. Dez.
                2026, zweite Runde): Der Header-CTA führt auf Doku-Seiten
                hierher statt zurück auf die Startseite. */}
            <WaitlistSection className="mt-14" />
          </article>
        </div>
      </div>
      <SiteEnd />
    </main>
  );
}
