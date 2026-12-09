import { demoEarnings } from "@/lib/data";
import DemoBadge from "@/components/DemoBadge";

const eur = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});

const statusClass: Record<string, string> = {
  Open: "bg-ink/[0.07] text-ink/70",
  Paid: "bg-accent/15 text-accent",
};

function KpiStat({
  label,
  value,
  sub,
}: {
  label: string;
  value: React.ReactNode;
  sub: string;
}) {
  return (
    <div className="py-5 max-sm:first:pt-0 sm:px-6 sm:first:pl-0 sm:last:pr-0">
      <p className="font-display text-4xl font-medium tracking-tight text-ink">
        {value}
      </p>
      <p className="mt-2 text-sm font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-[13px] text-ink/50">{sub}</p>
    </div>
  );
}

export default function EinnahmenPage() {
  const total = demoEarnings.monthly.reduce((sum, m) => sum + m.amount, 0);
  const max = Math.max(...demoEarnings.monthly.map((m) => m.amount));
  const currentLabel =
    demoEarnings.monthly[demoEarnings.monthly.length - 1].label;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">
          Earnings
        </h1>
        <DemoBadge />
      </div>

      {/* Kennzahlen als ruhiger Index statt Karten */}
      <div className="mt-9 grid border-y border-ink/10 max-sm:divide-y max-sm:divide-ink/10 sm:grid-cols-3 sm:divide-x sm:divide-ink/10">
        <KpiStat
          label={demoEarnings.currentMonthLabel}
          value={eur.format(demoEarnings.currentMonth)}
          sub="Current month"
        />
        <KpiStat
          label="Outstanding"
          value={eur.format(demoEarnings.outstanding)}
          sub={`${demoEarnings.outstandingCount} open items`}
        />
        <KpiStat
          label="Jul – Dec 2026"
          value={eur.format(total)}
          sub="Last 6 months"
        />
      </div>

      {/* Verlauf */}
      <section className="mt-10">
        <h2 className="font-display text-lg font-medium text-ink">Trend</h2>
        <figure
          className="mt-7"
          role="img"
          aria-label={`Bar chart of monthly demo earnings: ${demoEarnings.monthly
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
                        ? "font-medium text-ink"
                        : "font-medium text-ink/50"
                    }`}
                  >
                    {eur.format(m.amount)}
                  </span>
                  <div
                    title={`${m.label}: ${eur.format(m.amount)}`}
                    className={`w-full max-w-16 rounded-t-lg transition ${
                      isCurrent
                        ? "bg-accent"
                        : "bg-ink/20 hover:bg-ink/35"
                    }`}
                    style={{ height: `${Math.round((m.amount / max) * 100)}%` }}
                  />
                  <span
                    className={`text-xs ${
                      isCurrent
                        ? "font-medium text-ink"
                        : "font-medium text-ink/50"
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>
        </figure>
      </section>

      {/* Monatsübersicht mit Veränderung zum Vormonat */}
      <section className="mt-10 border-t border-ink/10 pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-medium text-ink">
            Month by month
          </h2>
          <span className="text-[13px] text-ink/50">
            Change vs. previous month
          </span>
        </div>
        <ul className="mt-2 flex flex-col divide-y divide-ink/[0.07]">
          {demoEarnings.monthly.map((m, i) => {
            const prev = i > 0 ? demoEarnings.monthly[i - 1].amount : null;
            const delta = prev !== null ? m.amount - prev : null;
            return (
              <li
                key={m.label}
                className="flex items-baseline justify-between gap-4 py-3"
              >
                <span className="text-sm font-medium text-ink">
                  {m.label} 2026
                </span>
                <span className="flex items-baseline gap-4">
                  <span
                    className={`text-sm ${
                      delta !== null && delta > 0
                        ? "text-accent"
                        : "text-ink/50"
                    }`}
                  >
                    {delta === null
                      ? "—"
                      : `${delta >= 0 ? "+" : "−"}${eur.format(Math.abs(delta))}`}
                  </span>
                  <span className="font-display text-[15px] font-medium text-ink">
                    {eur.format(m.amount)}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Rechnungen & Posten */}
      <section className="mt-10 border-t border-ink/10 pt-8">
        <h2 className="font-display text-lg font-medium text-ink">
          Invoices &amp; items
        </h2>
        <ul className="mt-2 flex flex-col divide-y divide-ink/[0.07]">
          {demoEarnings.invoices.map((inv) => (
            <li
              key={inv.id}
              className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium text-ink">
                  {inv.label}
                </span>
                <span className="mt-0.5 block truncate text-sm text-ink/55">
                  {inv.project} · {inv.due}
                </span>
              </span>
              <span className="font-display text-base font-medium text-ink">
                {eur.format(inv.amount)}
              </span>
              <span
                className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${statusClass[inv.status]}`}
              >
                {inv.status}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
