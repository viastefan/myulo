import Link from "next/link";

/**
 * Preise als Karten (Design-Paket Preise, Masterplan Kap. 13/Preise):
 * Jede Stufe eine eigene Box, die empfohlene Stufe dezent in Petrol
 * hervorgehoben (Ring + Badge), Feature-Haken als runde Petrol-Chips
 * mit weißem Haken (Icon-Chip wie ein App-Icon, kein nacktes Zeichen),
 * straffer Listen-Rhythmus, Feature-Text 16 px in voller Schriftfarbe —
 * auch mobil klar lesbar (keine blassen Grautöne für echte Inhalte).
 * Muster aus der Dribbble-Recherche (Referenz-Notiz im Masterplan):
 * eine Stufe gewinnt sichtbar, große Preis-Ziffer als Anker, Karten
 * mit großzügigem Abstand als getrennte Entscheidungen.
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

/** Runder Petrol-Chip mit weißem Haken — das Feature-Zeichen überall. */
export function PriceCheck({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#0a5c63] ${className}`}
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
}: {
  tiers: PriceTier[];
  de: boolean;
}) {
  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-3">
      {tiers.map((tier) => (
        <article
          key={tier.name}
          className={
            tier.highlighted
              ? "flex flex-col rounded-[28px] bg-[#0a5c63]/[0.05] p-7 ring-2 ring-[#0a5c63] sm:p-8"
              : "flex flex-col rounded-[28px] bg-panel p-7 sm:p-8"
          }
        >
          {tier.highlighted && (
            <span className="mb-5 inline-flex w-fit rounded-full bg-[#0a5c63] px-3.5 py-1.5 text-[13px] font-semibold text-white">
              {de ? "Empfohlen" : "Recommended"}
            </span>
          )}
          <h3 className="font-display text-lg font-semibold text-ink">
            {tier.name}
          </h3>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-[44px] leading-none font-semibold tracking-tight text-ink">
              {tier.price}
            </span>
            <span className="text-[15px] font-medium text-ink/60">
              {tier.note}
            </span>
          </p>

          <ul className="mt-7 space-y-2.5">
            {tier.features.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <PriceCheck />
                <span className="text-base leading-snug text-ink">{f}</span>
              </li>
            ))}
          </ul>

          {tier.guarantee && (
            <p className="mt-6 flex items-start gap-2.5 rounded-2xl bg-[#0a5c63]/[0.07] p-4 text-[15px] leading-relaxed text-ink">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#0a5c63]"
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
              href="/#warteliste"
              className={
                tier.highlighted
                  ? "font-display flex min-h-12 w-full items-center justify-center rounded-full bg-[#0a5c63] px-5 py-3 text-base font-medium text-white transition hover:bg-[#0a5c63]/90"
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
