"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Motion-Design-Szenen für die drei „What our app does“-Karten.
 * Collect und Draft laufen als ruhige CSS-Fensteranimationen (5 s Zyklus,
 * Klassen in globals.css; bei prefers-reduced-motion statischer Endzustand).
 * Score zählt per JS hoch, sobald die Karte sichtbar ist, und wiederholt
 * dezent; bei reduced motion steht der Endwert 94 % still.
 */

const collectLogos = [
  { name: "freelancermap", src: "/logos/freelancermap.svg", cls: "h-[10px] w-auto" },
  { name: "GULP", src: "/logos/gulp-wordmark.svg", cls: "h-[10px] w-auto" },
  { name: "Malt", src: "/logos/malt.svg", cls: "h-[10px] w-auto" },
];

export function CollectScene() {
  return (
    <div className="flex flex-col items-center gap-2.5" aria-hidden="true">
      <div className="flex items-start gap-2">
        {collectLogos.map((p, i) => (
          <span
            key={p.name}
            className="scene-chip inline-flex items-center rounded-lg bg-ink/6 px-2.5 py-1.5 ring-1 ring-ink/10"
            style={{ animationDelay: `${i * 0.6}s` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt="" loading="lazy" className={`partner-logo-strong ${p.cls}`} />
          </span>
        ))}
      </div>
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 text-fog"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 4v13m0 0l-5-5m5 5l5-5" />
      </svg>
      <span className="scene-inbox font-display inline-block rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-night">
        One inbox
      </span>
    </div>
  );
}

const RING_C = 169.6; // circumference of the score ring (r = 27)
const SCORE_TARGET = 94;

export function ScoreScene() {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(SCORE_TARGET);
      return;
    }
    let raf = 0;
    let timeout = 0;
    let running = false;
    let cancelled = false;

    const cycle = () => {
      if (cancelled) return;
      const start = performance.now();
      const duration = 1500;
      const tick = (now: number) => {
        if (cancelled) return;
        const t = Math.min(1, (now - start) / duration);
        setValue(Math.round(SCORE_TARGET * (1 - Math.pow(1 - t, 3))));
        if (t < 1) {
          raf = requestAnimationFrame(tick);
        } else {
          timeout = window.setTimeout(() => {
            if (cancelled) return;
            setValue(0);
            timeout = window.setTimeout(cycle, 350);
          }, 2400);
        }
      };
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !running) {
            running = true;
            cycle();
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
      cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <span ref={ref} className="relative block h-20 w-20 sm:h-24 sm:w-24" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="h-20 w-20 -rotate-90 sm:h-24 sm:w-24">
        <circle cx="32" cy="32" r="27" fill="none" className="ring-track" strokeWidth="5" />
        <circle
          cx="32"
          cy="32"
          r="27"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={RING_C}
          strokeDashoffset={RING_C * (1 - value / 100)}
          style={{ stroke: "var(--color-accent)" }}
        />
      </svg>
      <span className="font-display absolute inset-0 flex items-center justify-center text-xl font-medium text-ink tabular-nums">
        {value}&nbsp;%
      </span>
    </span>
  );
}

function CheckGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
    </svg>
  );
}

export function DraftScene() {
  const lines = [
    { w: "w-3/4", strong: true, delay: "0s" },
    { w: "w-full", strong: false, delay: "0.45s" },
    { w: "w-5/6", strong: false, delay: "0.9s" },
    { w: "w-2/3", strong: false, delay: "1.35s" },
  ];
  return (
    <div className="w-40 rounded-xl bg-ink/[0.04] p-4 ring-1 ring-ink/10" aria-hidden="true">
      {lines.map((l, i) => (
        <div
          key={i}
          className={`scene-line h-1.5 rounded-full ${l.w} ${l.strong ? "bg-ink/25" : "bg-ink/15"} ${i > 0 ? "mt-2.5" : ""}`}
          style={{ animationDelay: l.delay }}
        />
      ))}
      <span className="scene-draft-pill font-display mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-medium text-night">
        <CheckGlyph className="w-3.5" />
        Draft ready
      </span>
    </div>
  );
}
