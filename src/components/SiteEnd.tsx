import LazySupportChat from "@/components/LazySupportChat";
import MobileActionBar from "@/components/MobileActionBar";
import SiteFooter from "@/components/SiteFooter";

/**
 * Seitenende: großer Apple-artiger Footer (SiteFooter) plus die
 * schwebende Support-Pille (seit 10. Dez. 2026 nur noch ab sm —
 * mobil ersetzt sie die feste Aktionsleiste unten, MobileActionBar).
 * Der Footer wurde am 9. Dez. 2026 erst entfernt und auf Nutzerwunsch
 * noch am selben Tag in dieser ausgearbeiteten Form zurückgebaut —
 * das Menü oben rechts behält seine Links zusätzlich.
 */
export default function SiteEnd() {
  return (
    <>
      <SiteFooter />
      <LazySupportChat />
      <MobileActionBar />
    </>
  );
}
