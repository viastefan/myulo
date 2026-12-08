"use client";

import { useEffect, useRef, useState } from "react";
import { sampleJobText, sampleProfile, type MatchResult } from "@/lib/ai";

function ScoreRing({ score }: { score: number }) {
  const [shown, setShown] = useState(0);
  const raf = useRef<number>(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(Math.round(score * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [score]);

  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (shown / 100) * c;

  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="7"
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="#4a6fa5"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-semibold text-white">
          {shown}
        </span>
        <span className="text-[11px] font-medium tracking-wider text-fog uppercase">
          Match-Score
        </span>
      </div>
    </div>
  );
}

export default function MatchDemo() {
  const [jobText, setJobText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<MatchResult | null>(null);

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
            "Das hat gerade nicht geklappt. Bitte versuch es noch einmal.",
        );
        return;
      }
      setResult(data.result as MatchResult);
    } catch {
      setError(
        "Keine Verbindung zum Server. Bitte prüfe deine Internetverbindung und versuch es erneut.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-2xl border border-white/12 bg-white/5 px-5 py-4 text-base leading-relaxed text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none";

  return (
    <section className="border-y border-white/[0.06] bg-panel">
      <div className="shell py-20 sm:py-24">
        <h2 className="font-display t-h2 max-w-2xl font-medium text-white">
          Teste den Match-Score. Live.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist">
          Das ist keine Attrappe: Unsere Claude-KI liest die Ausschreibung,
          prüft sie gegen ein Freelancer-Profil und begründet den Score –
          inklusive harter Ausschlüsse, die alles deckeln.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
          <div>
            <label
              htmlFor="demo-job"
              className="text-sm font-medium tracking-wide text-white"
            >
              Projektausschreibung
            </label>
            <textarea
              id="demo-job"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              rows={11}
              placeholder="Füge hier den Text einer echten Ausschreibung ein – oder lade das Beispiel."
              className={`mt-3 ${inputClass} resize-y`}
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={run}
                disabled={loading || jobText.trim().length < 60}
                className="rounded-full bg-marine text-white hover:bg-marine-2 px-6 py-3 font-medium transition disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Claude prüft …" : "Score berechnen"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJobText(sampleJobText);
                  setError("");
                }}
                className="rounded-full px-5 py-3 font-medium text-mist ring-1 ring-white/20 transition hover:text-white hover:ring-white/40"
              >
                Beispiel laden
              </button>
            </div>

            <div className="mt-8 rounded-2xl bg-night p-5 ring-1 ring-white/8">
              <p className="text-sm font-medium text-white">
                Geprüft wird gegen dieses Beispiel-Profil:
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {sampleProfile.skills.map((s) => (
                  <span
                    key={s.name}
                    className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-white/10"
                  >
                    {s.name}
                    {s.years ? ` · ${s.years} J.` : ""}
                  </span>
                ))}
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-white/10">
                  Tagessatz {sampleProfile.rateDay} €
                </span>
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-white/10">
                  Nur remote
                </span>
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-white/10">
                  Verfügbar {sampleProfile.availability}
                </span>
              </div>
            </div>
          </div>

          <div aria-live="polite">
            {loading && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl bg-night p-8 text-center ring-1 ring-white/8">
                <p className="font-display text-lg font-medium text-white">
                  Claude liest die Ausschreibung …
                </p>
                <p className="mt-2 text-sm leading-relaxed text-fog">
                  Skills, Satz, Start und Arbeitsmodell werden gegen das
                  Profil geprüft.
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl bg-night p-8 text-center ring-1 ring-white/8">
                <p className="font-display text-lg font-medium text-white">
                  Gerade nicht möglich
                </p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">
                  {error}
                </p>
              </div>
            )}

            {!loading && !error && !result && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-white/12 p-8 text-center">
                <p className="font-display text-lg font-medium text-white">
                  Hier erscheint dein Score
                </p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-fog">
                  Mit Begründung, Stärken und ehrlichen Lücken – so, wie du
                  es später jeden Morgen in deiner Ansicht siehst.
                </p>
              </div>
            )}

            {!loading && result && (
              <div className="rounded-2xl bg-night p-7 ring-1 ring-white/8 sm:p-8">
                <div className="flex flex-wrap items-center gap-6">
                  <ScoreRing score={result.score} />
                  <p className="min-w-48 flex-1 text-lg leading-relaxed text-white">
                    {result.reason}
                  </p>
                </div>

                {result.caps.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-white/6 px-5 py-4 ring-1 ring-white/10">
                    <p className="text-sm font-semibold text-white">
                      Score gedeckelt – harter Ausschluss:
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
                    <p className="text-sm font-semibold text-white">Stärken</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">Lücken</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.gaps.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-7 text-sm text-fog">
                  Gefällt dir das Ergebnis? In der Beta schreibt Myulo dazu
                  gleich den Bewerbungsentwurf.{" "}
                  <a href="#warteliste" className="font-medium text-steel underline underline-offset-4">
                    Auf die Warteliste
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
