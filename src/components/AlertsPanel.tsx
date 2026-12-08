"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import type { AlertConsent } from "@/lib/alerts";
import MatchList from "@/components/MatchList";

const CONSENT_TEXT =
  "Ich willige ein, dass Myulo die Projekt-Alert-Mails auswertet, die ich hier einfüge. Verarbeitet werden nur diese Alert-Mails – keine anderen E-Mails und kein Zugriff auf mein Postfach. Ich kann diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.";

const steps = [
  {
    n: "1",
    title: "Deine Plattformen schicken dir Alerts",
    text: "Du hast bei freelancermap, GULP, Malt und Co. Projekt-Alerts abonniert. Diese Mails gehören dir – Myulo braucht keinen Zugang zu den Plattformen.",
  },
  {
    n: "2",
    title: "Myulo liest sie – nur mit deiner Einwilligung",
    text: "Du fügst eine Alert-Mail hier ein. Myulo erkennt Projekt, Satz, Skills und Start und bewertet alles gegen dein Profil. Ohne deine Einwilligung passiert nichts.",
  },
  {
    n: "3",
    title: "Die Projekte landen in deiner einen Ansicht",
    text: "Jedes Projekt erscheint als Match-Karte mit Score und Begründung – mit dem Hinweis „Aus deinem Alert“. Entwürfe schreibst du wie gewohnt per Klick, gesendet wird nur nach deiner Freigabe.",
  },
];

export default function AlertsPanel({
  initialConsent,
  initialMatches,
}: {
  initialConsent: AlertConsent;
  initialMatches: Match[];
}) {
  const [consent, setConsent] = useState<AlertConsent>(initialConsent);
  const [checked, setChecked] = useState(false);
  const [consentBusy, setConsentBusy] = useState(false);
  const [consentError, setConsentError] = useState("");

  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [text, setText] = useState("");
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState("");
  const [parseNote, setParseNote] = useState("");

  async function saveConsent(active: boolean) {
    setConsentBusy(true);
    setConsentError("");
    try {
      const res = await fetch("/api/alerts/consent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ consent: active }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setConsentError(
          data.error ?? "Die Einwilligung konnte nicht gespeichert werden.",
        );
        return;
      }
      setConsent(data.consent as AlertConsent);
      if (!active) setChecked(false);
    } catch {
      setConsentError("Keine Verbindung zum Server. Bitte noch einmal versuchen.");
    } finally {
      setConsentBusy(false);
    }
  }

  async function parseAlert() {
    setParsing(true);
    setParseError("");
    setParseNote("");
    try {
      const res = await fetch("/api/alerts/parse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setParseError(
          data.error ?? "Die Alert-Mail konnte nicht ausgewertet werden.",
        );
        return;
      }
      setMatches((prev) => [data.match as Match, ...prev]);
      setText("");
      if (data.note) setParseNote(data.note as string);
    } catch {
      setParseError("Keine Verbindung zum Server. Bitte noch einmal versuchen.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <>
      {/* So funktioniert das Modell */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {steps.map((step) => (
          <article key={step.n} className="rounded-2xl bg-panel p-5 ring-1 ring-ink/8">
            <span className="font-display text-2xl font-bold text-ink">
              {step.n}
            </span>
            <h2 className="font-display mt-3 text-base font-semibold text-ink">
              {step.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-mist">{step.text}</p>
          </article>
        ))}
      </div>

      {/* Einwilligung */}
      <section className="mt-6 rounded-2xl bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Deine Einwilligung
        </h2>
        {consent.active ? (
          <>
            <p className="mt-2 max-w-2xl leading-relaxed text-mist">
              Aktiv
              {consent.at
                ? ` seit ${new Date(consent.at).toLocaleDateString("de-DE")}`
                : ""}
              . Myulo wertet die Alert-Mails aus, die du unten einfügst –
              nur diese, nichts sonst.
            </p>
            <button
              type="button"
              onClick={() => saveConsent(false)}
              disabled={consentBusy}
              className="mt-4 rounded-full px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink/50 disabled:opacity-50"
            >
              {consentBusy ? "Wird gespeichert …" : "Einwilligung widerrufen"}
            </button>
          </>
        ) : (
          <>
            <label className="mt-3 flex max-w-2xl cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mt-1 h-4 w-4 shrink-0 accent-current"
              />
              <span className="leading-relaxed text-mist">{CONSENT_TEXT}</span>
            </label>
            <button
              type="button"
              onClick={() => saveConsent(true)}
              disabled={!checked || consentBusy}
              className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {consentBusy ? "Wird gespeichert …" : "Einwilligung speichern & aktivieren"}
            </button>
            <p className="mt-3 text-sm text-fog">
              Ohne Haken kein Aktivieren – und ohne Aktivierung keine
              Auswertung.
            </p>
          </>
        )}
        {consentError && (
          <p className="mt-4 rounded-xl bg-ink/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-ink/10">
            {consentError}
          </p>
        )}
      </section>

      {/* Alert einfügen */}
      <section className="mt-6 rounded-2xl bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          Alert-Mail einfügen
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-mist">
          Kopiere den Text einer Projekt-Alert-Mail hier hinein – zum
          Beispiel von freelancermap, GULP oder Malt. Myulo erkennt Titel,
          Plattform, Satz, Skills, Start und den Link zur Ausschreibung.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          disabled={!consent.active || parsing}
          placeholder={
            consent.active
              ? "Text der Alert-Mail hier einfügen …"
              : "Bitte zuerst oben die Einwilligung aktivieren."
          }
          className="mt-4 w-full rounded-xl bg-night p-4 leading-relaxed text-ink ring-1 ring-ink/15 outline-none placeholder:text-fog focus:ring-ink/40 disabled:opacity-50"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={parseAlert}
            disabled={!consent.active || parsing || text.trim().length < 40}
            className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {parsing ? "Wird ausgewertet …" : "Alert auswerten"}
          </button>
          <span className="text-sm text-fog">
            Das Ergebnis erscheint unten und in deinen Matches.
          </span>
        </div>
        {parseError && (
          <p className="mt-4 rounded-xl bg-ink/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-ink/10">
            {parseError}
          </p>
        )}
        {parseNote && (
          <p className="mt-4 rounded-xl bg-ink/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-ink/10">
            {parseNote}
          </p>
        )}
      </section>

      {/* Eigene Alert-Matches */}
      {matches.length > 0 && (
        <>
          <h2 className="font-display mt-10 text-xl font-semibold tracking-tight text-ink">
            Aus deinen Alerts
          </h2>
          <MatchList matches={matches} />
        </>
      )}
    </>
  );
}
