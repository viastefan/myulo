import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Documentation",
  description:
    "How Myulo works: getting started, matching and scores, the agent, direct jobs for clients and the Trust Record — short and honest.",
  path: "/docs",
});

const cards = [
  {
    href: "/docs/erste-schritte",
    title: "Getting started",
    text: "Create your account, pick your role and see your first matches — in a few minutes, or try the demo first.",
  },
  {
    href: "/docs/freelancer",
    title: "For freelancers",
    text: "How alerts become matches, what the score means, and how applications work without flooding anyone.",
  },
  {
    href: "/docs/clients",
    title: "For clients",
    text: "Post a job — also a small, quick one — and receive applications from verified profiles in one inbox.",
  },
  {
    href: "/docs/agent",
    title: "Agent & automation",
    text: "The agent works inside your own logged-in sessions, within guardrails you set: minimum score and a daily budget.",
  },
  {
    href: "/docs/trust-record",
    title: "Trust Record",
    text: "A verified, portable project history for freelancers — and a reliability record for clients. Proof, not promises.",
  },
  {
    href: "/docs/plattformen",
    title: "Platform connections",
    text: "How Myulo connects to 48 platforms: your own alerts, official APIs and the assist mode — never scraping, never passwords.",
  },
];

export default function DocsIndexPage() {
  return (
    <>
      <DocTitle>Documentation</DocTitle>
      <DocLead>
        Everything about how Myulo works — kept short on purpose. If anything
        is missing, the support team answers personally.
      </DocLead>
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="press flex flex-col rounded-[24px] bg-panel p-5 sm:p-6"
          >
            <span className="font-display text-lg font-medium text-ink">
              {card.title}
            </span>
            <span className="mt-2 text-sm leading-relaxed text-mist">
              {card.text}
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
