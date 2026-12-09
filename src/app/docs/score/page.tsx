import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { SCORE_COMPONENTS, pickBi } from "@/lib/score";
import { demoMatches } from "@/lib/data";

export const metadata: Metadata = pageMeta({
  title: "The score",
  description:
    "How the Myulo score is built: six named components, fixed weights, two directions — and a constant flow that distributes requests fairly. A decision aid, never a promise.",
  path: "/docs/score",
});

export default async function ScoreDocsPage() {
  const lang = await getLang();
  const example = demoMatches[0];

  return (
    <>
      <DocTitle>{lang === "de" ? "Der Score" : "The score"}</DocTitle>
      <DocLead>
        {lang === "de"
          ? "Jeder Score auf Myulo zeigt seine Rechnung: sechs benannte Komponenten, feste Gewichte, echte Teilwerte. Kein Bauchgefühl, keine Blackbox — und er lässt sich nicht kaufen."
          : "Every score on Myulo shows its working: six named components, fixed weights, real component values. No gut feeling, no black box — and it cannot be bought."}
      </DocLead>

      {/* Beispiel: großer Ring + alle Komponenten */}
      <section className="mt-10 rounded-[24px] bg-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreRing score={example.score} size={112} />
          <div className="min-w-48 flex-1">
            <p className="font-display text-lg font-medium text-ink">
              {example.title}
            </p>
            <p className="mt-1 text-sm text-fog">
              {example.company} · {example.platform}
            </p>
            <p className="mt-3 text-[15px] leading-relaxed text-mist">
              {example.reason}
            </p>
          </div>
        </div>
        {example.breakdown && (
          <div className="mt-7">
            <ScoreBars breakdown={example.breakdown} shown showWeights />
          </div>
        )}
      </section>

      <DocSection
        title={
          lang === "de" ? "Die sechs Komponenten" : "The six components"
        }
      >
        <div className="flex flex-col gap-3">
          {SCORE_COMPONENTS.map((c) => (
            <p key={c.key}>
              <strong className="font-medium text-ink">
                {pickBi(lang, c.label)} · {c.weight}%
              </strong>{" "}
              — {pickBi(lang, c.hint)}.
            </p>
          ))}
        </div>
        <p>
          {lang === "de"
            ? "Harte Ausschlüsse — etwa Präsenzpflicht bei „remote only“ oder ein Satz unter deinem Minimum — deckeln den Score auf 30, egal wie gut der Rest passt. Ein Ausschluss schlägt jede Stärke."
            : "Hard exclusions — on-site duty against a “remote only” profile, or a rate below your minimum — cap the score at 30, however well the rest fits. An exclusion beats every strength."}
        </p>
      </DocSection>

      <DocSection
        title={lang === "de" ? "Zwei Richtungen" : "Two directions"}
      >
        <p>
          {lang === "de"
            ? "Derselbe Baukasten, gespiegelt: Als Freelancer siehst du den Job-Score — wie gut passt dieser Job zu dir? Als Client siehst du bei jeder Bewerbung den Freelancer-Score — wie gut passt dieser Mensch zu deinem Job? Beide Seiten sehen dieselben Komponenten und dieselbe Begründung."
            : "The same building blocks, mirrored: as a freelancer you see the job score — how well does this job fit you? As a client you see the freelancer score on every application — how well does this person fit your job? Both sides see the same components and the same reasoning."}
        </p>
      </DocSection>

      <DocSection
        title={lang === "de" ? "Konstanter Flow" : "Constant flow"}
      >
        <p>
          {lang === "de"
            ? "Mit KI kann heute fast jeder fast alles — Skills allein trennen kaum noch. Was Freelancer heute dem Zufall überlässt (mal kommen Anfragen, mal nicht), macht Myulo zu einem konstanten Flow: Unter gleich passenden Profilen werden Anfragen fair verteilt. Wer zuletzt viele bekam, tritt kurz zurück; neue und ruhende Profile bekommen einen fairen Einstieg statt null Sichtbarkeit."
            : "With AI, almost anyone can do almost anything today — skills alone barely separate anyone anymore. What freelancers leave to chance today (requests come, or they don't) becomes a constant flow on Myulo: among equally fitting profiles, requests are shared fairly. Whoever received many lately steps back briefly; new and resting profiles get a fair start instead of zero visibility."}
        </p>
        <p>
          {lang === "de"
            ? "Wichtig: Verteilt wird nur unter Passenden. Die persönliche Score-Schwelle gilt weiter — Qualität steht vor Gleichverteilung, immer. Der Flow verändert den Score nicht; er ordnet nur die Reihenfolge unter Gleichauf-Liegenden."
            : "Important: distribution happens only among the fitting. Your personal score threshold still applies — quality comes before equal shares, always. The flow never changes a score; it only orders equals fairly."}
        </p>
      </DocSection>

      <DocSection
        title={
          lang === "de"
            ? "Die Match-Garantie hängt daran"
            : "The match guarantee hangs on it"
        }
      >
        <p>
          {lang === "de"
            ? "Weil Account-Netz und Verteilung zusammenwirken, können wir die Garantie halten: Basic garantiert mindestens 3, Pro mindestens 5 Matches über deiner persönlichen Schwelle pro Monat — sonst ist der Monat frei. Nicht durch gesammelte Leads, sondern durch echte, passende Projekte aus 48 Plattformen plus Direkt-Jobs, fair verteilt."
            : "Because the account network and the distribution work together, we can keep the guarantee: Basic guarantees at least 3, Pro at least 5 matches above your personal threshold per month — or the month is free. Not through collected leads, but through real, fitting projects from 48 platforms plus direct jobs, shared fairly."}{" "}
          <Link
            href="/preise"
            className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            {lang === "de" ? "Zu den Preisen" : "See pricing"}
          </Link>
        </p>
      </DocSection>

      <DocSection
        title={
          lang === "de"
            ? "Was der Score ehrlich nicht ist"
            : "What the score honestly is not"
        }
      >
        <p>
          {lang === "de"
            ? "Er ist eine Entscheidungshilfe, kein Versprechen: Er sagt, wie gut etwas passt — nicht, ob ein Auftrag entsteht. Er lässt sich nicht kaufen, nicht mit Volumen erspielen, und Signale altern: Wer aufhört zu antworten, dessen Zuverlässigkeits-Wert sinkt über Zeit. Was zählt, ist belegte Arbeit — der Trust Record wächst mit jedem bestätigten Projekt."
            : "It is a decision aid, never a promise: it says how well something fits — not whether a contract follows. It cannot be bought or gamed with volume, and signals age: stop responding and your reliability value sinks over time. What counts is proven work — the Trust Record grows with every confirmed project."}
        </p>
      </DocSection>
    </>
  );
}
