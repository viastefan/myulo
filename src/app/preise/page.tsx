import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Preise – Myulo",
  description:
    "Myulo Preise: Free für immer kostenlos, Basis 29 €, Pro 59 € pro Monat. Keine Massenbewerbungen – Qualität statt Volumen.",
};

type Tier = {
  name: string;
  price: string;
  note: string;
  cta: string;
  highlighted?: boolean;
  features: string[];
};

const tiers: Tier[] = [
  {
    name: "Free",
    price: "0 €",
    note: "für immer kostenlos",
    cta: "Kostenlos starten",
    features: [
      "1 Plattform verbunden",
      "Matching-Score mit Begründung",
      "Tägliche Projekt-Übersicht",
      "1 Bewerbung pro Tag",
    ],
  },
  {
    name: "Basis",
    price: "29 €",
    note: "pro Monat",
    cta: "Basis wählen",
    highlighted: true,
    features: [
      "Alle 6 Plattformen verbunden",
      "Matching-Score mit Begründung",
      "Bewerbungsentwürfe aus der Ausschreibung",
      "Master-Profil mit Plattform-Sync",
      "Bis zu 5 Bewerbungen pro Tag",
    ],
  },
  {
    name: "Pro",
    price: "59 €",
    note: "pro Monat",
    cta: "Pro wählen",
    features: [
      "Alles aus Basis",
      "Priorisierte Matches in Echtzeit",
      "Follow-up-Automatisierung",
      "Antwortquoten-Auswertung für deinen Score",
      "Bevorzugter Support",
    ],
  },
];

const comparison: { label: string; values: [string, string, string] }[] = [
  { label: "Verbundene Plattformen", values: ["1", "Alle 6", "Alle 6"] },
  { label: "Matching-Score mit Begründung", values: ["Ja", "Ja", "Ja"] },
  { label: "Bewerbungsentwürfe", values: ["–", "Ja", "Ja"] },
  { label: "Master-Profil & Sync", values: ["–", "Ja", "Ja"] },
  { label: "Bewerbungen pro Tag", values: ["1", "5", "5, priorisiert"] },
  { label: "Follow-up-Automatisierung", values: ["–", "–", "Ja"] },
  { label: "Antwortquoten-Auswertung", values: ["–", "–", "Ja"] },
];

export default function PreisePage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="mx-auto w-full max-w-6xl px-6 pt-12 pb-24">
        <h1 className="font-display max-w-3xl text-5xl leading-[1.05] font-black tracking-tight text-white sm:text-6xl">
          Ein gewonnener Projekttag zahlt den Monat.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
          Myulo kostet weniger als ein einziger Tagessatz – und spart dir
          jede Woche Stunden an Suchen, Kopieren und Formulieren. Monatlich
          kündbar, keine Einrichtungsgebühr.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={
                tier.highlighted
                  ? "flex flex-col rounded-3xl bg-white p-8 text-night"
                  : "flex flex-col rounded-3xl bg-panel p-8 ring-1 ring-white/8"
              }
            >
              <h2
                className={`font-display text-xl font-extrabold ${
                  tier.highlighted ? "text-night" : "text-white"
                }`}
              >
                {tier.name}
              </h2>
              <p
                className={`font-display mt-4 text-5xl font-black ${
                  tier.highlighted ? "text-night" : "text-white"
                }`}
              >
                {tier.price}
              </p>
              <p
                className={`mt-1 text-sm ${
                  tier.highlighted ? "text-night/50" : "text-fog"
                }`}
              >
                {tier.note}
              </p>
              <ul
                className={`mt-6 flex flex-1 flex-col gap-2.5 leading-relaxed ${
                  tier.highlighted ? "text-night/80" : "text-mist"
                }`}
              >
                {tier.features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <span aria-hidden="true">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/login"
                className={
                  tier.highlighted
                    ? "mt-8 rounded-xl bg-night px-5 py-3 text-center font-semibold text-white transition hover:bg-night/85"
                    : "mt-8 rounded-xl bg-white px-5 py-3 text-center font-semibold text-night transition hover:bg-white/85"
                }
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <h2 className="font-display mt-20 text-3xl font-black tracking-tight text-white">
          Im Vergleich
        </h2>
        <div className="mt-8 overflow-x-auto rounded-3xl bg-panel ring-1 ring-white/8">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-white/8 text-sm">
                <th className="px-6 py-4 font-semibold text-fog">Leistung</th>
                <th className="px-6 py-4 font-display font-extrabold text-white">Free</th>
                <th className="px-6 py-4 font-display font-extrabold text-white">Basis</th>
                <th className="px-6 py-4 font-display font-extrabold text-white">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {comparison.map((row) => (
                <tr key={row.label}>
                  <td className="px-6 py-4 font-medium text-white">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="px-6 py-4 text-mist">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-8 max-w-3xl leading-relaxed text-fog">
          Alle Preise verstehen sich zzgl. MwSt. Der Deckel von maximal 5
          Bewerbungen pro Tag gilt in jedem Tarif – er ist Teil des Produkts,
          kein Limit, das man wegkaufen kann.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
