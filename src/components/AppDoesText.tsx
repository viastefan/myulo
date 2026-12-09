"use client";

import { useEffect, useRef, useState } from "react";

/**
 * „What our app does“ als EIN Fließtext mit Scroll-Markierung
 * (Nutzer-Vorgabe 9. Dez. 2026, 20:31 Uhr): Die drei Schritte stehen
 * ruhig in Grau; der Schritt, der beim Scrollen durch die
 * Bildschirmmitte läuft, wird aktiv — Text eine Stufe lesbarer und
 * das Leitwort in der Hauptfarbe markiert (Styles: .app-does-step in
 * globals.css). So werden die wichtigen Sätze markiert, ohne dass der
 * Text dauerhaft stark eingefärbt ist.
 */
export type AppDoesStep = {
  /** Leitwort, z. B. „Collect.“ — wird im aktiven Zustand markiert. */
  lead: string;
  /** Der übrige Satz-Text des Schritts. */
  text: string;
};

export default function AppDoesText({ steps }: { steps: AppDoesStep[] }) {
  const [active, setActive] = useState(0);
  const refs = useRef<Array<HTMLParagraphElement | null>>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(
              (entry.target as HTMLElement).dataset.step ?? 0,
            );
            setActive(idx);
          }
        }
      },
      /* Nur das mittlere Band des Viewports aktiviert einen Schritt. */
      { rootMargin: "-36% 0px -36% 0px", threshold: 0 },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="t-sub">
      {steps.map((step, i) => (
        <p
          key={step.lead}
          data-step={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className={`app-does-step ${i > 0 ? "mt-5" : ""} ${
            active === i ? "is-active" : ""
          }`}
        >
          <strong className="step-lead font-medium">
            <span className="step-mark">{step.lead}</span>{" "}
          </strong>
          {step.text}
        </p>
      ))}
    </div>
  );
}
