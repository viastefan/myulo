"use client";

import { useEffect, useState } from "react";
import { LogoGlyph } from "@/components/LogoMark";
import { useLang } from "@/components/Lang";

/**
 * Welcome Screen (Referenz @uiadrian, „6 UI screens", Slide 02):
 * Beim App-Start nur die Marke — blaues Herz-M und „Myulo", zentriert
 * auf der Grundfläche, sonst nichts. Er bleibt 1–3 Sekunden bzw. bis
 * die App bereit ist und blendet dann sanft aus. Einmal pro Browser-
 * Sitzung (sessionStorage) — wer in der Sitzung schon da war, sieht
 * ihn nicht noch einmal. Bei reduzierter Motion kürzer und ruhig.
 * Eingehängt in /app (Layout) und /login — der erste Kontaktpunkt
 * der Sitzung zeigt ihn, alle weiteren nicht.
 */
const STORAGE_KEY = "myulo-welcome-seen";

export default function AppWelcome() {
  const { lang } = useLang();
  const de = lang === "de";
  const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      setPhase("gone");
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const showMs = reduced ? 700 : 1600;
    const fadeTimer = setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Merken ist optional — der Screen darf nie blockieren.
      }
      setPhase("fade");
    }, showMs);
    const goneTimer = setTimeout(() => setPhase("gone"), showMs + 550);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(goneTimer);
    };
  }, []);

  if (phase === "gone") return null;

  return (
    <div
      role="status"
      aria-label={de ? "Myulo lädt" : "Myulo is loading"}
      className={`fixed inset-0 z-[100] flex items-center justify-center bg-night transition-opacity duration-500 ${
        phase === "fade" ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="animate-fade-in flex flex-col items-center">
        <LogoGlyph tone="brand" className="h-16 w-auto" />
        <p className="font-display mt-5 text-[30px] leading-none font-bold tracking-[-0.02em] text-ink">
          Myulo
        </p>
        <span className="mt-7 flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="thinking-dot h-[7px] w-[7px] rounded-full bg-fog"
              style={{ animationDelay: `${i * 0.18}s` }}
            />
          ))}
        </span>
      </div>
      <span className="sr-only">
        {de ? "Einen Moment — Myulo lädt." : "One moment — Myulo is loading."}
      </span>
    </div>
  );
}
