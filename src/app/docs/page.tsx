import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { getLang, type Bi, type Lang } from "@/lib/i18n";
import { DocTitle, DocLead } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Documentation",
  description:
    "How Myulo works: getting started, matching and scores, the agent, direct jobs for clients and the Trust Record — short and honest.",
  path: "/docs",
});

function cardsFor(lang: Lang): { href: string; title: string; text: string }[] {
  const L = (bi: Bi) => bi[lang];
  return [
    {
      href: "/docs/erste-schritte",
      title: L({ de: "Erste Schritte", en: "Getting started" }),
      text: L({
        de: "Konto erstellen, Rolle wählen und die ersten Matches sehen — in wenigen Minuten, oder zuerst die Demo ansehen.",
        en: "Create your account, pick your role and see your first matches — in a few minutes, or try the demo first.",
      }),
    },
    {
      href: "/docs/freelancer",
      title: L({ de: "Für Freelancer", en: "For freelancers" }),
      text: L({
        de: "Wie aus Alerts Matches werden, was der Score bedeutet und wie Bewerbungen funktionieren, ohne irgendwen zu fluten.",
        en: "How alerts become matches, what the score means, and how applications work without flooding anyone.",
      }),
    },
    {
      href: "/docs/clients",
      title: L({ de: "Für Clients", en: "For clients" }),
      text: L({
        de: "Einen Job posten — auch einen kleinen, schnellen — und Bewerbungen von verifizierten Profilen in einem Postfach erhalten.",
        en: "Post a job — also a small, quick one — and receive applications from verified profiles in one inbox.",
      }),
    },
    {
      href: "/docs/agent",
      title: L({ de: "Agent & Automatisierung", en: "Agent & automation" }),
      text: L({
        de: "Der Agent arbeitet in deinen eigenen eingeloggten Sitzungen, innerhalb deiner Leitplanken: Mindest-Score und Tagesbudget.",
        en: "The agent works inside your own logged-in sessions, within guardrails you set: minimum score and a daily budget.",
      }),
    },
    {
      href: "/docs/trust-record",
      title: "Trust Record",
      text: L({
        de: "Eine verifizierte, tragbare Projekt-Historie für Freelancer — und ein Zuverlässigkeits-Datensatz für Clients. Beweis statt Versprechen.",
        en: "A verified, portable project history for freelancers — and a reliability record for clients. Proof, not promises.",
      }),
    },
    {
      href: "/docs/score",
      title: L({ de: "Score & Flow", en: "The score & the flow" }),
      text: L({
        de: "Sechs Komponenten, feste Gewichte, zwei Richtungen — und ein konstanter Flow, der Anfragen fair unter Gleichen verteilt.",
        en: "Six components, fixed weights, two directions — and a constant flow that shares requests fairly among equals.",
      }),
    },
    {
      href: "/docs/claude",
      title: L({ de: "Works with Claude", en: "Works with Claude" }),
      text: L({
        de: "Dein Assistent liest deine Matches und Bewerbungs-Status per persönlichem Token — nur lesend, widerrufbar, mit denselben Leitplanken wie in der App.",
        en: "Your assistant reads your matches and application status via a personal token — read-only, revocable, with the same guardrails as in the app.",
      }),
    },
    {
      href: "/docs/plattformen",
      title: L({ de: "Plattform-Verbindungen", en: "Platform connections" }),
      text: L({
        de: "Wie Myulo sich mit 48 Plattformen verbindet: deine eigenen Alerts, offizielle APIs und der Assist-Modus — nie Scraping, nie Passwörter.",
        en: "How Myulo connects to 48 platforms: your own alerts, official APIs and the assist mode — never scraping, never passwords.",
      }),
    },
  ];
}

export default async function DocsIndexPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Dokumentation" : "Documentation"}</DocTitle>
      <DocLead>
        {de
          ? "Alles darüber, wie Myulo funktioniert — bewusst kurz gehalten. Fehlt etwas, antwortet der Support persönlich."
          : "Everything about how Myulo works — kept short on purpose. If anything is missing, the support team answers personally."}
      </DocLead>
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {cardsFor(lang).map((card) => (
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
