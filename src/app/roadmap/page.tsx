import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Roadmap",
  description:
    "Where Myulo is going: the lean launch core first, then the direct marketplace, platform agreements and working with your AI assistant.",
  path: "/roadmap",
});

const phases = [
  {
    title: "Phase 1 — The launch core",
    when: "Now",
    text: "Platform aggregation and applications: every platform in one view, scored matches, drafts, the agent in your own session with budget and score guardrails. Deliberately lean — this is what launches.",
    state: "In beta",
  },
  {
    title: "Trust Record — first records",
    when: "Q1 2027",
    text: "The verified, portable project history goes live: first verified records, the €79 Verified Check for clients, and the proof quarter with pilot customers.",
    state: "In preparation",
  },
  {
    title: "Phase 2 — The direct marketplace",
    when: "From Q2 2027",
    text: "Clients post directly on Myulo — also small, quick jobs — and freelancers apply in one click. The foundations (roles, postings, quick jobs, one shared view) are already built; the marketplace opens once Phase 1 carries.",
    state: "Foundations built",
  },
  {
    title: "Platform agreements",
    when: "2027",
    text: "Partnership and referral agreements with the platforms, Malt and freelancermap first: qualified applications for them, official routes for Myulo. Plus the legal basis for the marketplace — terms, contracts, payment questions — as its own phase.",
    state: "Talks from January",
  },
  {
    title: "Works with Claude",
    when: "After the launch core",
    text: "Use Myulo from your own AI assistant: fetch your matches and requests in your Claude chat, get drafts, approve actions there. Same budgets, same score limits, same approvals — Myulo stays the record, the assistant is another door.",
    state: "Planned",
  },
];

export default function RoadmapPage() {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            Roadmap
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            Lean first, then wider — and honest about what is not built
            yet. This page follows the same order we build in.
          </p>
        </div>

        <div className="mt-12 flex max-w-3xl flex-col gap-3">
          {phases.map((phase) => (
            <article
              key={phase.title}
              className="rounded-[24px] bg-panel p-6 sm:p-7"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-lg font-medium text-ink">
                  {phase.title}
                </h2>
                <span className="rounded-full bg-[#0a5c63]/10 px-3 py-1 text-xs font-medium text-[#0a5c63]">
                  {phase.state}
                </span>
              </div>
              <p className="mt-1 text-sm font-medium text-fog">{phase.when}</p>
              <p className="mt-3 leading-relaxed text-mist">{phase.text}</p>
            </article>
          ))}
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
