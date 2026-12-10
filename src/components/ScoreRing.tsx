"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ScoreBreakdown } from "@/lib/score";
import { componentLabel, pickBi } from "@/lib/score";
import { useLang } from "@/components/Lang";

/**
 * DAS Score-Element des Produkts: Farb-Ring mit feinem Verlauf
 * (Website: Grün, App: Petrol — über die Akzent-Token gesteuert),
 * Zahl als echter Text in der Mitte, zählt beim ersten Sichtbarwerden
 * in ~600 ms hoch, der Ring zeichnet sich mit. EIN System, zwei
 * Größen: kompakt (46 px, Listen) und groß (Held: Detailansicht,
 * Profil, Website). Kein zweites Score-Format irgendwo sonst.
 */

/* Der Score-Ton läuft über die zentralen Burgund-Token (--color-berry /
   --color-berry-light in globals.css, per style gesetzt, weil
   SVG-Attribute keine var()-Werte lesen): auf der Website das tiefe
   Himbeer-Burgund (Nutzer-Korrektur 9. Dez. 2026, 21:21 Uhr — kein
   Grün mehr), in der App (.app-scope) reines Monochrom — Weiß auf
   dunklem Grund, Fast-Schwarz auf hellem. */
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
  const [display, setDisplay] = useState(score);
  const started = useRef(false);
  const gradientId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !started.current) {
          started.current = true;
          setDisplay(0);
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

  const hero = size >= 80;
  const ring = (
    <>
      <svg
        width={size}
        height={size}
        viewBox="0 0 46 46"
        className="-rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style={{ stopColor: "var(--color-berry-light)" }} />
            <stop offset="100%" style={{ stopColor: "var(--color-berry)" }} />
          </linearGradient>
        </defs>
        <circle
          cx="23"
          cy="23"
          r={R}
          fill="none"
          strokeWidth={hero ? 2.6 : 3.5}
          className="stroke-ink/10"
        />
        <circle
          cx="23"
          cy="23"
          r={R}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={hero ? 2.6 : 3.5}
          strokeLinecap="round"
          strokeDasharray={CIRC}
          strokeDashoffset={CIRC * (1 - display / 100)}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-semibold text-ink tabular-nums"
        style={{ fontSize: Math.max(12, Math.round(size * 0.30)) }}
      >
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
        aria-label={`Score ${score} of 100`}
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
      aria-label={`Score ${score} of 100 — why this score?`}
      className="press relative inline-flex shrink-0 rounded-full"
    >
      {ring}
    </button>
  );
}

/** Alle Komponenten eines Breakdowns als Balken (Wert + Gewicht). */
export function ScoreBars({
  breakdown,
  shown,
  showWeights = false,
}: {
  breakdown: ScoreBreakdown;
  shown: boolean;
  showWeights?: boolean;
}) {
  const { lang } = useLang();
  return (
    <div className="flex flex-col gap-4">
      {breakdown.parts.map((part, i) => (
        <div key={part.key}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-medium text-ink">
              {pickBi(lang, componentLabel(part.key))}
              {showWeights && (
                <span className="ml-2 text-xs font-normal text-fog">
                  {part.weight}%
                </span>
              )}
            </span>
            <span className="text-sm text-mist tabular-nums">{part.value}</span>
          </div>
          <div className="mt-1.5 h-[6px] overflow-hidden rounded-full bg-ink/8">
            <div
              className="h-full rounded-full bg-berry transition-[width] duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
              style={{
                width: shown ? `${part.value}%` : "0%",
                transitionDelay: `${120 + i * 70}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Bottom Sheet als Schnellblick: alle Komponenten + Weg in die Detailansicht. */
export function ScoreSheet({
  title,
  subtitle,
  breakdown,
  reason,
  onClose,
  onShowDetail,
}: {
  title: string;
  subtitle?: string;
  breakdown: ScoreBreakdown;
  reason?: string;
  onClose: () => void;
  onShowDetail?: () => void;
}) {
  const { lang } = useLang();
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

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={lang === "de" ? "Warum dieser Score?" : "Why this score?"}
    >
      <button
        type="button"
        aria-label={lang === "de" ? "Schließen" : "Close"}
        onClick={onClose}
        className={`absolute inset-0 h-full w-full bg-ink/35 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-panel px-6 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[0_-18px_50px_-20px_rgba(0,0,0,0.35)] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${shown ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto h-[5px] w-10 rounded-full bg-ink/15" aria-hidden="true" />
        <div className="mt-5 flex items-center gap-4">
          <ScoreRing score={breakdown.total} size={54} />
          <div className="min-w-0">
            <p className="font-display truncate text-[17px] font-semibold text-ink">
              {title}
            </p>
            {subtitle && (
              <p className="truncate text-sm text-mist">{subtitle}</p>
            )}
          </div>
        </div>
        <div className="mt-6">
          <ScoreBars breakdown={breakdown} shown={shown} />
        </div>
        {reason && (
          <p className="mt-6 text-[15px] leading-relaxed text-mist">{reason}</p>
        )}
        <p className="mt-3 text-[13px] leading-relaxed text-fog">
          {lang === "de"
            ? "Der Score ist eine Entscheidungshilfe, nie ein Versprechen — du entscheidest."
            : "The score is a decision aid, never a promise — you decide."}
        </p>
        {onShowDetail && (
          <button
            type="button"
            onClick={onShowDetail}
            className="press mt-6 inline-flex h-[50px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-medium text-night transition hover:bg-ink/85"
          >
            {lang === "de" ? "Volle Aufschlüsselung ansehen" : "See the full breakdown"}
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          className={`press inline-flex h-[50px] w-full items-center justify-center rounded-full text-[15px] font-medium text-ink transition hover:bg-ink/5 ${onShowDetail ? "mt-2" : "mt-6"}`}
        >
          {lang === "de" ? "Verstanden" : "Got it"}
        </button>
      </div>
    </div>
  );
}
