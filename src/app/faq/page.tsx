import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FaqAccordion from "@/components/FaqAccordion";
import { faqs, faqsFor } from "@/lib/faqs";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";

export const metadata: Metadata = pageMeta({
  title: "FAQ",
  description:
    "Direct answers: Is Myulo spam? Where do the projects come from? Is it allowed, what does it cost, and how is your data handled?",
  path: "/faq",
});

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default async function FaqPage() {
  const lang = await getLang();
  return (
    <main className="min-h-screen bg-night">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader />

      <section className="shell pt-20 pb-20 sm:pt-32 sm:pb-24">
        <h1 className="font-display t-page max-w-3xl text-ink">
          {lang === "de"
            ? "Fragen, ehrlich beantwortet — wie Myulo funktioniert, was es kostet und was es bewusst nicht tut."
            : "Questions, honestly answered — how Myulo works, what it costs, and what it deliberately does not do."}
        </h1>

        <div className="mt-12 max-w-4xl">
          <FaqAccordion items={faqsFor(lang)} />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
