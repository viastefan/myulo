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
 * ist dann ausgeblendet, die Oberkante franst in kurvigen Linien
 * aus, und die Unterkante löst sich über die Kurven-Maske der
 * .flow-dark-wrap in unterschiedlich langen Wellenlinien nach
 * unten auf — dieselbe organische Sprache wie oben
 * (Nutzer-Korrekturen 9. Dez. 2026, 21:40 Uhr, 22:01 Uhr und
 * 22:35 Uhr — keine lineare Rampe, kein parkendes Glow-Band,
 * keine geraden Fades, oben und unten ein System).
 * Scroll-Gefühl (Runde 4): --reveal wird nicht mehr starr an die
 * Scroll-Position gekoppelt, sondern per rAF-Lerp gedämpft auf den
 * Zielwert gezogen — die Front folgt dem Scroll weich und trägt
 * ein wenig nach, statt an jeder Scroll-Position zu kleben. Die
 * Schlieren-Lage nutzt denselben Wert für ihre Gegen-Parallax
 * (transform in globals.css). Bei prefers-reduced-motion wird
 * wie bisher direkt der Zielwert gesetzt.
 */
export default function ScrollFlow({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let raf = 0;
    let target = 0;
    let current = -1;
    const compute = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.95;
      const end = vh * 0.3;
      return Math.min(1, Math.max(0, (start - rect.top) / (start - end)));
    };
    const render = (p: number) => {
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
    /* Dämpfung: Jeder Frame zieht den Ist-Wert um 14 % der
       Restdistanz ans Ziel — schnell genug, um dem Scroll nicht
       hinterherzuhängen, weich genug, um Ruckler der rohen
       Scroll-Position zu glätten. Unter 0,0015 Restdistanz wird
       auf das Ziel gesnappt und die Schleife angehalten. */
    const tick = () => {
      raf = 0;
      const diff = target - current;
      if (current < 0 || Math.abs(diff) < 0.0015) {
        current = target;
        render(current);
        return;
      }
      current += diff * 0.14;
      render(current);
      raf = requestAnimationFrame(tick);
    };
    const kick = () => {
      target = compute();
      if (reduce) {
        current = target;
        render(current);
        return;
      }
      if (!raf) raf = requestAnimationFrame(tick);
    };
    kick();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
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
