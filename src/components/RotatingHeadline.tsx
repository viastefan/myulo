"use client";

import { useEffect, useState } from "react";

/**
 * Rotierende Hero-Headline im Liquid-Glass-Stil: Die Zeilen wechseln ruhig
 * alle paar Sekunden – weiches Ein-/Ausblenden mit Blur, leichtem Fluss
 * (Translate + Scale), wie Glas, das sich neu formt. Kein hektisches
 * Karussell. Bei prefers-reduced-motion steht nur die Anker-Zeile still.
 *
 * Feste Blockhöhe: Der Block ist IMMER exakt 2 Zeilen hoch (min-height
 * 2 × Zeilenhöhe der normalen H1-Skala) — jede Rotations-Zeile ist als
 * nowrap gesetzt und passt in eine Zeile, damit der Abstand zu den
 * Buttons darunter bei jedem Wechsel gleich bleibt.
 */
const LINES: Array<[string, string]> = [
  ["Clients & developers.", "Matched. Properly organized."],
  ["Every platform.", "One view."],
  ["Your next project", "finds you."],
  ["Building is for everyone.", "Matching is the craft."],
];

const HOLD_MS = 4600;
const FADE_MS = 900;

export default function RotatingHeadline() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    if (mq.matches) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % LINES.length),
      HOLD_MS,
    );
    return () => window.clearInterval(id);
  }, []);

  return (
    <h1
      className="font-display t-hero min-h-[2.36em] text-ink"
      aria-label="Clients & developers. Matched. Properly organized."
    >
      <span className="grid" aria-hidden="true">
        {LINES.map(([line1, line2], i) => {
          const active = reduced ? i === 0 : i === index;
          return (
            <span
              key={line1}
              className="col-start-1 row-start-1 block transition-all ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transitionDuration: `${FADE_MS}ms`,
                opacity: active ? 1 : 0,
                filter: active ? "blur(0px)" : "blur(14px)",
                transform: active
                  ? "translateY(0) scale(1)"
                  : "translateY(10px) scale(0.985)",
                pointerEvents: active ? "auto" : "none",
              }}
            >
              <span className="block whitespace-nowrap">{line1}</span>
              <span className="block whitespace-nowrap">{line2}</span>
            </span>
          );
        })}
      </span>
    </h1>
  );
}
