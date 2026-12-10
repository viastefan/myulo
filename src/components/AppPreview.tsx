"use client";

import { useState } from "react";
import Link from "next/link";

/**
 * Interaktive App-Vorschau (Nutzer-Auftrag 10. Dez. 2026): Das MacBook
 * der AppShowcase zeigt die ECHTE App — zwei echte Screenshots
 * (Matches-Ansicht und Job-Detail, beide 1440×900) wechseln per
 * Hover (Desktop) oder Antippen der Auswahl-Pills (Touch) mit ruhigem
 * Crossfade. Der Screen selbst ist ein Link in die App (/app).
 * Kein Autoplay, keine Fake-UI — nur die vorhandenen Screenshots.
 * Website-Update 10. Dez. 2026: Bühne kompakter (max-w 880→760) —
 * das Gerät ist jetzt eine ruhige Station im Seitenfluss statt
 * zweiter Hero; Hover/Pills/Klick-Verhalten unverändert.
 */

const VIEWS = [
  { src: "/app-screen-matches.png", key: "matches" },
  { src: "/app-screen-jobdetail.png", key: "jobdetail" },
] as const;

export default function AppPreview({ de }: { de: boolean }) {
  const [active, setActive] = useState(0);

  const labels = de
    ? { matches: "Matches", job: "Job-Detail", open: "App öffnen", hint: "Vorschau — Klick öffnet die App" }
    : { matches: "Matches", job: "Job detail", open: "Open the app", hint: "Preview — click opens the app" };
  const viewLabels = [labels.matches, labels.job];

  return (
    <div className="relative mx-auto w-full max-w-[760px]">
      {/* Deckel: Aluminium-Rahmen mit schwarzer Blende (wie bisher) */}
      <div className="relative rounded-[20px] bg-gradient-to-b from-[#3a3a3e] via-[#232326] to-[#131315] p-[11px] shadow-[0_50px_100px_-32px_rgba(0,0,0,0.55)] ring-1 ring-black/50 sm:p-[13px]">
        {/* Kamera-Punkt in der Blende */}
        <span className="absolute top-[5px] left-1/2 z-10 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#2e4a5e]/80 ring-1 ring-white/10" />
        {/* Screen: die echte App, interaktiv — Hover wechselt die Ansicht, Klick öffnet /app */}
        <Link
          href="/app"
          aria-label={de ? "Myulo-App öffnen" : "Open the Myulo app"}
          title={labels.hint}
          className="group relative block cursor-pointer overflow-hidden rounded-[9px] bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand"
          onMouseEnter={() => setActive(1)}
          onMouseLeave={() => setActive(0)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={VIEWS[0].src}
            alt={de ? "Myulo-App: Matches-Ansicht mit bewerteten Projekten" : "Myulo app: matches view with scored projects"}
            width={1440}
            height={900}
            loading="lazy"
            className="block h-auto w-full"
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={VIEWS[1].src}
            alt={de ? "Myulo-App: Job-Detail mit Match-Begründung" : "Myulo app: job detail with match reasoning"}
            width={1440}
            height={900}
            loading="lazy"
            aria-hidden={active !== 1}
            className={`absolute inset-0 block h-full w-full transition-opacity duration-500 motion-reduce:transition-none ${
              active === 1 ? "opacity-100" : "opacity-0"
            }`}
          />
          {/* Ruhiger Glanz von oben links — Glas, keine Deko */}
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/[0.13] via-white/[0.02] to-transparent" />
          {/* Dezenter Öffnungs-Hinweis, erscheint bei Hover/Fokus */}
          <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-black/75 px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
            {labels.open} →
          </span>
        </Link>
      </div>
      {/* Basis: flacher Aluminium-Körper mit Griff-Mulde (wie bisher) */}
      <div className="relative mx-[-3.5%] h-[13px] rounded-b-[18px] rounded-t-[3px] bg-gradient-to-b from-[#e3e3e7] via-[#c2c2c7] to-[#838387] shadow-[0_18px_28px_-12px_rgba(0,0,0,0.45)] sm:h-[15px]">
        <span className="absolute top-0 left-1/2 h-[5px] w-[120px] -translate-x-1/2 rounded-b-[10px] bg-gradient-to-b from-[#9a9aa0] to-[#c9c9ce]" />
      </div>

      {/* Ansichts-Auswahl: Hover (Desktop) und Tippen (Touch) wechseln den Screenshot */}
      <div className="mt-6 flex items-center justify-center gap-2" role="group" aria-label={de ? "App-Ansicht wählen" : "Choose app view"}>
        {viewLabels.map((label, i) => (
          <button
            key={VIEWS[i].key}
            type="button"
            aria-pressed={active === i}
            onMouseEnter={() => setActive(i)}
            onFocus={() => setActive(i)}
            onClick={() => setActive(i)}
            className={`inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium transition ${
              active === i
                ? "bg-ink text-night"
                : "bg-ink/[0.06] text-ink hover:bg-ink/[0.12]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
