import Link from "next/link";

/**
 * Preise als Karten (Design-Paket Preise, Masterplan Kap. 13/Preise):
 * Jede Stufe eine eigene Box, die empfohlene Stufe sichtbar angehoben
 * (Ring + Badge + Lift-Schatten, auf Desktop leicht vergrößert),
 * Feature-Haken als runde Akzent-Chips mit weißem Haken (Icon-Chip wie
 * ein App-Icon, kein nacktes Zeichen), straffer Listen-Rhythmus.
 * Hierarchie (Feinschliff 9. Dez. 2026): Preis-Ziffer als großer Anker,
 * Stufenname ruhig darüber, Laufzeit-Notiz dezent in fog, Feature-Text
 * 15 px. Farb-Regel (Nutzer-Korrektur 9. Dez. 2026, 21:21 Uhr): KEIN
 * Grün an den Preisen — die CTA läuft wie überall schwarz/weiß
 * (ink/night), der Akzent ist das Burgund (berry): Haken-Chips,
 * Ring und Tönung der empfohlenen Karte, Garantie-Schild.
 */

export type PriceTier = {
  name: string;
  price: string;
  note: string;
  cta: string;
  highlighted?: boolean;
  guarantee?: string;
  features: string[];
};

/** Runder Akzent-Chip mit weißem Haken — das Feature-Zeichen überall. */
export function PriceCheck({ className = "h-[22px] w-[22px]" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-berry ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ffffff"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[13px] w-[13px]"
      >
        <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
      </svg>
    </span>
  );
}

export default function PricingCards({
  tiers,
  de,
  ctaHref = "/#warteliste",
}: {
  tiers: PriceTier[];
  de: boolean;
  /** Ziel der Karten-CTAs. Standard: Wartelisten-Anker der Startseite.
   *  Die Preise-Seite übergibt ihren eigenen Anker ("#warteliste"),
   *  damit der Klick die Seite nicht verlässt (Bounce-Fix 9. Dez. 2026). */
  ctaHref?: string;
}) {
  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-3">
      {tiers.map((tier) => (
        <article
          key={tier.name}
          className={
            tier.highlighted
              ? "flex flex-col rounded-[28px] bg-berry/[0.05] p-7 shadow-[var(--shadow-lift)] ring-2 ring-berry sm:p-8 lg:-translate-y-2"
              : "flex flex-col rounded-[28px] bg-panel p-7 ring-1 ring-ink/10 sm:p-8"
          }
        >
          {tier.highlighted && (
            <span className="mb-5 inline-flex w-fit rounded-full bg-berry px-3.5 py-1.5 text-[13px] font-semibold text-white">
              {de ? "Empfohlen" : "Recommended"}
            </span>
          )}
          <h3 className="font-display text-[17px] font-medium text-ink">
            {tier.name}
          </h3>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-[52px] leading-none font-semibold tracking-tight text-ink">
              {tier.price}
            </span>
            <span className="text-[14px] font-medium text-fog">
              {tier.note}
            </span>
          </p>

          <ul className="mt-7 space-y-2.5">
            {tier.features.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <PriceCheck />
                <span className="text-[15px] leading-snug text-ink">{f}</span>
              </li>
            ))}
          </ul>

          {tier.guarantee && (
            <p className="mt-6 flex items-start gap-2.5 rounded-2xl bg-ink/[0.04] p-4 text-[15px] leading-relaxed text-ink">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-0.5 h-[18px] w-[18px] shrink-0 text-berry"
                aria-hidden="true"
              >
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>
                <span className="font-semibold">
                  {de ? "Garantiert." : "Guaranteed."}
                </span>{" "}
                {tier.guarantee}
              </span>
            </p>
          )}

          <div className="mt-auto pt-8">
            <Link
              href={ctaHref}
              className={
                tier.highlighted
                  ? "font-display flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-base font-medium text-night transition hover:bg-ink/85"
                  : "font-display flex min-h-12 w-full items-center justify-center rounded-full bg-ink px-5 py-3 text-base font-medium text-night transition hover:bg-ink/85"
              }
            >
              {tier.cta}
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
