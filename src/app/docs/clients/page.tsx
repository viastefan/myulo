import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "For clients",
  description:
    "Post jobs directly on Myulo — also small quick jobs — manage your postings and receive applications from verified freelancer profiles.",
  path: "/docs/clients",
});

export default function ClientsDocsPage() {
  return (
    <>
      <DocTitle>For clients</DocTitle>
      <DocLead>
        Find someone fast — across the EU, also for small things. Post
        directly on Myulo and the right freelancers see your job next to
        every platform project, scored against their profiles.
      </DocLead>

      <DocSection title="Posting a job">
        <p>
          One short form, under a minute: title, a few sentences about the
          task and the expected result, your company, a day-rate range, the
          skills you need, the duration and the working mode (remote or
          hybrid). A posting needs a budget range, a duration and skills —
          that minimum standard keeps the marketplace clean for everyone.
        </p>
      </DocSection>

      <DocSection title="Quick jobs">
        <p>
          A broken checkout, a small widget, a fix by tomorrow: choose the
          “Quick job” category with a duration of one or two days. Quick
          jobs are pushed to freelancers who are available right now and
          match well — not broadcast to everyone.
        </p>
      </DocSection>

      <DocSection title="Your postings and inbox">
        <p>
          Under “Your postings” you open and close each posting and read the
          applications it received. Every application comes from a real
          Myulo profile with skills, rate and — as the Trust Record grows —
          a verified project history you can check before you commit.
        </p>
      </DocSection>

      <DocSection title="What it costs">
        <p>
          Posting is free. You pay for certainty: a Verified Check of a
          freelancer’s history costs €79, and agencies that hire regularly
          use the €299 agency plan. There is no fee on the work itself —
          Myulo earns on verification, not on volume.
        </p>
      </DocSection>
    </>
  );
}
