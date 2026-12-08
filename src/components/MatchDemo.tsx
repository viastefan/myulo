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
    <div className="relative h-24 w-24 shrink-0 sm:h-28 sm:w-28">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          className="ring-track"
          strokeWidth="7"
        />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ stroke: "var(--color-accent)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-medium text-ink">
          {shown}
        </span>
        <span className="text-[11px] font-medium tracking-wider text-fog uppercase">
          Match score
        </span>
      </div>
    </div>
  );
}

export default function MatchDemo() {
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
            "That didn't work just now. Please try again.",
        );
        return;
      }
      setResult(data.result as MatchResult);
      setRuleBased(data.source === "rule-based");
    } catch {
      setError(
        "No connection to the server. Please check your internet connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section>
      <div className="shell py-20 sm:py-24">
        <h2 className="font-display t-h2 max-w-2xl font-medium text-ink">
          Scored, not just listed — Claude scores a real job post against
          a sample profile, and shows its reasoning.
        </h2>

        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
          <div className="min-w-0">
            <label
              htmlFor="demo-job"
              className="text-sm font-medium tracking-wide text-ink"
            >
              Job post
            </label>
            <textarea
              id="demo-job"
              value={jobText}
              onChange={(e) => setJobText(e.target.value)}
              rows={6}
              placeholder="Paste the text of a real job post here — or load the sample."
              className="mt-3 w-full resize-y rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-sm leading-relaxed text-ink placeholder:text-fog focus:border-ink/40 focus:outline-none"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={run}
                disabled={loading || jobText.trim().length < 60}
                className="inline-flex min-h-9 items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? "Claude is checking …" : "Calculate score"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setJobText(sampleJobText);
                  setError("");
                }}
                className="inline-flex min-h-9 items-center rounded-full bg-ink/6 px-4 py-2 text-sm font-medium text-mist transition hover:bg-ink/10 hover:text-ink"
              >
                Load sample
              </button>
            </div>

            {/* Beispiel-Profil als ruhige redaktionelle Zeilen — keine Chip-Wand */}
            <div className="mt-9 border-t border-ink/10 pt-6">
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
                    Sample profile — the score runs against this
                  </span>
                </p>
              </div>
              <p className="mt-4 leading-relaxed text-mist">
                {sampleProfile.skills
                  .map((s) => `${s.name}${s.years ? ` · ${s.years} yrs` : ""}`)
                  .join("  —  ")}
              </p>
              <p className="leading-relaxed text-mist">
                Day rate €{sampleProfile.rateDay} · Remote only · Available{" "}
                {sampleProfile.availability}
              </p>
            </div>
          </div>

          <div aria-live="polite" className="min-w-0">
            {loading && (
              <p className="font-display pt-2 text-[15px] font-medium text-ink">
                Claude is reading the job post …
              </p>
            )}

            {!loading && error && (
              <div className="pt-2">
                <p className="font-display text-[15px] font-medium text-ink">
                  Not possible right now
                </p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">
                  {error}
                </p>
              </div>
            )}

            {!loading && !error && !result && (
              <p className="pt-2 text-[15px] text-fog">
                Your score will appear here.
              </p>
            )}

            {!loading && result && (
              <div className="rounded-[20px] bg-panel p-6 ring-1 ring-ink/8 sm:p-7">
                <div className="flex flex-wrap items-center gap-6">
                  <ScoreRing score={result.score} />
                  <p className="min-w-48 flex-1 text-[15px] leading-relaxed text-ink">
                    {result.reason}
                  </p>
                </div>

                {ruleBased && (
                  <p className="mt-5 text-sm text-fog">
                    Quick rule-based estimate — the full Claude scoring
                    starts with the beta.
                  </p>
                )}

                {result.caps.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-ink/5 px-5 py-4">
                    <p className="text-sm font-medium text-ink">
                      Score capped — hard exclusion:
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
                    <p className="text-sm font-medium text-ink">Strengths</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">Gaps</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.gaps.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-7 text-sm text-fog">
                  In the beta, Myulo writes the draft right along with it.{" "}
                  <a href="#warteliste" className="font-medium text-mist underline underline-offset-4">
                    Join the waitlist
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
