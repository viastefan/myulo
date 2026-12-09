import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Agent & automation",
  description:
    "How the Myulo agent works inside your own sessions: assist mode, approval mode, guardrails — and how Myulo will work with your AI assistant.",
  path: "/docs/agent",
});

export default async function AgentDocsPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <>
      <DocTitle>{de ? "Agent & Automatisierung" : "Agent & automation"}</DocTitle>
      <DocLead>
        {de
          ? "Der Agent übernimmt die wiederkehrende Arbeit — innerhalb der Leitplanken, die du setzt, in Sitzungen, die deine sind. Du behältst die Kontrolle über jede einzelne Bewerbung."
          : "The agent does the repetitive work — inside guardrails you set, in sessions that are yours. You stay in control of every single application."}
      </DocLead>

      <DocSection title={de ? "Assist-Modus — der Standard" : "Assist mode — the standard"}>
        <p>
          {de
            ? "Der Agent sammelt neue Projekte, bewertet sie und schreibt die Bewerbungsentwürfe. Der letzte Klick passiert immer auf der Plattform selbst, in deiner eigenen eingeloggten Sitzung — das ist der Assist-Modus, und er braucht keine Plattform-Vereinbarung und berührt nie dein Passwort."
            : "The agent collects new projects, scores them and writes the application drafts. The final click always happens on the platform itself, in your own logged-in session — that is the assist mode, and it needs no platform agreement and never touches your password."}
        </p>
      </DocSection>

      <DocSection title={de ? "Deine Leitplanken" : "Your guardrails"}>
        <p>
          {de
            ? "Drei Einstellungen regeln alles, was der Agent tut: dein Mindest-Score, dein tägliches Bewerbungsbudget (maximal 5) und der Modus — Freigabe (jeder Entwurf wartet auf dein Okay) oder automatisch (Senden innerhalb deiner Leitplanken). Harte Ausschlüsse aus deinem Profil schlagen jeden Score."
            : "Three settings rule everything the agent does: your minimum score, your daily application budget (maximum 5), and the mode — approval (every draft waits for your go-ahead) or automatic (sending inside the guardrails you set). Hard exclusions from your profile beat every score."}
        </p>
      </DocSection>

      <DocSection title={de ? "Sitzungen, keine Passwörter" : "Sessions, not passwords"}>
        <p>
          {de
            ? "Für Plattformen ohne Alert- oder API-Weg verbindest du eine Plattform, indem du dich selbst in deiner eigenen Browser-Sitzung anmeldest; der Agent arbeitet in dieser Sitzung wie ein sorgfältiger Assistent. Du kannst jede Plattform jederzeit trennen."
            : "For platforms without an alert or API route, you connect a platform by signing in yourself in your own browser session; the agent works inside that session like a careful assistant would. You can disconnect any platform at any time."}
        </p>
      </DocSection>

      <DocSection title={de ? "Works with Claude — auf der Roadmap" : "Works with Claude — on the roadmap"}>
        <p>
          {de
            ? "Myulo wird auch aus deinem eigenen KI-Assistenten nutzbar sein: Frage in deinem Claude-Chat nach deinen neuesten Matches und Anfragen, hole Entwürfe dort ab, gib sie dort frei. Für den Assistenten gelten dieselben Budget-, Score- und Freigabe-Regeln — er ist eine weitere Tür zu Myulo, niemals ein Weg um deine Leitplanken herum. Myulo bleibt das Register deiner Jobs und deiner Historie."
            : "Myulo will also be usable from your own AI assistant: ask in your Claude chat for your latest matches and requests, get drafts there, approve them there. The same budget, score and approval rules will apply to the assistant — it is another door into Myulo, never a way around your guardrails. Myulo stays the record of your jobs and history."}
        </p>
      </DocSection>
    </>
  );
}
