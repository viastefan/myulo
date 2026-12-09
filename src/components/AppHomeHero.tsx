"use client";

import { LogoGlyph } from "@/components/LogoMark";
import { useLang } from "@/components/Lang";

/**
 * Startseiten-Hero im ChatGPT-Muster (Masterbrand-Umbau): ruhig und
 * großzügig — Zeichen, eine Begrüßungszeile, darunter die AI-Eingabe
 * als zentraler Einstieg und drei Vorschläge. Das große Feld ist kein
 * zweites Formular: Es fokussiert die echte Liquid-Glass-Leiste unten
 * (Event „myulo:ai-focus"), die Vorschläge füllen sie vor
 * („myulo:ai-prefill"). Erst darunter füllt sich die Ansicht mit Inhalt.
 */
export default function AppHomeHero({ name }: { name: string }) {
  const { lang } = useLang();
  const de = lang === "de";
  const first = name.trim().split(/\s+/).filter(Boolean)[0] ?? "";

  const suggestions = de
    ? [
        "Welche neuen Matches habe ich?",
        "Bewerbung für meinen Top-Match schreiben",
        "React-Projekte ab 800 € pro Tag",
      ]
    : [
        "What new matches do I have?",
        "Write an application for my top match",
        "React projects from €800 a day",
      ];

  function focusBar() {
    window.dispatchEvent(new Event("myulo:ai-focus"));
  }
  function prefill(text: string) {
    window.dispatchEvent(
      new CustomEvent("myulo:ai-prefill", { detail: text }),
    );
  }

  return (
    <section className="mx-auto max-w-2xl pt-4 text-center sm:pt-10">
      <LogoGlyph tone="brand" className="mx-auto h-11 w-auto" />
      <h1 className="font-display mt-6 text-[30px] leading-[1.15] font-medium tracking-[-0.02em] text-ink sm:text-[36px]">
        {de
          ? `Hallo${first ? `, ${first}` : ""}. Was steht an?`
          : `Hi${first ? `, ${first}` : ""}. What is on?`}
      </h1>

      {/* Zentraler Einstieg: Glas-Pille wie die echte Leiste — ein Tipp
          fokussiert die Eingabe unten. */}
      <button
        type="button"
        onClick={focusBar}
        aria-label={de ? "Claude fragen" : "Ask Claude"}
        className="liquid-glass press mt-9 flex w-full items-center gap-2 rounded-full py-2 pr-2 pl-6 text-left"
      >
        <span className="min-w-0 flex-1 truncate text-base font-light text-mist/80">
          {de
            ? "Frag Claude — z. B. „React-Projekte ab 700 € pro Tag“"
            : "Ask Claude — e.g. “React projects from €700 a day”"}
        </span>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-petrol text-white shadow-[0_6px_16px_-6px_rgba(10,92,99,0.7)]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        </span>
      </button>

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {suggestions.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => prefill(s)}
            className="press rounded-full bg-panel px-4 py-2.5 text-sm font-medium text-mist transition hover:text-ink"
          >
            {s}
          </button>
        ))}
      </div>
    </section>
  );
}
