import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Platform connections",
  description:
    "How Myulo connects to 48 platforms: your own alerts first, official APIs where they exist, assist mode everywhere else — in waves.",
  path: "/docs/plattformen",
});

export default function PlattformenDocsPage() {
  return (
    <>
      <DocTitle>Platform connections</DocTitle>
      <DocLead>
        Myulo never scrapes and never stores your platform passwords.
        Every connection uses a route that belongs to you — your alerts,
        an official API, or your own session.
      </DocLead>

      <DocSection title="Route 1: Your alerts (works today)">
        <p>
          Most platforms already send you project alerts by email. With
          your consent, Myulo evaluates exactly those emails: project,
          rate, skills and fit land in your view as scored matches. You
          revoke the consent at any time, with effect for the future.
        </p>
      </DocSection>

      <DocSection title="Route 2: Official APIs">
        <p>
          Where a platform offers an API or partner programme — for
          example Freelancer.com and RemoteOK — Myulo connects through it
          directly. These connections are the first ones we deepen, and
          the model for the partnership agreements we are negotiating with
          the big DACH platforms.
        </p>
      </DocSection>

      <DocSection title="Route 3: Assist mode in your session">
        <p>
          For everything else, the agent works inside your own logged-in
          session and prepares the application there; the final click
          stays on the platform. It is the standard mode until a platform
          agreement exists — transparent for you and fair to the platform.
        </p>
      </DocSection>

      <DocSection title="Waves">
        <p>
          19 of the{" "}
          <Link href="/plattformen" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">
            48 platforms
          </Link>{" "}
          feed your view from launch; the rest follow in waves, DACH
          first. On the platforms page inside the app you see the live
          status of every connection.
        </p>
      </DocSection>
    </>
  );
}
