import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import WaitlistSection from "@/components/WaitlistSection";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = pageMeta({
  title: "Support",
  description:
    "Questions about Myulo? Write to us — a person answers, usually within one working day. Plus the fastest routes to help yourself.",
  path: "/support",
});

export default async function SupportPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            Support
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            {de
              ? "Schreib uns, und ein Mensch antwortet — meist innerhalb eines Werktages. Für die meisten Fragen ist die Doku schneller."
              : "Write to us and a person answers — usually within one working day. For most questions, the docs are faster."}
          </p>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="mailto:stefandirnberger@viawen.com"
            className="press flex flex-col rounded-[24px] bg-ink p-6 text-night"
          >
            <span className="font-display text-lg font-medium">
              {de ? "Schreib uns" : "Email us"}
            </span>
            <span className="mt-2 text-sm leading-relaxed text-night/70">
              {de
                ? "stefandirnberger@viawen.com — für alles: Konto, Postings, Abrechnung, Feedback."
                : "stefandirnberger@viawen.com — for everything: account, postings, billing, feedback."}
            </span>
          </a>
          <Link
            href="/docs"
            className="press flex flex-col card p-6"
          >
            <span className="font-display text-lg font-medium text-ink">
              {de ? "Dokumentation" : "Documentation"}
            </span>
            <span className="mt-2 text-sm leading-relaxed text-mist">
              {de
                ? "Erste Schritte, Matching, der Agent, Direkt-Jobs und der Trust Record — kurz erklärt."
                : "Getting started, matching, the agent, direct jobs and the Trust Record — explained shortly."}
            </span>
          </Link>
          <Link
            href="/faq"
            className="press flex flex-col card p-6"
          >
            <span className="font-display text-lg font-medium text-ink">
              FAQ
            </span>
            <span className="mt-2 text-sm leading-relaxed text-mist">
              {de
                ? "Die häufigsten Fragen zu Kosten, Verbindungen und wie Myulo funktioniert."
                : "The most common questions about cost, connections and how Myulo works."}
            </span>
          </Link>
        </div>

        <div className="mt-12 max-w-3xl">
          <h2 className="font-display text-xl font-medium text-ink">
            {de ? "Der Support-Chat auf jeder Seite" : "The support chat on every page"}
          </h2>
          <p className="mt-3 leading-relaxed text-mist">
            {de
              ? "Der „Support“-Button unten rechts beantwortet die häufigsten Fragen sofort und nimmt deine Nachricht entgegen, wenn er es nicht kann. Nichts, was du dort schreibst, geht verloren — es erreicht dasselbe Postfach wie die E-Mail oben."
              : "The “Support” button at the bottom right answers the most common questions immediately and takes your message when it can’t. Nothing you write there is lost — it reaches the same inbox as the email above."}
          </p>
        </div>

        {/* Wartelisten-Abschluss direkt auf dieser Seite (UX-Fix
            9. Dez. 2026, zweite Runde) — Ziel des Header-CTAs hier. */}
        <WaitlistSection />
      </section>

      <SiteEnd />
    </main>
  );
}
