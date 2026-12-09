import SupportChat from "@/components/SupportChat";

/**
 * Seitenende OHNE Fußzeile (Masterbrand-Umbau): Die Website hat keinen
 * Footer mehr — alle Links (Produkt, Doku, Rechtliches, Social) stehen
 * im Menü oben rechts im Kopfbereich. Die Seite endet mit dem letzten
 * Inhalt plus ruhigem Abstand; hier bleibt nur der Abstand selbst und
 * die schwebende Support-Pille, die bisher über den Footer mitlief.
 */
export default function SiteEnd() {
  return (
    <>
      <div aria-hidden="true" className="h-20 sm:h-28" />
      <SupportChat />
    </>
  );
}
