import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Getting started",
  description:
    "Create a Myulo account as a freelancer or client, try the demo, and install Myulo on your phone like an app.",
  path: "/docs/erste-schritte",
});

export default function ErsteSchrittePage() {
  return (
    <>
      <DocTitle>Getting started</DocTitle>
      <DocLead>
        Two roles, one account: freelancers find projects from every
        platform in one view; clients post jobs directly and receive
        applications in one inbox.
      </DocLead>

      <DocSection title="1. Try the demo first">
        <p>
          On the <Link href="/login" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">sign-in page</Link> you
          will find two demo accounts — one for each role. They show the full
          product with sample data, no registration needed.
        </p>
      </DocSection>

      <DocSection title="2. Create your account">
        <p>
          Register with your name, email and a password, and choose your
          role: <strong className="font-medium text-ink">Freelancer</strong> or{" "}
          <strong className="font-medium text-ink">Client</strong>. You can use
          Myulo from the other side later as well — the role decides which
          home screen you see first.
        </p>
      </DocSection>

      <DocSection title="3. Freelancers: your profile in 60 seconds">
        <p>
          Paste your CV or an existing platform profile — the AI fills in
          skills, day rate, availability and exclusions. This master profile
          is the basis for every score and every application draft. Hard
          exclusions always win: what is written there kills a project
          instantly, no score can save it.
        </p>
      </DocSection>

      <DocSection title="4. Clients: post your first job">
        <p>
          One short form: title, what needs to be done, budget range, skills,
          duration. Small and urgent? Choose{" "}
          <strong className="font-medium text-ink">Quick job</strong> — it is
          built for tasks of a day or two. Your posting appears in the same
          view freelancers use for all platforms, marked “Direct on Myulo”.
        </p>
      </DocSection>

      <DocSection title="5. Install Myulo on your phone">
        <p>
          Myulo is a web app that installs like a native one. On iPhone, open
          Myulo in Safari, tap <strong className="font-medium text-ink">Share</strong> and
          then <strong className="font-medium text-ink">“Add to Home Screen”</strong> —
          Myulo then starts full-screen from your home screen and keeps you
          signed in. On Android, Chrome offers the install directly.
        </p>
      </DocSection>
    </>
  );
}
