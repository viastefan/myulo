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

export default function FaqPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-14 pb-20">
        <h1 className="font-display t-page max-w-3xl text-ink">
          Questions, honestly answered.
        </h1>
        <p className="lead mt-5 max-w-2xl text-mist">
          Direct answers on how Myulo works, what it costs, and what it
          deliberately does not do. If your question is not covered here,
          the support chat on this page reaches us directly.
        </p>

        <div className="mt-12 max-w-4xl">
          <FaqAccordion items={faqs} />
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
