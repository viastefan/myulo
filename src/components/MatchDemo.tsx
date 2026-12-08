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
    <div className="relative h-28 w-28 shrink-0">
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
          style={{ stroke: "var(--color-ink)" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-3xl font-bold text-ink">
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
            "That didn't work just now. Please try again.",
        );
        return;
      }
      setResult(data.result as MatchResult);
    } catch {
      setError(
        "No connection to the server. Please check your internet connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-2xl border border-ink/15 bg-ink/5 px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-ink focus:border-ink/40 focus:outline-none";

  return (
    <section className="border-y border-ink/[0.06] bg-panel">
      <div className="shell py-14 sm:py-16">
        <h2 className="font-display t-h2 max-w-2xl font-semibold text-ink">
          Scored, not just listed.
        </h2>
        <p className="lead mt-4 max-w-2xl text-mist">
          Claude reads a real job post and explains the score against a
          sample profile.
        </p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.9fr] lg:gap-12">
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
              rows={5}
              placeholder="Paste the text of a real job post here — or load the sample."
              className={`mt-3 ${inputClass} resize-y`}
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
                className="inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium text-mist ring-1 ring-ink/20 transition hover:text-ink hover:ring-ink/40"
              >
                Load sample
              </button>
            </div>

            <div className="mt-8 rounded-2xl bg-night p-5 ring-1 ring-ink/8">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=128&h=128&fit=crop&crop=faces"
                  alt=""
                  width={40}
                  height={40}
                  loading="lazy"
                  className="h-10 w-10 shrink-0 rounded-full bg-panel-3 object-cover ring-1 ring-ink/15"
                />
                <p className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-ink">
                    Jonas Berger
                  </span>
                  <span className="block truncate text-sm text-ink">
                    Sample profile (demo) — the score is checked against this
                  </span>
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {sampleProfile.skills.map((s) => (
                  <span
                    key={s.name}
                    className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-ink/10"
                  >
                    {s.name}
                    {s.years ? ` · ${s.years} yrs` : ""}
                  </span>
                ))}
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-ink/10">
                  Day rate €{sampleProfile.rateDay}
                </span>
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-ink/10">
                  Remote only
                </span>
                <span className="rounded-full bg-panel-2 px-3 py-1.5 text-xs font-medium text-mist ring-1 ring-ink/10">
                  Available {sampleProfile.availability}
                </span>
              </div>
            </div>
          </div>

          <div aria-live="polite" className="min-w-0">
            {loading && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl bg-night p-8 text-center ring-1 ring-ink/8">
                <p className="font-display text-[15px] font-semibold text-ink">
                  Claude is reading the job post …
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl bg-night p-8 text-center ring-1 ring-ink/8">
                <p className="font-display text-[15px] font-semibold text-ink">
                  Not possible right now
                </p>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-mist">
                  {error}
                </p>
              </div>
            )}

            {!loading && !error && !result && (
              <div className="flex h-full min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 p-8 text-center">
                <p className="font-display text-[15px] font-semibold text-ink">
                  Your score will appear here
                </p>
              </div>
            )}

            {!loading && result && (
              <div className="rounded-2xl bg-night p-6 ring-1 ring-ink/8 sm:p-7">
                <div className="flex flex-wrap items-center gap-6">
                  <ScoreRing score={result.score} />
                  <p className="min-w-48 flex-1 text-[15px] leading-relaxed text-ink">
                    {result.reason}
                  </p>
                </div>

                {result.caps.length > 0 && (
                  <div className="mt-6 rounded-2xl bg-ink/5 px-5 py-4 ring-1 ring-ink/10">
                    <p className="text-sm font-semibold text-ink">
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
                    <p className="text-sm font-semibold text-ink">Strengths</p>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-mist">
                      {result.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-ink">Gaps</p>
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
