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

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
    </svg>
  );
}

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
      "All platforms in one view",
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
  { label: "Platforms in the view", values: ["1", "All", "All"] },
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

      <section className="shell pt-14 pb-20 sm:pb-24">
        <h1 className="font-display t-page max-w-3xl text-ink">
          Pricing. The launch prices — you pay nothing before launch,
          cancel monthly, no setup fee.
        </h1>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {tiers.map((tier) =>
            tier.highlighted ? (
              <div
                key={tier.name}
                className="glass card-shadow relative flex flex-col overflow-hidden rounded-[20px] p-6"
              >
                {/* Sheen: one soft light reflex across the top of the glass */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[radial-gradient(ellipse_70%_100%_at_30%_0%,rgba(255,255,255,0.16),transparent_70%)]"
                />
                <h2 className="font-display relative text-sm font-medium text-ink">
                  {tier.name}
                </h2>
                <p className="font-display relative mt-3 text-[28px] leading-none font-medium tracking-tight text-ink">
                  {tier.price}
                </p>
                <p className="relative mt-1 text-[13px] text-fog">{tier.note}</p>
                <ul className="relative mt-5 flex flex-1 flex-col gap-2 text-sm leading-relaxed text-mist">
                  {tier.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <CheckIcon className="mt-0.5 w-4 shrink-0 text-accent" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/#warteliste"
                  className="glass-btn font-display relative mt-6 inline-flex min-h-9 items-center justify-center rounded-full px-5 py-2 text-sm font-medium"
                >
                  {tier.cta}
                </Link>
              </div>
            ) : (
              <div
                key={tier.name}
                className="card-shadow flex flex-col rounded-[20px] bg-panel p-6 ring-1 ring-ink/10"
              >
                <h2 className="font-display text-sm font-medium text-ink">
                  {tier.name}
                </h2>
                <p className="font-display mt-3 text-[28px] leading-none font-medium tracking-tight text-ink">
                  {tier.price}
                </p>
                <p className="mt-1 text-[13px] text-fog">{tier.note}</p>
                <ul className="mt-5 flex flex-1 flex-col gap-2 text-sm leading-relaxed text-mist">
                  {tier.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <CheckIcon className="mt-0.5 w-4 shrink-0 text-accent" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/#warteliste"
                  className="font-display mt-6 inline-flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                >
                  {tier.cta}
                </Link>
              </div>
            ),
          )}
        </div>

        <h2 className="font-display t-h2 mt-16 text-ink">
          Side by side
        </h2>
        <div className="mt-8 overflow-x-auto rounded-[20px] bg-panel ring-1 ring-ink/10">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr className="border-b border-ink/8 text-sm">
                <th className="px-6 py-3.5 font-medium text-fog">Feature</th>
                <th className="px-6 py-3.5 font-display font-medium text-ink">Free</th>
                <th className="px-6 py-3.5 font-display font-medium text-ink">Basic</th>
                <th className="px-6 py-3.5 font-display font-medium text-ink">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/6">
              {comparison.map((row) => (
                <tr key={row.label}>
                  <td className="px-6 py-3.5 font-medium text-ink">{row.label}</td>
                  {row.values.map((v, i) => (
                    <td key={i} className="px-6 py-3.5 text-mist">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="font-display t-h2 mt-16 text-ink">
          Included in every plan
        </h2>
        <div className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-3">
          <div>
            <h3 className="font-display text-[15px] font-medium text-ink">
              Approval, always
            </h3>
            <p className="mt-2 leading-relaxed text-mist">
              Myulo drafts; you review and send. No plan removes the
              approval step, and no draft uses anything beyond your stored
              profile.
            </p>
          </div>
          <div>
            <h3 className="font-display text-[15px] font-medium text-ink">
              Your accounts stay yours
            </h3>
            <p className="mt-2 leading-relaxed text-mist">
              Projects arrive via your own alerts or official interfaces.
              Myulo stores no platform passwords and does not scrape.
            </p>
          </div>
          <div>
            <h3 className="font-display text-[15px] font-medium text-ink">
              The cap is part of the product
            </h3>
            <p className="mt-2 leading-relaxed text-mist">
              At most 5 applications a day, only above your minimum score —
              in every plan, including Pro.
            </p>
          </div>
        </div>

        <p className="mt-10 max-w-3xl leading-relaxed text-fog">
          All prices exclude VAT. Joining the waitlist is free and creates
          no subscription; paid plans start at launch and can be cancelled
          monthly.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}
