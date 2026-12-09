"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import type { AlertConsent } from "@/lib/alerts";
import MatchList from "@/components/MatchList";
import { EmptyState } from "@/components/ui";
import { useLang } from "@/components/Lang";
import type { Bi, Lang } from "@/lib/i18n";

const CONSENT_TEXT: Bi = {
  en: "I consent to Myulo evaluating the project alert emails I paste here. Only these alert emails are processed — no other emails and no access to my inbox. I can revoke this consent at any time with effect for the future.",
  de: "Ich willige ein, dass Myulo die Projekt-Alert-Mails auswertet, die ich hier einfüge. Verarbeitet werden nur diese Alert-Mails — keine anderen E-Mails und kein Zugriff auf mein Postfach. Ich kann diese Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen.",
};

function stepsFor(lang: Lang) {
  const de = lang === "de";
  return [
    {
      n: "1",
      title: de ? "Deine Plattformen senden dir Alerts" : "Your platforms send you alerts",
      text: de
        ? "Du abonnierst Projekt-Alerts auf freelancermap, GULP, Malt und anderen. Die Mails sind deine — Myulo braucht keinen Plattform-Zugriff."
        : "You subscribe to project alerts on freelancermap, GULP, Malt and others. The emails are yours — Myulo needs no platform access.",
    },
    {
      n: "2",
      title: de ? "Myulo liest sie — nur mit deiner Einwilligung" : "Myulo reads them — only with your consent",
      text: de
        ? "Du fügst hier eine Alert-Mail ein. Myulo erkennt Projekt, Satz und Skills und bewertet sie gegen dein Profil."
        : "You paste an alert email here. Myulo detects project, rate and skills, and scores it against your profile.",
    },
    {
      n: "3",
      title: de ? "Die Projekte landen in deiner einen Ansicht" : "The projects land in your one view",
      text: de
        ? "Jedes Projekt erscheint als Match mit Score und Begründung — markiert als „Aus deinem Alert“."
        : "Each project appears as a match with score and reason — marked “From your alert”.",
    },
  ];
}

export default function AlertsPanel({
  initialConsent,
  initialMatches,
}: {
  initialConsent: AlertConsent;
  initialMatches: Match[];
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const steps = stepsFor(lang);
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
          data.error ?? (de ? "Die Einwilligung konnte nicht gespeichert werden." : "The consent could not be saved."),
        );
        return;
      }
      setConsent(data.consent as AlertConsent);
      if (!active) setChecked(false);
    } catch {
      setConsentError(de ? "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal." : "No connection to the server. Please try again in a moment.");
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
          data.error ?? (de ? "Die Alert-Mail konnte nicht ausgewertet werden." : "The alert email could not be evaluated."),
        );
        return;
      }
      setMatches((prev) => [data.match as Match, ...prev]);
      setText("");
      if (data.note) setParseNote(data.note as string);
    } catch {
      setParseError(de ? "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal." : "No connection to the server. Please try again in a moment.");
    } finally {
      setParsing(false);
    }
  }

  return (
    <>
      {/* So funktioniert das Modell */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {steps.map((step) => (
          <article key={step.n} className="rounded-[24px] bg-panel p-5 sm:p-6">
            <span className="font-display text-xl font-medium text-ink/40">
              {step.n}
            </span>
            <h2 className="font-display mt-2.5 text-base font-medium text-ink">
              {step.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink/70">{step.text}</p>
          </article>
        ))}
      </div>

      {/* Einwilligung */}
      <section className="mt-10 pt-2">
        <h2 className="font-display text-lg font-medium text-ink">
          {de ? "Deine Einwilligung" : "Your consent"}
        </h2>
        {consent.active ? (
          <>
            <p className="mt-2 max-w-2xl leading-relaxed text-mist">
              {de ? "Aktiv" : "Active"}
              {consent.at
                ? de
                  ? ` seit dem ${new Date(consent.at).toLocaleDateString("de-DE")}`
                  : ` since ${new Date(consent.at).toLocaleDateString("en-GB")}`
                : ""}
              {de
                ? ". Myulo wertet die Alert-Mails aus, die du unten einfügst — nur diese, nichts anderes."
                : ". Myulo evaluates the alert emails you paste below — only these, nothing else."}
            </p>
            <button
              type="button"
              onClick={() => saveConsent(false)}
              disabled={consentBusy}
              className="mt-4 inline-flex min-h-9 items-center rounded-full bg-ink/8 px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/12 disabled:opacity-50"
            >
              {consentBusy ? (de ? "Wird gespeichert …" : "Saving …") : de ? "Einwilligung widerrufen" : "Revoke consent"}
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
              <span className="leading-relaxed text-mist">{CONSENT_TEXT[lang]}</span>
            </label>
            <button
              type="button"
              onClick={() => saveConsent(true)}
              disabled={!checked || consentBusy}
              className="glass-btn mt-4 inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              {consentBusy ? (de ? "Wird gespeichert …" : "Saving …") : de ? "Einwilligung speichern & aktivieren" : "Save & activate consent"}
            </button>
          </>
        )}
        {consentError && (
          <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
            {consentError}
          </p>
        )}
      </section>

      {/* Alert einfügen */}
      <section className="mt-10 pt-2">
        <h2 className="font-display text-lg font-medium text-ink">
          {de ? "Eine Alert-Mail einfügen" : "Paste an alert email"}
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-mist">
          {de
            ? "Kopiere eine Projekt-Alert-Mail hier hinein — Myulo erkennt Titel, Plattform, Satz, Skills, Start und den Link zur Ausschreibung."
            : "Copy a project alert email in here — Myulo detects title, platform, rate, skills, start and the link to the job post."}
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          disabled={!consent.active || parsing}
          placeholder={
            consent.active
              ? de
                ? "Füge den Text der Alert-Mail hier ein …"
                : "Paste the alert email text here …"
              : de
                ? "Bitte aktiviere zuerst die Einwilligung oben."
                : "Please activate the consent above first."
          }
          className="mt-4 w-full rounded-xl bg-night p-4 leading-relaxed text-ink ring-1 ring-ink/15 outline-none placeholder:text-fog focus:ring-ink/40 disabled:opacity-50"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={parseAlert}
            disabled={!consent.active || parsing || text.trim().length < 40}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            {parsing ? (de ? "Wird ausgewertet …" : "Evaluating …") : de ? "Alert auswerten" : "Evaluate alert"}
          </button>
          <span className="text-sm text-ink/55">
            {de ? "Das Ergebnis erscheint unten und in deinen Matches." : "The result appears below and in your matches."}
          </span>
        </div>
        {parseError && (
          <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
            {parseError}
          </p>
        )}
        {parseNote && (
          <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
            {parseNote}
          </p>
        )}
      </section>

      {/* Eigene Alert-Matches */}
      {matches.length === 0 && (
        <>
          <h2 className="font-display mt-10 text-xl font-medium tracking-tight text-ink">
            {de ? "Aus deinen Alerts" : "From your alerts"}
          </h2>
          <EmptyState
            className="mt-4"
            text={
              de
                ? "Noch keine Alerts ausgewertet — füge oben eine Alert-Mail ein, dann erscheinen deine Projekte hier."
                : "No alerts evaluated yet — paste an alert email above and your projects will appear here."
            }
          />
        </>
      )}
      {matches.length > 0 && (
        <>
          <h2 className="font-display mt-10 text-xl font-medium tracking-tight text-ink">
            {de ? "Aus deinen Alerts" : "From your alerts"}
          </h2>
          <MatchList matches={matches} />
        </>
      )}
    </>
  );
}
