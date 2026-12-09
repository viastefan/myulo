"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Gradient Reveal (Nutzer-Vorgabe 9. Dez. 2026): Wickelt einen Abschnitt
 * der Startseite in die dunkle Fläche mit salbeigrüner Verlaufskante.
 * Die Komponente setzt scroll-gekoppelt die CSS-Variable --reveal
 * (0 = Abschnitt noch hell, 1 = vollständig dunkel enthüllt) und die
 * Kanten-Deckkraft --edge-o auf der Section; Layer, Glow-Kante und der
 * synchrone Farb-Mix der Text-Tokens stehen in globals.css
 * (.scroll-flow). Die Enthüllung läuft, während die Oberkante des
 * Abschnitts von 95 % auf 30 % der Viewport-Höhe wandert — danach steht
 * der dunkle Abschnitt ruhig, seine Unterkante läuft weich ins Creme
 * des Folgeabschnitts aus.
 */
export default function ScrollFlow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.95;
      const end = vh * 0.3;
      const p = Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
      el.style.setProperty("--reveal", p.toFixed(3));
      /* Ab ~55 % Enthüllung gilt der Abschnitt als dunkel — die
         Statement-Logos wechseln dann auf ihre hellen Fassungen
         (CSS-Regeln zu .stmt-logo in globals.css). */
      const flow = p > 0.55 ? "dark" : "light";
      if (el.dataset.flow !== flow) el.dataset.flow = flow;
      el.style.setProperty(
        "--edge-o",
        p <= 0 ? "0" : p >= 1 ? "0.38" : "0.9",
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={ref} className="scroll-flow relative">
      <div aria-hidden="true" className="flow-dark-layer" />
      <div aria-hidden="true" className="flow-edge" />
      <div className="flow-content">{children}</div>
    </section>
  );
}
