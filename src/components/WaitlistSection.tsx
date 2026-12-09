import { getLang } from "@/lib/i18n";
import WaitlistForm from "@/components/WaitlistForm";

/**
 * Schlanker Wartelisten-Abschluss für Unterseiten (UX-Fix 9. Dez. 2026,
 * zweite Runde): Seiten ohne eigenes Formular endeten bisher im Footer
 * oder verwiesen über den Header-CTA zurück auf die Startseite. Diese
 * Sektion ist das ruhige Gegenstück zum Block auf /preise — EINE
 * Satz-Überschrift, darunter das Formular, kein Panel, keine Liste.
 * Der Anker „warteliste" ist das Ziel des globalen Header-CTAs auf
 * allen Seiten, die diese Sektion tragen (siehe SiteHeader).
 */
export default async function WaitlistSection({
  className = "mt-20",
}: {
  className?: string;
}) {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <div id="warteliste" className={`${className} max-w-3xl scroll-mt-24`}>
      <h2 className="font-display t-h2 text-ink">
        {de
          ? "Myulo startet mit der Beta — auf der Warteliste bist du dabei, sobald die ersten Plätze frei werden."
          : "Myulo launches with the beta — join the waitlist and you are in as soon as the first spots open up."}
      </h2>
      <div className="mt-8">
        <WaitlistForm />
      </div>
    </div>
  );
}
