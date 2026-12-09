import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "For freelancers",
  description:
    "How Myulo turns your platform alerts into scored matches, what the score ring means, and how the application budget protects your reputation.",
  path: "/docs/freelancer",
});

export default async function FreelancerDocsPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Für Freelancer" : "For freelancers"}</DocTitle>
      <DocLead>
        {de
          ? "Jede Plattform. Eine Ansicht. Myulo sammelt die Projekte von 48 Plattformen, bewertet sie gegen dein Profil und bereitet deine Bewerbungen vor — Qualität vor Masse, immer."
          : "Every platform. One view. Myulo collects the projects of 48 platforms, scores them against your profile and prepares your applications — quality over volume, always."}
      </DocLead>

      <DocSection title={de ? "Wie Matches ankommen" : "How matches arrive"}>
        <p>
          {de
            ? "Du behältst deine normalen Projekt-Alerts auf deinen Plattformen (zum Beispiel freelancermap, GULP oder Malt) und teilst sie mit Myulo — mit deiner ausdrücklichen Zustimmung und nur diese Alert-Mails. Myulo liest Projekt, Satz und Skills und bewertet jedes Projekt gegen dein Master-Profil. Wo eine Plattform eine offizielle API anbietet, nutzt Myulo sie stattdessen. Kein Scraping und niemals dein Plattform-Passwort."
            : "You keep your normal project alerts on your platforms (for example freelancermap, GULP or Malt) and share them with Myulo — with your explicit consent, and only those alert emails. Myulo reads project, rate and skills, and scores every project against your master profile. Where a platform offers an official API, Myulo uses it instead. No scraping, and never your platform password."}
        </p>
      </DocSection>

      <DocSection title={de ? "Der Score — ein Ring, ehrlich erklärt" : "The score — one ring, honestly explained"}>
        <p>
          {de ? (
            <>
              Jeder Match trägt denselben Score-Ring. Tippe ihn an und du siehst
              warum: alle sechs Komponenten mit echten Teilwerten und ein Satz
              Begründung — in der Detailansicht auch, was den Score deckelt. Der
              Score ist eine Entscheidungshilfe, kein Versprechen: Eine 94 heißt
              „passt ungewöhnlich gut zu deinem Profil“, nicht „du bekommst
              diesen Job“.{" "}
              <Link href="/docs/score" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">
                So entsteht dein Score
              </Link>
            </>
          ) : (
            <>
              Every match carries the same score ring. Tap it and you see why:
              all six components with real values and one sentence of reasoning —
              in the detail view also what caps the score. The score is a
              decision aid, never a promise: a 94 means “fits your profile
              unusually well”, not “you will get this job”.{" "}
              <Link href="/docs/score" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">
                How your score is built
              </Link>
            </>
          )}
        </p>
      </DocSection>

      <DocSection title={de ? "Bewerbungen mit Budget" : "Applications with a budget"}>
        <p>
          {de
            ? "Bewerbungen sind auf Myulo eine knappe Ressource — mit Absicht. Du hast ein Tagesbudget (Standard: 3, über eine starke Antwortquote bis auf 5 ausbaubar), einen persönlichen Mindest-Score, und jeder Entwurf wird für die konkrete Ausschreibung geschrieben, nie kopiert. Das schützt die Plattformen vor Fluten — und deinen Namen vor Spam."
            : "Applications are a scarce resource on Myulo — on purpose. You get a daily budget (standard: 3, earnable up to 5 through a strong reply rate), a personal minimum score, and every draft is written for the specific job post, never copy-pasted. That protects the platforms from floods — and your name from spam."}
        </p>
      </DocSection>

      <DocSection title={de ? "Direkt-Jobs auf Myulo" : "Direct jobs on Myulo"}>
        <p>
          {de
            ? "Jobs, die Clients direkt auf Myulo posten, erscheinen in derselben Ansicht, markiert mit einem petrolfarbenen „Direkt auf Myulo“-Zeichen — Quick Jobs tragen eine Extra-Markierung. Ein Klick bewirbt dich mit deinem Profil; die Bewerbung landet im Postfach des Clients und in deiner eigenen Bewerbungsliste."
            : "Jobs that clients post directly on Myulo appear in the same view, marked with a petrol “Direct on Myulo” badge — quick jobs carry an extra marker. One click applies with your profile; the application lands in the client’s inbox and in your own application list."}
        </p>
      </DocSection>
    </>
  );
}
