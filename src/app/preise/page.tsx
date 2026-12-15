import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import { pageMeta } from "@/lib/seo";
import { getLang, type Lang } from "@/lib/i18n";
import PricingCards, { PriceCheck } from "@/components/PricingCards";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = pageMeta({
  title: "Pricing",
  description:
    "Myulo pricing: Free free forever, Basic €29, Pro €59 per month. Paid plans carry a match guarantee — matches above your threshold every month, or the month is free.",
  path: "/preise",
});

type Tier = {
  name: string;
  price: string;
  note: string;
  cta: string;
  highlighted?: boolean;
  guarantee?: string;
  features: string[];
};

function tiersFor(lang: Lang): Tier[] {
  const de = lang === "de";
  return [
    {
      name: "Free",
      price: "€0",
      note: de ? "für immer kostenlos" : "free forever",
      cta: de ? "Free sichern" : "Reserve Free",
      features: de
        ? [
            "Projekte von 1 Plattform in einer Ansicht",
            "Matching-Score mit Begründung",
            "Tägliche Projekt-Übersicht",
            "1 Bewerbung pro Tag",
          ]
        : [
            "Projects from 1 platform in one view",
            "Matching score with a reason",
            "Daily project overview",
            "1 application per day",
          ],
    },
    {
      name: "Basic",
      price: "€29",
      note: de ? "pro Monat" : "per month",
      cta: de ? "Basic sichern" : "Reserve Basic",
      highlighted: true,
      guarantee: de
        ? "Mindestens 3 Matches über deiner Schwelle jeden Monat — sonst ist der Monat frei."
        : "At least 3 matches above your threshold every month — or that month is free.",
      features: de
        ? [
            "Alle Plattformen in einer Ansicht",
            "Matching-Score mit Begründung",
            "Bewerbungsentwürfe aus der Ausschreibung geschrieben",
            "Master-Profil mit Plattform-Sync",
            "Bis zu 5 Bewerbungen pro Tag",
          ]
        : [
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
      note: de ? "pro Monat" : "per month",
      cta: de ? "Pro sichern" : "Reserve Pro",
      guarantee: de
        ? "Mindestens 5 Matches über deiner Schwelle jeden Monat — die Bewerbungen des Agenten zählen mit — sonst ist der Monat frei."
        : "At least 5 matches above your threshold every month — and the agent's applications count towards it — or that month is free.",
      features: de
        ? [
            "Alles aus Basic",
            "Neue Matches zuerst in deiner Ansicht",
            "Follow-up-Automatisierung",
            "Antwortquoten-Analytik für deinen Score",
            "Prioritäts-Support",
          ]
        : [
            "Everything in Basic",
            "New matches first in your view",
            "Follow-up automation",
            "Reply-rate analytics for your score",
            "Priority support",
          ],
    },
  ];
}

function comparisonFor(lang: Lang): { label: string; values: [string, string, string] }[] {
  const de = lang === "de";
  const yes = de ? "Ja" : "Yes";
  const all = de ? "Alle" : "All";
  return [
    { label: de ? "Plattformen in der Ansicht" : "Platforms in the view", values: ["1", all, all] },
    { label: de ? "Matching-Score mit Begründung" : "Matching score with a reason", values: [yes, yes, yes] },
    { label: de ? "Bewerbungsentwürfe" : "Application drafts", values: ["–", yes, yes] },
    { label: de ? "Master-Profil & Sync" : "Master profile & sync", values: ["–", yes, yes] },
    { label: de ? "Bewerbungen pro Tag" : "Applications per day", values: ["1", "5", "5"] },
    {
      label: de ? "Match-Garantie" : "Match guarantee",
      values: de
        ? ["–", "3+ Matches über deiner Schwelle", "5+ Matches, Agent-Bewerbungen zählen"]
        : ["–", "3+ matches above your threshold", "5+ matches, agent applications count"],
    },
    { label: de ? "Follow-up-Automatisierung" : "Follow-up automation", values: ["–", "–", yes] },
    { label: de ? "Antwortquoten-Analytik" : "Reply-rate analytics", values: ["–", "–", yes] },
  ];
}

export default async function PreisePage() {
  const lang = await getLang();
  const de = lang === "de";
  const tiers = tiersFor(lang);
  const comparison = comparisonFor(lang);
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-20 sm:pt-32 sm:pb-24">
        <h1 className="font-display t-page max-w-3xl text-ink">
          {de
            ? "Preise. Die Startpreise — du zahlst vor dem Launch nichts, monatlich kündbar, keine Einrichtungsgebühr."
            : "Pricing. The launch prices — you pay nothing before launch, cancel monthly, no setup fee."}
        </h1>

        <div className="mt-12">
          <PricingCards tiers={tiers} de={de} ctaHref="#warteliste" />
        </div>

        {/* Warteliste direkt auf dieser Seite (Bounce-Fix 9. Dez. 2026):
            Die Karten-CTAs sprangen bisher auf die Startseite zurück —
            jetzt endet der Klick hier im Formular, ohne Seitenwechsel. */}
        <div id="warteliste" className="mt-20 max-w-3xl scroll-mt-24">
          <h2 className="font-display t-h2 text-ink">
            {de
              ? "Sichere dir deinen Plan zum Launch — der Eintrag ist kostenlos und verpflichtet zu nichts."
              : "Reserve your plan for launch — joining is free and commits you to nothing."}
          </h2>
          <div className="mt-8">
            <WaitlistForm />
          </div>
        </div>

        <h2 className="font-display t-h2 mt-16 text-ink">
          {de ? "Im Vergleich" : "Side by side"}
        </h2>
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[560px] [border-collapse:separate] [border-spacing:0_6px] text-left">
            <thead>
              <tr className="text-sm">
                <th className="px-5 py-2 font-medium text-fog">{de ? "Funktion" : "Feature"}</th>
                <th className="px-5 py-2 font-display font-medium text-ink">Free</th>
                <th className="px-5 py-2 font-display font-medium text-berry">Basic</th>
                <th className="px-5 py-2 font-display font-medium text-ink">Pro</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((row) => (
                <tr key={row.label}>
                  <td className="rounded-l-[18px] bg-panel px-5 py-4 text-[15px] font-medium text-ink">
                    {row.label}
                  </td>
                  {row.values.map((v, i) => (
                    <td
                      key={i}
                      className={`bg-panel px-5 py-4 text-[15px] text-mist ${i === row.values.length - 1 ? "rounded-r-[18px]" : ""}`}
                    >
                      {v === (de ? "Ja" : "Yes") ? (
                        <PriceCheck className="h-[22px] w-[22px]" />
                      ) : v === "–" ? (
                        <span className="text-fog">–</span>
                      ) : (
                        v
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="font-display t-h2 mt-16 text-ink">
          {de ? "In jedem Plan enthalten" : "Included in every plan"}
        </h2>
        <div className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-3">
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              {de ? "Deine Regeln, immer" : "Your rules, always"}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-mist">
              {de
                ? "Du setzt Mindest-Score und Tageslimit. Der Agent bewirbt sich innerhalb dieser Grenzen oder wartet auf deine Freigabe. Entwürfe nutzen nur dein hinterlegtes Profil."
                : "Minimum score, daily limit — your call. Inside them the agent applies, or waits for your approval. Drafts use only your stored profile."}
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              {de ? "Deine Konten bleiben deine" : "Your accounts stay yours"}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-mist">
              {de
                ? "Der Agent arbeitet in deinen eigenen eingeloggten Sitzungen, gespeist aus deinen Alerts und offiziellen Schnittstellen. Keine gespeicherten Plattform-Passwörter, kein Scraping."
                : "The agent works in your own signed-in sessions, fed by your alerts and official interfaces. No stored platform passwords, no scraping."}
            </p>
          </div>
          <div>
            <h3 className="font-display text-base font-semibold text-ink">
              {de ? "Die Obergrenze ist Teil des Produkts" : "The cap is part of the product"}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-mist">
              {de
                ? "Höchstens 5 Bewerbungen pro Tag, nur über deinem Mindest-Score — in jedem Plan, auch in Pro."
                : "At most 5 applications a day, only above your minimum score — in every plan, including Pro."}
            </p>
          </div>
        </div>

        <p className="mt-10 max-w-3xl text-[15px] leading-relaxed text-fog">
          {de
            ? "Alle Preise zzgl. MwSt. Der Eintrag in die Warteliste ist kostenlos und begründet kein Abo; bezahlte Pläne starten zum Launch und sind monatlich kündbar."
            : "All prices exclude VAT. Joining the waitlist is free and creates no subscription; paid plans start at launch and can be cancelled monthly."}
        </p>
      </section>

      <SiteEnd />
    </main>
  );
}
