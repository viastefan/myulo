import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Trust Record",
  description:
    "The Trust Record: a verified, portable project history for freelancers and a reliability record for clients. Proof, not promises.",
  path: "/docs/trust-record",
});

export default function TrustRecordDocsPage() {
  return (
    <>
      <DocTitle>Trust Record</DocTitle>
      <DocLead>
        Verified work history for freelancers. Proof, not promises. The
        Trust Record is the portable history that makes quality visible —
        on both sides of the marketplace.
      </DocLead>

      <DocSection title="For freelancers: a history that travels">
        <p>
          Your project history today is scattered across platforms that
          don’t talk to each other. The Trust Record collects your verified
          projects — role, industry, duration, outcome — into one record
          that belongs to you and travels with you, to every client and
          every platform.
        </p>
      </DocSection>

      <DocSection title="For clients: certainty before you commit">
        <p>
          Before you hire, check the record: a Verified Check (€79) confirms
          a freelancer’s history — real projects, real durations, real
          industries. Agencies that check regularly use the €299 agency
          plan. No check sells you a person; it verifies facts.
        </p>
      </DocSection>

      <DocSection title="Clients have a record too">
        <p>
          Trust runs both ways. Reliable clients — clear postings, fair
          budgets, real answers — build a visible record of their own.
          Freelancers see who they are dealing with before they invest an
          application.
        </p>
      </DocSection>

      <DocSection title="Why it matters for matching">
        <p>
          A strong record improves your visibility; spam lowers it. That is
          deliberate: on Myulo, reputation is earned by finished work and
          lost by flooding — never bought.
        </p>
      </DocSection>
    </>
  );
}
