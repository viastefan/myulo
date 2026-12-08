import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Pricing",
  description:
    "Myulo pricing: Free free forever, Basic €29, Pro €59 per month. No mass applications — quality over volume.",
  path: "/preise",
});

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
    price: "€0",
    note: "free forever",
    cta: "Reserve Free",
    features: [
      "Projects from 1 platform in one view",
      "Matching score with a reason",
      "Daily project overview",
      "1 application per day",
    ],
  },
  {
    name: "Basic",
    price: "€29",
    note: "per month",
    cta: "Reserve Basic",
    highlighted: true,
    features: [
      "All 6 platforms in one view",
      "Matching score with a reason",
      "Application drafts written from the job post",
      "Master profile with platform sync",
      "Up to 5 applications per day",
    ],
  },
  {
    name: "Pro",
    price: "€59",
    note: "per month",
    cta: "Reserve Pro",
    features: [
      "Everything in Basic",
      "New matches first in your view",
      "Follow-up automation",
      "Reply-rate analytics for your score",
      "Priority support",
    ],
  },
];

const comparison: { label: string; values: [string, string, string] }[] = [
  { label: "Platforms in the view", values: ["1", "Alle 6", "Alle 6"] },
  { label: "Matching score with a reason", values: ["Yes", "Yes", "Yes"] },
  { label: "Application drafts", values: ["–", "Yes", "Yes"] },
  { label: "Master profile & sync", values: ["–", "Yes", "Yes"] },
  { label: "Applications per day", values: ["1", "5", "5"] },
  { label: "Follow-up automation", values: ["–", "–", "Yes"] },
  { label: "Reply-rate analytics", values: ["–", "–", "Yes"] },
];

export default function PreisePage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl font-bold text-ink">
          Pricing.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          Myulo hasn't launched yet — the waitlist is currently
          open. These prices apply at launch. Cancel monthly, no
          setup fee.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={
                tier.highlighted
                  ? "card-shadow flex flex-col rounded-2xl bg-ink p-8 text-night"
                  : "flex flex-col rounded-2xl bg-panel p-8 ring-1 ring-ink/10"
              }
            >
              <h2
                className={`font-display text-[15px] font-semibold ${
                  tier.highlighted ? "text-night" : "text-ink"
                }`}
              >
                {tier.name}
              </h2>
              <p
                className={`font-display mt-4 text-3xl font-bold tracking-tight ${
                  tier.highlighted ? "text-night" : "text-ink"
                }`}
              >
                {tier.price}
              </p>
              <p
                className={`mt-1 text-sm ${
                  tier.highlighted ? "text-night" : "text-fog"
                }`}
              >
                {tier.note}
              </p>
              <ul
                className={`mt-6 flex flex-1 flex-col gap-2.5 leading-relaxed ${
                  tier.highlighted ? "text-night" : "text-mist"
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
                href="/#warteliste"
                className={
                  tier.highlighted
                    ? "mt-8 inline-flex min-h-9 items-center justify-center rounded-full bg-night px-5 py-2 text-sm font-semibold text-ink transition hover:bg-night/85"
                    : "mt-8 inline-flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-semibold text-night transition hover:bg-ink/85"
                }
              >
                {tier.cta}
              </Link>
            </div>
          ))}
        </div>

        <h2 className="font-display t-h2 mt-20 font-semibold text-ink">
          Side by side
        </h2>
        <div className="mt-8 overflow-x-auto rounded-2xl bg-panel ring-1 ring-ink/10">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-ink/8 text-sm">
                <th className="px-6 py-4 font-semibold text-fog">Feature</th>
                <th className="px-6 py-4 font-display font-semibold text-ink">Free</th>
                <th className="px-6 py-4 font-display font-semibold text-ink">Basic</th>
                <th className="px-6 py-4 font-display font-semibold text-ink">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/6">
              {comparison.map((row) => (
                <tr key={row.label}>
                  <td className="px-6 py-4 font-medium text-ink">{row.label}</td>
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
          All prices exclude VAT. The cap of at most 5 applications per
          day applies to every plan — it is part of the product, not a
          limit you can buy your way out of.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
