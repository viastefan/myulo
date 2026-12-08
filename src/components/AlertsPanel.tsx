"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import type { AlertConsent } from "@/lib/alerts";
import MatchList from "@/components/MatchList";

const CONSENT_TEXT =
  "I consent to Myulo evaluating the project alert emails I paste here. Only these alert emails are processed — no other emails and no access to my inbox. I can revoke this consent at any time with effect for the future.";

const steps = [
  {
    n: "1",
    title: "Your platforms send you alerts",
    text: "You have subscribed to project alerts on freelancermap, GULP, Malt and others. These emails belong to you — Myulo needs no access to the platforms.",
  },
  {
    n: "2",
    title: "Myulo reads them — only with your consent",
    text: "You paste an alert email here. Myulo detects the project, rate, skills and start, and scores everything against your profile. Nothing happens without your consent.",
  },
  {
    n: "3",
    title: "Die Projekte landen in deiner einen Ansicht",
    text: "Every project appears as a match card with a score and a reason — marked “From your alert”. You write drafts by click as usual; sending only happens after your approval.",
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
          data.error ?? "The consent could not be saved.",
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
          data.error ?? "The alert email could not be evaluated.",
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
          Your consent
        </h2>
        {consent.active ? (
          <>
            <p className="mt-2 max-w-2xl leading-relaxed text-mist">
              Active
              {consent.at
                ? ` since ${new Date(consent.at).toLocaleDateString("en-GB")}`
                : ""}
              . Myulo evaluates the alert emails you paste below —
              only these, nothing else.
            </p>
            <button
              type="button"
              onClick={() => saveConsent(false)}
              disabled={consentBusy}
              className="mt-4 inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink/50 disabled:opacity-50"
            >
              {consentBusy ? "Saving …" : "Revoke consent"}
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
              className="glass-btn mt-4 inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
            >
              {consentBusy ? "Saving …" : "Save & activate consent"}
            </button>
            <p className="mt-3 text-sm text-fog">
              No tick, no activation — and without activation, no
              evaluation.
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
          Paste an alert email
        </h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-mist">
          Copy the text of a project alert email in here — for
          example from freelancermap, GULP or Malt. Myulo detects the title,
          platform, rate, skills, start and the link to the job post.
        </p>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={10}
          disabled={!consent.active || parsing}
          placeholder={
            consent.active
              ? "Paste the alert email text here …"
              : "Please activate the consent above first."
          }
          className="mt-4 w-full rounded-xl bg-night p-4 leading-relaxed text-ink ring-1 ring-ink/15 outline-none placeholder:text-fog focus:ring-ink/40 disabled:opacity-50"
        />
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={parseAlert}
            disabled={!consent.active || parsing || text.trim().length < 40}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40"
          >
            {parsing ? "Evaluating …" : "Evaluate alert"}
          </button>
          <span className="text-sm text-fog">
            The result appears below and in your matches.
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
            From your alerts
          </h2>
          <MatchList matches={matches} />
        </>
      )}
    </>
  );
}
