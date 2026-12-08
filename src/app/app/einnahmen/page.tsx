import { demoEarnings } from "@/lib/data";
import DemoBadge from "@/components/DemoBadge";

const eur = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const cardClass =
  "card-shadow rounded-2xl bg-panel p-6 ring-1 ring-ink/10 sm:p-7";

const statusClass: Record<string, string> = {
  Offen: "bg-transparent text-ink ring-1 ring-ink/25",
  Bezahlt: "bg-ink/10 text-ink",
};

export default function EinnahmenPage() {
  const total = demoEarnings.monthly.reduce((sum, m) => sum + m.amount, 0);
  const max = Math.max(...demoEarnings.monthly.map((m) => m.amount));
  const currentLabel =
    demoEarnings.monthly[demoEarnings.monthly.length - 1].label;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          Einnahmen
        </h1>
        <DemoBadge />
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Deine Umsätze aus allen Projekten – egal, von welcher Plattform sie
        kamen. Alle Zahlen auf dieser Seite sind Demo-Daten.
      </p>

      {/* Kennzahlen */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className={cardClass}>
          <p className="text-xs font-semibold tracking-wider text-fog uppercase">
            {demoEarnings.currentMonthLabel}
          </p>
          <p className="font-display mt-3 text-3xl font-bold tracking-tight text-ink">
            {eur.format(demoEarnings.currentMonth)}
          </p>
          <p className="mt-1.5 text-sm text-fog">Laufender Monat</p>
        </div>
        <div className={cardClass}>
          <p className="text-xs font-semibold tracking-wider text-fog uppercase">
            Ausstehend
          </p>
          <p className="font-display mt-3 text-3xl font-bold tracking-tight text-ink">
            {eur.format(demoEarnings.outstanding)}
          </p>
          <p className="mt-1.5 text-sm text-fog">
            {demoEarnings.outstandingCount} offene Posten
          </p>
        </div>
        <div className={cardClass}>
          <p className="text-xs font-semibold tracking-wider text-fog uppercase">
            Jul – Dez 2026
          </p>
          <p className="font-display mt-3 text-3xl font-bold tracking-tight text-ink">
            {eur.format(total)}
          </p>
          <p className="mt-1.5 text-sm text-fog">Letzte 6 Monate</p>
        </div>
      </div>

      {/* Verlauf */}
      <div className={`${cardClass} mt-4`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-semibold text-ink">
            Verlauf
          </h2>
          <span className="text-sm text-fog">
            Monatliche Einnahmen · Demo-Daten
          </span>
        </div>
        <figure
          className="mt-8"
          role="img"
          aria-label={`Balkendiagramm der monatlichen Demo-Einnahmen: ${demoEarnings.monthly
            .map((m) => `${m.label} ${eur.format(m.amount)}`)
            .join(", ")}`}
        >
          <div className="flex h-44 items-end gap-3 sm:gap-5">
            {demoEarnings.monthly.map((m) => {
              const isCurrent = m.label === currentLabel;
              return (
                <div
                  key={m.label}
                  className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2.5"
                >
                  <span
                    className={`text-xs whitespace-nowrap ${
                      isCurrent
                        ? "font-bold text-ink"
                        : "font-medium text-fog"
                    }`}
                  >
                    {eur.format(m.amount)}
                  </span>
                  <div
                    title={`${m.label}: ${eur.format(m.amount)}`}
                    className={`w-full max-w-16 rounded-t-lg transition ${
                      isCurrent
                        ? "bg-ink"
                        : "bg-ink/20 hover:bg-ink/35"
                    }`}
                    style={{ height: `${Math.round((m.amount / max) * 100)}%` }}
                  />
                  <span
                    className={`text-xs ${
                      isCurrent
                        ? "font-bold text-ink"
                        : "font-medium text-fog"
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </figure>
      </div>

      {/* Rechnungen & Posten */}
      <div className={`${cardClass} mt-4`}>
        <h2 className="font-display text-lg font-semibold text-ink">
          Rechnungen &amp; Posten
        </h2>
        <ul className="mt-4 flex flex-col divide-y divide-ink/[0.06]">
          {demoEarnings.invoices.map((inv) => (
            <li
              key={inv.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 py-4 first:pt-1 last:pb-0"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-semibold text-ink">
                  {inv.label}
                </span>
                <span className="mt-0.5 block truncate text-sm text-fog">
                  {inv.project} · {inv.due}
                </span>
              </span>
              <span className="font-display text-base font-bold text-ink">
                {eur.format(inv.amount)}
              </span>
              <span
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass[inv.status]}`}
              >
                {inv.status}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 max-w-2xl text-sm leading-relaxed text-fog">
        Demo-Daten: In der Beta fließen hier deine echten Projekt-Umsätze
        ein, sobald Projekte über Myulo laufen – inklusive offener Posten
        und Fälligkeiten.
      </p>
    </>
  );
}
