import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { DocTitle, DocLead, DocSection } from "@/components/DocBlocks";

export const metadata: Metadata = pageMeta({
  title: "Works with Claude",
  description:
    "Connect your assistant to Myulo with a personal token: read your matches and application status from your chat. Read-only, revocable, hash-stored — guardrails included.",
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
          ? "Dein Assistent — Claude oder Muse — wird ein weiterer Zugang zu Myulo: Er liest deine Matches und den Status deiner Bewerbungen direkt in deinem Chat. Myulo bleibt das System, in dem Jobs, Regeln und Historie leben."
          : "Your assistant — Claude or Muse — becomes another door into Myulo: it reads your matches and your application status right inside your chat. Myulo stays the system where jobs, rules and history live."}
      </DocLead>

      <DocSection title={de ? "So verbindest du dich" : "How to connect"}>
        <p>
          {de
            ? "Erstelle im Profil (Abschnitt „Works with Claude“) ein persönliches Token und übergib es deinem Assistenten. Das Token wird nur einmal angezeigt; Myulo speichert ausschließlich einen Hash davon — wie bei einem Passwort. Widerrufen kannst du es jederzeit im Profil, der Zugriff endet sofort."
            : "Create a personal token in your profile (the “Works with Claude” section) and hand it to your assistant. The token is shown once; Myulo stores only a hash of it — like a password. You can revoke it at any time in your profile, and access ends immediately."}
        </p>
      </DocSection>

      <DocSection title={de ? "Die Endpunkte (Fundament)" : "The endpoints (foundation)"}>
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

      <DocSection title={de ? "Leitplanken gelten auch hier" : "Guardrails apply here too"}>
        <p>
          {de
            ? "Der Assistent ist ein Kanal, kein Schlupfloch: Dieses Fundament ist bewusst nur lesend. Wenn Aktionen folgen (Entwürfe erstellen, freigegebene Bewerbungen senden), gelten dieselben Regeln wie in der App — Mindest-Score, Tageslimit, Freigabe-Modus — und jede Aktion wird in Myulo protokolliert und erscheint in deiner Bewerbungs-Übersicht. Keine unsichtbaren Aktionen."
            : "The assistant is a channel, not a loophole: this foundation is deliberately read-only. When actions follow (creating drafts, sending approved applications), the same rules as in the app apply — minimum score, daily limit, approval mode — and every action is logged in Myulo and appears in your applications overview. No invisible actions."}
        </p>
      </DocSection>

      <DocSection title={de ? "Was der Assistent nicht kann" : "What the assistant cannot do"}>
        <p>
          {de
            ? "Mit einem Token lassen sich keine Bewerbungen senden, keine Einstellungen ändern und keine fremden Daten lesen. Verlorene Tokens sind wertlos, sobald du sie widerrufst — und weil nur Hashes gespeichert sind, kann auch aus Myulos Speicher kein Token rekonstruiert werden."
            : "A token cannot send applications, change settings or read anyone else's data. Lost tokens are worthless the moment you revoke them — and because only hashes are stored, no token can be reconstructed from Myulo's storage either."}
        </p>
      </DocSection>
    </>
  );
}
