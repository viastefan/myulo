"use client";

import { useState } from "react";
import { sampleJobText, sampleProfile, type MatchResult } from "@/lib/ai";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { useLang } from "@/components/Lang";

export default function MatchDemo() {
  const { lang } = useLang();
  const de = lang === "de";
  // Die Beispiel-Ausschreibung ist vorbefüllt — die Demo ist sofort
  // ausprobierbar, kein riesiges leeres Textfeld als Dauerzustand.
  const [jobText, setJobText] = useState(sampleJobText);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);
  const [ruleBased, setRuleBased] = useState(false);

  async function run() {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile: sampleProfile, jobText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(
          data.error ??
            (de
              ? "Das hat gerade nicht geklappt. Bitte versuch es noch einmal."
              : "That didn't work just now. Please try again."),
        );
        return;
      }
      setResult(data.result as MatchResult);
      setRuleBased(data.source === "rule-based");
    } catch {
      setError(
        de
          ? "Keine Verbindung zum Server. Bitte prüfe deine Internetverbindung und versuch es noch einmal."
          : "No connection to the server. Please check your internet connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <h2 className="font-display t-h2 tx-inset max-w-2xl font-medium text-ink">
          {de
            ? "Bewertet, nicht nur gelistet — Claude bewertet eine echte Ausschreibung gegen ein Beispiel-Profil und zeigt seine Begründung."
            : "Scored, not just listed — Claude scores a real job post against a sample profile, and shows its reasoning."}
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
          <div className="min-w-0">
            <label
              htmlFor="demo-job"
              className="text-sm font-medium tracking-wide text-ink"
            >
              {de ? "Ausschreibung" : "Job post"}
            </label>
            <textarea
              id="demo-job"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              rows={6}
              placeholder={de ? "Füge hier den Text einer echten Ausschreibung ein — oder lade das Beispiel." : "Paste the text of a real job post here — or load the sample."}
              className="mt-3 w-full resize-y rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-fog focus:border-ink/40 focus:outline-none"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={run}
                disabled={loading || jobText.trim().length < 60}
                className="inline-flex min-h-9 items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading
                  ? de
                    ? "Claude prüft …"
                    : "Claude is checking …"
                  : de
                    ? "Score berechnen"
                    : "Calculate score"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJobText(sampleJobText);
                  setError("");
                }}
                className="inline-flex min-h-9 items-center rounded-full bg-ink/6 px-4 py-2 text-sm font-medium text-mist transition hover:bg-ink/10 hover:text-ink"
              >
                {de ? "Beispiel laden" : "Load sample"}
              </button>
            </div>

            {/* Beispiel-Profil als ruhige redaktionelle Zeilen — keine Chip-Wand */}
            <div className="mt-9 pt-2">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=128&h=128&fit=crop&crop=faces"
                  alt=""
                  width={48}
                  height={48}
                  loading="lazy"
                  className="h-12 w-12 shrink-0 rounded-full bg-panel-3 object-cover"
                />
                <p className="min-w-0">
                  <span className="block text-[15px] font-medium text-ink">
                    Jonas Berger
                  </span>
                  <span className="block text-[15px] text-mist">
                    {de
                      ? "Beispiel-Profil — dagegen läuft der Score"
                      : "Sample profile — the score runs against this"}
                  </span>
                </p>
              </div>
              <p className="mt-4 leading-relaxed text-mist">
                {sampleProfile.skills
                  .map((s) => `${s.name}${s.years ? ` · ${s.years} ${de ? "J." : "yrs"}` : ""}`)
                  .join("  —  ")}
              </p>
              <p className="leading-relaxed text-mist">
                {de
                  ? `Tagessatz ${sampleProfile.rateDay} € · Nur remote · Verfügbar ${sampleProfile.availability}`
                  : `Day rate €${sampleProfile.rateDay} · Remote only · Available ${sampleProfile.availability}`}
              </p>
            </div>
          </div>

          <div aria-live="polite" className="flex min-w-0 flex-col">
            {loading && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-[20px] bg-panel px-6 py-14 text-center ring-1 ring-ink/10">
                <span
                  aria-hidden="true"
                  className="h-10 w-10 animate-spin rounded-full border-2 border-ink/15 border-t-accent"
                />
                <p className="font-display mt-5 text-[15px] font-medium text-ink">
                  {de ? "Claude liest die Ausschreibung …" : "Claude is reading the job post …"}
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-[20px] bg-panel px-6 py-14 text-center ring-1 ring-ink/10">
                <p className="font-display text-[15px] font-medium text-ink">
                  {de ? "Gerade nicht möglich" : "Not possible right now"}
                </p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">
                  {error}
                </p>
              </div>
            )}

            {!loading && !error && !result && (
              <div className="flex flex-1 flex-col items-center justify-center rounded-[20px] bg-panel px-6 py-14 text-center ring-1 ring-ink/10">
                <svg
                  viewBox="0 0 46 46"
                  className="h-24 w-24 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="23"
                    cy="23"
                    r="19"
                    fill="none"
                    strokeWidth="3.5"
                    strokeDasharray="4 7"
                    strokeLinecap="round"
                    className="stroke-ink/25"
                  />
                </svg>
                <p className="font-display mt-6 text-lg font-medium text-ink">
                  {de ? "Dein Score erscheint hier." : "Your score will appear here."}
                </p>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-fog">
                  {de
                    ? "Ausschreibung links prüfen lassen — Claude bewertet sie gegen das Beispiel-Profil und schreibt die Begründung dazu."
                    : "Run the job post on the left — Claude scores it against the sample profile and writes out the reasoning."}
                </p>
              </div>
            )}

            {!loading && result && (
              <div className="flex-1 rounded-[20px] bg-panel p-6 ring-1 ring-ink/8 sm:p-7">
                <div className="flex flex-wrap items-center gap-6">
                  <ScoreRing score={result.score} size={96} />
                  <p className="min-w-48 flex-1 text-[15px] leading-relaxed text-ink">
                    {result.reason}
                  </p>
                </div>

                {result.breakdown && (
                  <div className="mt-6">
                    <ScoreBars breakdown={result.breakdown} shown showWeights />
                  </div>
                )}

                {ruleBased && (
                  <p className="mt-5 text-sm text-fog">
                    {de
                      ? "Schnelle regelbasierte Schätzung — das volle Claude-Scoring startet mit der Beta."
                      : "Quick rule-based estimate — the full Claude scoring starts with the beta."}
                  </p>
                )}

                {result.caps.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-ink/5 px-5 py-4">
                    <p className="text-sm font-medium text-ink">
                      {de ? "Score gedeckelt — harter Ausschluss:" : "Score capped — hard exclusion:"}
                    </p>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-mist">
                      {result.caps.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-6 grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-sm font-medium text-ink">{de ? "Stärken" : "Strengths"}</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{de ? "Lücken" : "Gaps"}</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.gaps.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-7 text-sm text-fog">
                  {de
                    ? "In der Beta schreibt Myulo den Entwurf gleich mit. "
                    : "In the beta, Myulo writes the draft right along with it. "}
                  <a href="#warteliste" className="font-medium text-mist underline underline-offset-4">
                    {de ? "Auf die Warteliste" : "Join the waitlist"}
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
