import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Works with Claude",
  description:
    "Connect your assistant to Myulo with a personal token: read matches, create application drafts and run approved actions from your chat — same guardrails as the app, every action logged.",
  path: "/docs/claude",
});

export default async function ClaudeDocsPage() {
  const lang = await getLang();
  const de = lang === "de";

  return (
    <>
      <DocTitle>Works with Claude</DocTitle>
      <DocLead>
        {de
          ? "Dein Assistent — Claude oder Muse — wird ein weiterer Zugang zu Myulo: Er liest deine Matches und Bewerbungen direkt in deinem Chat, erstellt Entwürfe und führt aus, was du freigibst. Myulo bleibt das System, in dem Jobs, Regeln und Historie leben."
          : "Your assistant — Claude or Muse — becomes another door into Myulo: it reads your matches and applications right inside your chat, creates drafts and runs what you approve. Myulo stays the system where jobs, rules and history live."}
      </DocLead>

      <DocSection title={de ? "So verbindest du dich" : "How to connect"}>
        <p>
          {de
            ? "Erstelle im Profil (Abschnitt „Works with Claude“) ein persönliches Token und übergib es deinem Assistenten. Das Token wird nur einmal angezeigt; Myulo speichert ausschließlich einen Hash davon — wie bei einem Passwort. Widerrufen kannst du es jederzeit im Profil, der Zugriff endet sofort."
            : "Create a personal token in your profile (the “Works with Claude” section) and hand it to your assistant. The token is shown once; Myulo stores only a hash of it — like a password. You can revoke it at any time in your profile, and access ends immediately."}
        </p>
      </DocSection>

      <DocSection title={de ? "Die Lese-Endpunkte" : "The read endpoints"}>
        <p>
          {de
            ? "Zwei schmale Lese-Endpunkte, jeweils mit „Authorization: Bearer <Token>“:"
            : "Two narrow read endpoints, each with “Authorization: Bearer <token>”:"}
        </p>
        <div className="flex flex-col gap-3">
          <p>
            <strong>GET /api/claude/matches</strong> —{" "}
            {de
              ? "deine aktuellen Matches mit Score, Kategorie und Quelle."
              : "your current matches with score, category and source."}
          </p>
          <p>
            <strong>GET /api/claude/applications</strong> —{" "}
            {de
              ? "deine Bewerbungen mit ihrem Status."
              : "your applications with their status."}
          </p>
        </div>
        <p>
          {de
            ? "Beide liefern ausschließlich die Daten des Token-Besitzers und sind pro Token gedeckelt (60 Anfragen pro 10 Minuten)."
            : "Both return only the token owner's data and are rate-limited per token (60 requests per 10 minutes)."}
        </p>
      </DocSection>

      <DocSection title={de ? "Die Aktions-Endpunkte" : "The action endpoints"}>
        <p>
          {de
            ? "Über dieselbe Autorisierung kann dein Assistent Entwürfe erstellen und freigegebene Aktionen ausführen (Schreib-Zugriffe: 30 pro 10 Minuten und Token):"
            : "With the same authorization, your assistant can create drafts and run approved actions (write access: 30 per 10 minutes and token):"}
        </p>
        <div className="flex flex-col gap-3">
          <p>
            <strong>POST /api/claude/drafts</strong> —{" "}
            {de
              ? "einen Bewerbungs-Entwurf zu einem Match erstellen. Body: { matchId, message? } — die matchId kommt aus GET /api/claude/matches; ohne eigenen Text entsteht ein Entwurf aus deinem Profil. Der Score wird serverseitig ermittelt, nie aus dem Request übernommen."
              : "create an application draft for a match. Body: { matchId, message? } — the matchId comes from GET /api/claude/matches; without your own text, a draft is built from your profile. The score is determined server-side, never taken from the request."}
          </p>
          <p>
            <strong>GET /api/claude/drafts</strong> —{" "}
            {de
              ? "deine Entwürfe samt Status — plus deine aktuellen Leitplanken (Mindest-Score, Tageslimit, Modus, heute gesendet)."
              : "your drafts with their status — plus your current guardrails (minimum score, daily limit, mode, sent today)."}
          </p>
          <p>
            <strong>POST /api/claude/actions</strong> —{" "}
            {de
              ? "eine Aktion auf einem Entwurf ausführen. Body: { draftId, action } — „approve“ protokolliert deine Freigabe aus dem Chat, „send“ sendet den Entwurf durch die Leitplanken-Prüfung. Bei Direkt-Jobs auf Myulo wird die Bewerbung echt im Marktplatz zugestellt; bei Plattform-Matches läuft die Sendung über deine verbundene Plattform-Sitzung und wird als Aktion protokolliert."
              : "run an action on a draft. Body: { draftId, action } — “approve” logs your approval from the chat, “send” sends the draft through the guardrail check. For direct jobs on Myulo the application is really delivered inside the marketplace; for platform matches the send runs through your connected platform session and is logged as an action."}
          </p>
        </div>
        <p>
          {de
            ? "Jeder Entwurf erscheint sofort in deiner Bewerbungs-Übersicht in der App — dort kannst du ihn auch direkt freigeben und senden. Gesendete Assistenten-Aktionen tragen den Vermerk „via Claude“."
            : "Every draft appears immediately in your applications overview in the app — where you can also approve and send it directly. Actions sent by the assistant carry a “via Claude” marker."}
        </p>
      </DocSection>

      <DocSection title={de ? "Leitplanken gelten auch hier" : "Guardrails apply here too"}>
        <p>
          {de
            ? "Der Assistent ist ein Kanal, kein Schlupfloch: Für Aktionen gelten exakt dieselben Regeln wie in der App. Der Score eines Matches muss über deinem Mindest-Score liegen, dein Tageslimit aus dem Budget-System zählt alle Sendungen des Tages zusammen (App und Assistent), und im Freigabe-Modus geht nichts raus, bevor du den Entwurf freigegeben hast — in der App oder im Chat. Verstößt eine Aktion gegen eine Leitplanke, wird sie mit Grund abgelehnt (HTTP 422). Jede Aktion wird in Myulo protokolliert — was, wann, über welchen Kanal — und erscheint in deiner Bewerbungs-Übersicht. Keine unsichtbaren Aktionen."
            : "The assistant is a channel, not a loophole: actions follow exactly the same rules as in the app. A match's score must clear your minimum score, your daily limit from the budget system counts all of today's sends together (app and assistant), and in approval mode nothing goes out before you approve the draft — in the app or in your chat. An action that breaks a guardrail is rejected with its reason (HTTP 422). Every action is logged in Myulo — what, when, through which channel — and appears in your applications overview. No invisible actions."}
        </p>
      </DocSection>

      <DocSection title={de ? "Was der Assistent nicht kann" : "What the assistant cannot do"}>
        <p>
          {de
            ? "Mit einem Token lassen sich keine Einstellungen ändern, keine Leitplanken aushebeln und keine fremden Daten lesen oder beschreiben. Ohne deine Freigabe (im Freigabe-Modus) und nie über deinem Tageslimit oder unter deinem Mindest-Score wird nichts gesendet. Verlorene Tokens sind wertlos, sobald du sie widerrufst — und weil nur Hashes gespeichert sind, kann auch aus Myulos Speicher kein Token rekonstruiert werden."
            : "A token cannot change settings, override guardrails or read or write anyone else's data. Nothing is sent without your approval (in approval mode), never above your daily limit and never below your minimum score. Lost tokens are worthless the moment you revoke them — and because only hashes are stored, no token can be reconstructed from Myulo's storage either."}
        </p>
      </DocSection>
    </>
  );
}
