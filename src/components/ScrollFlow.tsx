"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Gradient Reveal (Nutzer-Vorgabe 9. Dez. 2026): Wickelt einen Abschnitt
 * der Startseite in die dunkle Fläche mit salbeigrüner Verlaufskante.
 * Die Komponente setzt scroll-gekoppelt die CSS-Variable --reveal
 * (0 = Abschnitt noch hell, 1 = vollständig dunkel enthüllt) und die
 * Kanten-Deckkraft --edge-o auf der Section; Layer, Glow-Kante,
 * Licht-Schlieren und der synchrone Farb-Mix der Text-Tokens stehen
 * in globals.css (.scroll-flow). Die Enthüllung läuft, während die
 * Oberkante des Abschnitts von 95 % auf 30 % der Viewport-Höhe
 * wandert — danach steht der dunkle Abschnitt ruhig: Die Glow-Kante
 * ist dann ausgeblendet, die Oberkante franst in unregelmäßigen
 * Schlieren aus, und die Unterkante löst sich über die
 * Schlieren-Maske der .flow-dark-wrap in unterschiedlich langen
 * Linien nach unten auf — dieselbe organische Sprache wie oben
 * (Nutzer-Korrekturen 9. Dez. 2026, 21:40 Uhr und 22:01 Uhr —
 * keine lineare Rampe, kein parkendes Glow-Band, keine geraden
 * Fades, oben und unten ein System).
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
      /* Glow-Kante: nur WÄHREND der Enthüllung sichtbar. Sie fährt mit
         der Front mit und blendet zum Ende hin wieder aus (Sinus-Rampe)
         — bei vollständig enthülltem Abschnitt (p = 1) ist sie weg,
         sonst parkte sie als flaches Band exakt auf der Unterkante des
         Abschnitts und las sich als Linie (Nutzer-Korrektur 21:40 Uhr). */
      el.style.setProperty(
        "--edge-o",
        p <= 0 || p >= 1
          ? "0"
          : (0.9 * Math.sin(Math.PI * Math.pow(p, 0.85))).toFixed(3),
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
      <div aria-hidden="true" className="flow-dark-wrap">
        <div className="flow-dark-layer" />
      </div>
      <div aria-hidden="true" className="flow-streaks" />
      <div aria-hidden="true" className="flow-edge" />
      <div className="flow-content">{children}</div>
    </section>
  );
}
