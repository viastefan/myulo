import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Support",
  description:
    "Questions about Myulo? Write to us — a person answers, usually within one working day. Plus the fastest routes to help yourself.",
  path: "/support",
});

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            Support
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            Write to us and a person answers — usually within one working
            day. For most questions, the docs are faster.
          </p>
        </div>

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <a
            href="mailto:stefandirnberger@viawen.com"
            className="press flex flex-col rounded-[24px] bg-[#0a5c63] p-6 text-white"
          >
            <span className="font-display text-lg font-medium">Email us</span>
            <span className="mt-2 text-sm leading-relaxed text-white/80">
              stefandirnberger@viawen.com — for everything: account,
              postings, billing, feedback.
            </span>
          </a>
          <Link
            href="/docs"
            className="press flex flex-col rounded-[24px] bg-panel p-6"
          >
            <span className="font-display text-lg font-medium text-ink">
              Documentation
            </span>
            <span className="mt-2 text-sm leading-relaxed text-mist">
              Getting started, matching, the agent, direct jobs and the
              Trust Record — explained shortly.
            </span>
          </Link>
          <Link
            href="/faq"
            className="press flex flex-col rounded-[24px] bg-panel p-6"
          >
            <span className="font-display text-lg font-medium text-ink">
              FAQ
            </span>
            <span className="mt-2 text-sm leading-relaxed text-mist">
              The most common questions about cost, connections and how
              Myulo works.
            </span>
          </Link>
        </div>

        <div className="mt-12 max-w-3xl">
          <h2 className="font-display text-xl font-medium text-ink">
            The support chat on every page
          </h2>
          <p className="mt-3 leading-relaxed text-mist">
            The “Support” button at the bottom right answers the most
            common questions immediately and takes your message when it
            can’t. Nothing you write there is lost — it reaches the same
            inbox as the email above.
          </p>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
