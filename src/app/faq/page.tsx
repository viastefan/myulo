import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import FaqAccordion from "@/components/FaqAccordion";
import WaitlistSection from "@/components/WaitlistSection";
import { faqsFor } from "@/lib/faqs";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = pageMeta({
  title: "FAQ",
  description:
    "Direct answers: What is Myulo? How does the matching work? What the AI Efficiency Score and the Trust Record are, what it costs, and how your data is handled.",
  path: "/faq",
});

export default async function FaqPage() {
  const lang = await getLang();
  const de = lang === "de";
  const items = faqsFor(lang);
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader />

      <section className="shell pt-20 pb-20 sm:pt-32 sm:pb-24">
        <h1 className="font-display t-page max-w-3xl text-ink">
          {de
            ? "Fragen, ehrlich beantwortet — wie Myulo funktioniert, was es kostet und was es bewusst nicht tut."
            : "Questions, honestly answered — how Myulo works, what it costs, and what it deliberately does not do."}
        </h1>

        <div className="mt-12 max-w-4xl">
          <FaqAccordion items={items} />
        </div>

        <div className="card mt-6 flex max-w-4xl flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
          <div>
            <p className="font-display text-lg font-medium text-ink">
              {de
                ? "Deine Frage ist nicht dabei?"
                : "Your question is not listed?"}
            </p>
            <p className="mt-1.5 max-w-md leading-relaxed text-mist">
              {de
                ? "Die Doku erklärt die Abläufe im Detail — und der Support antwortet persönlich, meist innerhalb eines Werktages."
                : "The docs explain the workflows in detail — and support answers personally, usually within one working day."}{" "}
              {de ? (
                <>
                  Oder{" "}
                  <Link
                    href="#warteliste"
                    className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                  >
                    trag dich auf der Warteliste ein
                  </Link>{" "}
                  — wir schreiben dir, sobald die Beta startet.
                </>
              ) : (
                <>
                  Or{" "}
                  <Link
                    href="#warteliste"
                    className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                  >
                    join the waitlist
                  </Link>{" "}
                  — we will email you as soon as the beta starts.
                </>
              )}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/docs"
              className="btn btn-soft min-h-[44px] px-5 text-[15px]"
            >
              {de ? "Zur Doku" : "Read the docs"}
            </Link>
            <Link
              href="/docs/score"
              className="btn btn-soft min-h-[44px] px-5 text-[15px]"
            >
              {de ? "Score-Doku" : "Score docs"}
            </Link>
            <Link
              href="/docs/trust-record"
              className="btn btn-soft min-h-[44px] px-5 text-[15px]"
            >
              Trust Record
            </Link>
            <Link
              href="/support"
              className="btn btn-primary min-h-[44px] px-5 text-[15px]"
            >
              Support
            </Link>
          </div>
        </div>

        {/* Wartelisten-Abschluss direkt auf dieser Seite (UX-Fix
            9. Dez. 2026, zweite Runde) — Ziel des Textlinks oben und
            des Header-CTAs auf dieser Seite. */}
        <WaitlistSection />
      </section>

      <SiteEnd />
    </main>
  );
}
