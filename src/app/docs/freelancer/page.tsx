import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "For freelancers",
  description:
    "How Myulo turns your platform alerts into scored matches, what the score ring means, and how the application budget protects your reputation.",
  path: "/docs/freelancer",
});

export default function FreelancerDocsPage() {
  return (
    <>
      <DocTitle>For freelancers</DocTitle>
      <DocLead>
        Every platform. One view. Myulo collects the projects of 48
        platforms, scores them against your profile and prepares your
        applications — quality over volume, always.
      </DocLead>

      <DocSection title="How matches arrive">
        <p>
          You keep your normal project alerts on your platforms (for example
          freelancermap, GULP or Malt) and share them with Myulo — with your
          explicit consent, and only those alert emails. Myulo reads project,
          rate and skills, and scores every project against your master
          profile. Where a platform offers an official API, Myulo uses it
          instead. No scraping, and never your platform password.
        </p>
      </DocSection>

      <DocSection title="The score — one ring, honestly explained">
        <p>
          Every match carries the same score ring. Tap it and you see why:
          three bars for skills, availability and budget, plus one sentence
          of reasoning. The score is a decision aid, never a promise — a 94
          means “fits your profile unusually well”, not “you will get this
          job”.
        </p>
      </DocSection>

      <DocSection title="Applications with a budget">
        <p>
          Applications are a scarce resource on Myulo — on purpose. You get
          a daily budget (standard: 3, earnable up to 5 through a strong
          reply rate), a personal minimum score, and every draft is written
          for the specific job post, never copy-pasted. That protects the
          platforms from floods — and your name from spam.
        </p>
      </DocSection>

      <DocSection title="Direct jobs on Myulo">
        <p>
          Jobs that clients post directly on Myulo appear in the same view,
          marked with a petrol “Direct on Myulo” badge — quick jobs carry an
          extra marker. One click applies with your profile; the application
          lands in the client’s inbox and in your own application list.
        </p>
      </DocSection>
    </>
  );
}
