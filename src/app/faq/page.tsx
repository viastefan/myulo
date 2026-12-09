import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import FaqAccordion from "@/components/FaqAccordion";
import { faqs } from "@/lib/faqs";
import { pageMeta } from "@/lib/seo";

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

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-night">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <SiteHeader />

      <section className="shell pt-14 pb-20 sm:pt-20 sm:pb-24">
        <h1 className="font-display t-page max-w-3xl text-ink">
          Questions, honestly answered — how Myulo works, what it costs,
          and what it deliberately does not do.
        </h1>

        <div className="mt-12 max-w-4xl">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
