"use client";

import { useEffect, useRef, useState } from "react";
import type { Match } from "@/lib/data";

/**
 * DAS Score-Element des Produkts (Design-Entscheidung 3): Petrol-Ring
 * 46 px, Zahl als echter Text in der Mitte, zählt beim ersten
 * Sichtbarwerden in ~600 ms von 0 auf den Wert. Tippen öffnet das
 * Bottom Sheet mit der Drei-Balken-Begründung (Skills, Verfügbarkeit,
 * Budget). Kein zweites Score-Format irgendwo sonst.
 */

const PETROL = "#0a5c63";
const R = 19;
const CIRC = 2 * Math.PI * R;

export function ScoreRing({
  score,
  onTap,
  size = 46,
}: {
  score: number;
  onTap?: () => void;
  size?: number;
}) {
  const ref = useRef<HTMLButtonElement | HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          const t0 = performance.now();
          const dur = 600;
          const tick = (t: number) => {
            const p = Math.min(1, (t - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            setDisplay(Math.round(eased * score));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [score]);

  const ring = (
    <>
      <svg
        width={size}
        height={size}
        viewBox="0 0 46 46"
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle cx="23" cy="23" r={R} fill="none" strokeWidth="3.5" className="stroke-ink/10" />
        <circle
          cx="23"
          cy="23"
          r={R}
          fill="none"
          stroke={PETROL}
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - display / 100)}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-display text-[13px] font-semibold text-ink tabular-nums">
        {display}
      </span>
    </>
  );

  if (!onTap) {
    return (
      <span
        ref={ref as React.RefObject<HTMLSpanElement>}
        className="relative inline-flex shrink-0"
        role="img"
        aria-label={`Match score ${score} of 100`}
      >
        {ring}
      </span>
    );
  }
  return (
    <button
      type="button"
      ref={ref as React.RefObject<HTMLButtonElement>}
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      aria-label={`Match score ${score} of 100 — why this score?`}
      className="press relative inline-flex shrink-0 rounded-full"
    >
      {ring}
    </button>
  );
}

/** Bottom Sheet mit der Score-Begründung: drei Balken + ein Satz. */
export function ScoreSheet({
  match,
  onClose,
}: {
  match: Match;
  onClose: () => void;
}) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const parts = match.scoreParts;
  const bars = parts
    ? [
        { label: "Skills", value: parts.skills },
        { label: "Availability", value: parts.availability },
        { label: "Budget", value: parts.budget },
      ]
    : [];

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Why this score?">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`absolute inset-0 h-full w-full bg-ink/35 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 rounded-t-[28px] bg-panel px-6 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[0_-18px_50px_-20px_rgba(0,0,0,0.35)] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${shown ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto h-[5px] w-10 rounded-full bg-ink/15" aria-hidden="true" />
        <div className="mt-5 flex items-center gap-4">
          <ScoreRing score={match.score} size={54} />
          <div className="min-w-0">
            <p className="font-display truncate text-[17px] font-semibold text-ink">
              {match.title}
            </p>
            <p className="truncate text-sm text-mist">
              {match.company} · {match.platform}
              {match.score >= 90 ? " · Top match" : ""}
            </p>
          </div>
        </div>
        {bars.length > 0 && (
          <div className="mt-6 flex flex-col gap-4">
            {bars.map((bar, i) => (
              <div key={bar.label}>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-medium text-ink">{bar.label}</span>
                  <span className="text-sm text-mist tabular-nums">{bar.value}</span>
                </div>
                <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-ink/8">
                  <div
                    className="h-full rounded-full bg-[#0a5c63] transition-[width] duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
                    style={{ width: shown ? `${bar.value}%` : "0%", transitionDelay: `${120 + i * 90}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
        <p className="mt-6 text-[15px] leading-relaxed text-mist">{match.reason}</p>
        <p className="mt-3 text-[13px] leading-relaxed text-fog">
          The score is a decision aid, never a promise — you decide who you
          apply to.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="press mt-6 inline-flex h-[50px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-medium text-night transition hover:bg-ink/85"
        >
          Got it
        </button>
      </div>
    </div>
  );
}
