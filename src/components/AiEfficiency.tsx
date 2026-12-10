"use client";

import { useEffect, useState } from "react";
import type { AiEfficiencyBreakdown } from "@/lib/ai-efficiency";
import {
  aiEfficiencyComponentLabel,
  aiEfficiencyLevel,
} from "@/lib/ai-efficiency";
import { pickBi } from "@/lib/score";
import { useLang } from "@/components/Lang";

/**
 * Die Anzeige-Elemente des AI Efficiency Score (lib/ai-efficiency.ts,
 * Kap. 19 im Masterplan). Bewusst KEIN zweiter Ring: Der Ring gehört
 * dem Match-Score. Die Effizienz ist eine Pill mit Blitz-Glyphe —
 * auf einen Blick unterscheidbar, in Listen kompakt, im Detail mit
 * allen fünf Komponenten. Die Glyphe trägt das Marken-Blau als
 * einziges Farb-Element (Blau = Glyphe/Link/Fokus, nie Fläche);
 * in der App (.app-scope, monochrom) läuft sie über ink mit.
 */

export function BoltGlyph({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M13.2 2.3 5.1 13.1c-.28.37.02.9.48.9H11l-1.9 6.9c-.13.5.5.87.9.5l8.4-11.1c.27-.37-.03-.9-.49-.9h-5.3l1.7-6.6c.13-.5-.5-.87-.9-.5h-.2Z" />
    </svg>
  );
}

/** Kompakte Pill: Blitz + Wert (+ Label). In Listen und Karten. */
export function AiEfficiencyBadge({
  total,
  onTap,
  compact = false,
}: {
  total: number;
  onTap?: () => void;
  /** Nur Blitz + Wert — für enge Karten-Spalten. */
  compact?: boolean;
}) {
  const { lang } = useLang();
  const label = lang === "de" ? "KI-Effizienz" : "AI efficiency";
  const inner = (
    <>
      <span className="text-brand-bright">
        <BoltGlyph className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} />
      </span>
      <span className="font-display font-semibold text-ink tabular-nums">
        {total}
      </span>
      {!compact && (
        <span className="text-[11px] font-medium tracking-wide text-fog uppercase">
          {label}
        </span>
      )}
    </>
  );
  const cls = `inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-ink/[0.04] ${
    compact ? "px-2.5 py-1 text-[13px]" : "px-3 py-1.5 text-sm"
  }`;
  if (!onTap) {
    return (
      <span className={cls} role="img" aria-label={`${label}: ${total} / 100`}>
        {inner}
      </span>
    );
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onTap();
      }}
      aria-label={`${label}: ${total} / 100 — ${
        lang === "de" ? "Wie entsteht der Wert?" : "How is this value built?"
      }`}
      className={`press ${cls} transition hover:bg-ink/[0.08]`}
    >
      {inner}
    </button>
  );
}

/** Alle fünf Komponenten als Balken (Wert + Gewicht) — dasselbe
 *  ruhige Muster wie ScoreBars, Balken in ink statt Burgund, damit
 *  die beiden Scores auch in der Detailansicht getrennt bleiben. */
export function AiEfficiencyBars({
  breakdown,
  shown,
  showWeights = false,
}: {
  breakdown: AiEfficiencyBreakdown;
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
              {pickBi(lang, aiEfficiencyComponentLabel(part.key))}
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
              className="h-full rounded-full bg-ink/75 transition-[width] duration-700 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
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

/** Ehrliche Basis-Zeile: v1 ist eine berechnete Schätzung — das steht
 *  an jeder Detailansicht, nie nur im Kleingedruckten der Doku. */
export function AiEfficiencyBasisNote({
  basis,
  className = "",
}: {
  basis: AiEfficiencyBreakdown["basis"];
  className?: string;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  return (
    <p className={`text-[13px] leading-relaxed text-fog ${className}`}>
      {basis === "self"
        ? de
          ? "Berechnete Schätzung (v1): aus der Selbstauskunft des Freelancers und seinen Profildaten. Die echte Messung — Tokens pro akzeptiertem Ergebnis aus echten Sessions — folgt über Works with Claude."
          : "Computed estimate (v1): from the freelancer's self-report and profile data. True measurement — tokens per accepted result from real sessions — follows via Works with Claude."
        : de
          ? "Noch keine Selbstauskunft zur KI-Arbeitsweise — der Wert zeigt neutrale Startwerte, weder Malus noch Bonus. Die echte Messung folgt über Works with Claude."
          : "No self-report on AI working style yet — this value shows neutral starting values, neither penalty nor bonus. True measurement follows via Works with Claude."}
    </p>
  );
}

/** Bottom Sheet: volle Aufschlüsselung des Effizienz-Werts —
 *  Komponenten, größte Abzüge, ehrliche Basis. */
export function AiEfficiencySheet({
  title,
  subtitle,
  breakdown,
  onClose,
}: {
  title: string;
  subtitle?: string;
  breakdown: AiEfficiencyBreakdown;
  onClose: () => void;
}) {
  const { lang } = useLang();
  const de = lang === "de";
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

  const level = aiEfficiencyLevel(breakdown.total);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-label={de ? "AI Efficiency Score im Detail" : "AI Efficiency Score in detail"}
    >
      <button
        type="button"
        aria-label={de ? "Schließen" : "Close"}
        onClick={onClose}
        className={`absolute inset-0 h-full w-full bg-ink/35 transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-panel px-6 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] shadow-[0_-18px_50px_-20px_rgba(0,0,0,0.35)] transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] ${shown ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto h-[5px] w-10 rounded-full bg-ink/15" aria-hidden="true" />
        <div className="mt-5 flex items-center gap-4">
          <span className="flex h-[54px] w-[54px] shrink-0 flex-col items-center justify-center rounded-full border border-ink/12 bg-ink/[0.04]">
            <span className="text-brand-bright">
              <BoltGlyph className="h-3 w-3" />
            </span>
            <span className="font-display text-lg leading-none font-semibold text-ink tabular-nums">
              {breakdown.total}
            </span>
          </span>
          <div className="min-w-0">
            <p className="font-display truncate text-[17px] font-semibold text-ink">
              {title}
            </p>
            <p className="truncate text-sm text-mist">
              {subtitle ??
                `${de ? "AI Efficiency Score" : "AI Efficiency Score"} · ${pickBi(lang, level.label)}`}
            </p>
          </div>
        </div>
        <p className="mt-5 text-[15px] leading-relaxed text-mist">
          {de
            ? "Wie effizient arbeitet dieser Freelancer mit KI? Ergebnis pro Token, erster Prompt sitzt, wenige Schleifen — das, was ein Projekt am Ende kostet, steht und fällt damit."
            : "How efficiently does this freelancer work with AI? Result per token, first prompt lands, few loops — what a project costs in the end stands and falls with it."}
        </p>
        <div className="mt-6">
          <AiEfficiencyBars breakdown={breakdown} shown={shown} showWeights />
        </div>
        {breakdown.limiters.length > 0 && (
          <div className="mt-6">
            <p className="font-display text-[15px] font-semibold text-ink">
              {de ? "Warum nicht höher?" : "Why not higher?"}
            </p>
            <ul className="mt-3 flex flex-col gap-3">
              {breakdown.limiters.map((l) => (
                <li key={l.key} className="flex items-start gap-3">
                  <span className="font-display mt-0.5 shrink-0 rounded-full bg-ink/[0.06] px-2.5 py-1 text-[13px] font-semibold text-ink tabular-nums">
                    −{l.lost}
                  </span>
                  <span className="text-sm leading-relaxed text-mist">
                    {pickBi(lang, l.note)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <AiEfficiencyBasisNote basis={breakdown.basis} className="mt-6" />
        <button
          type="button"
          onClick={onClose}
          className="press mt-6 inline-flex h-[50px] w-full items-center justify-center rounded-full bg-ink text-[15px] font-medium text-night transition hover:bg-ink/85"
        >
          {de ? "Verstanden" : "Got it"}
        </button>
      </div>
    </div>
  );
}
