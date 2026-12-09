import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Agent & automation",
  description:
    "How the Myulo agent works inside your own sessions: assist mode, approval mode, guardrails — and how Myulo will work with your AI assistant.",
  path: "/docs/agent",
});

export default function AgentDocsPage() {
  return (
    <>
      <DocTitle>Agent &amp; automation</DocTitle>
      <DocLead>
        The agent does the repetitive work — inside guardrails you set,
        in sessions that are yours. You stay in control of every single
        application.
      </DocLead>

      <DocSection title="Assist mode — the standard">
        <p>
          The agent collects new projects, scores them and writes the
          application drafts. The final click always happens on the
          platform itself, in your own logged-in session — that is the
          assist mode, and it needs no platform agreement and never touches
          your password.
        </p>
      </DocSection>

      <DocSection title="Your guardrails">
        <p>
          Three settings rule everything the agent does: your minimum
          score, your daily application budget (maximum 5), and the mode —
          approval (every draft waits for your go-ahead) or automatic
          (sending inside the guardrails you set). Hard exclusions from
          your profile beat every score.
        </p>
      </DocSection>

      <DocSection title="Sessions, not passwords">
        <p>
          For platforms without an alert or API route, you connect a
          platform by signing in yourself in your own browser session; the
          agent works inside that session like a careful assistant would.
          You can disconnect any platform at any time.
        </p>
      </DocSection>

      <DocSection title="Works with Claude — on the roadmap">
        <p>
          Myulo will also be usable from your own AI assistant: ask in your
          Claude chat for your latest matches and requests, get drafts
          there, approve them there. The same budget, score and approval
          rules will apply to the assistant — it is another door into
          Myulo, never a way around your guardrails. Myulo stays the
          record of your jobs and history.
        </p>
      </DocSection>
    </>
  );
}
