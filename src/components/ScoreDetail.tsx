"use client";

import { useEffect, useState } from "react";
import type { ProfileLever, ScoreBreakdown } from "@/lib/score";
import { componentLabel, pickBi } from "@/lib/score";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { useLang } from "@/components/Lang";

/**
 * Die volle Score-Detailansicht: großer Ring als Held, alle sechs
 * Komponenten mit echten Teilwerten und Gewichten, „Warum nicht
 * höher?" mit den größten Abzügen — und, wo es dazugehört, der
 * Flow-Status (konstanter Flow) oder die persönlichen Hebel
 * (Profil-Score). Ersetzt das Bottom Sheet nicht, sondern vertieft es.
 */
export function ScoreDetail({
  title,
  subtitle,
  breakdown,
  reason,
  flowRequests,
  levers,
  onClose,
}: {
  title: string;
  subtitle?: string;
  breakdown: ScoreBreakdown;
  reason?: string;
  /** Anfragen der letzten 7 Tage — zeigt den Flow-Block, wenn gesetzt. */
  flowRequests?: number;
  levers?: ProfileLever[];
  onClose: () => void;
}) {
  const { lang } = useLang();
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      cancelAnimationFrame(t);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto bg-night transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      role="dialog"
      aria-modal="true"
      aria-label={lang === "de" ? "Score-Details" : "Score details"}
    >
      <div className="shell mx-auto w-full max-w-2xl px-5 pt-5 pb-16 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-medium tracking-wide text-fog uppercase">
            {lang === "de" ? "Score im Detail" : "Score in detail"}
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === "de" ? "Schließen" : "Close"}
            className="press flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.05] text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-4.5 w-4.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        <div className="mt-8 flex flex-col items-center text-center">
          <ScoreRing score={breakdown.total} size={132} />
          <h2 className="font-display mt-6 text-2xl font-semibold text-ink">
            {title}
          </h2>
          {subtitle && <p className="mt-1.5 text-[15px] text-mist">{subtitle}</p>}
          {reason && (
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-mist">
              {reason}
            </p>
          )}
          {breakdown.capped && (
            <p className="mt-4 rounded-full bg-error/10 px-4 py-2 text-sm font-medium text-error">
              {lang === "de"
                ? "Ein harter Ausschluss deckelt diesen Score."
                : "A hard exclusion caps this score."}
            </p>
          )}
        </div>

        <section className="mt-10 rounded-[24px] bg-panel p-5 sm:p-6">
          <h3 className="font-display text-[17px] font-semibold text-ink">
            {lang === "de" ? "So setzt er sich zusammen" : "How it is built"}
          </h3>
          <div className="mt-5">
            <ScoreBars breakdown={breakdown} shown={shown} showWeights />
          </div>
        </section>

        {breakdown.limiters.length > 0 && (
          <section className="mt-3 rounded-[24px] bg-panel p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold text-ink">
              {lang === "de" ? "Warum nicht höher?" : "Why not higher?"}
            </h3>
            <ul className="mt-4 flex flex-col gap-4">
              {breakdown.limiters.map((l) => (
                <li key={l.key} className="flex items-start gap-3.5">
                  <span className="font-display mt-0.5 shrink-0 rounded-full bg-ink/[0.06] px-2.5 py-1 text-[13px] font-semibold text-ink tabular-nums">
                    −{l.lost}
                  </span>
                  <span>
                    <span className="block text-[15px] font-medium text-ink">
                      {pickBi(lang, componentLabel(l.key))}
                    </span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-mist">
                      {pickBi(lang, l.note)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {flowRequests !== undefined && (
          <section className="mt-3 rounded-[24px] bg-[#0a5c63]/[0.07] p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold text-ink">
              {lang === "de" ? "Konstanter Flow" : "Constant flow"}
            </h3>
            <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
              {lang === "de"
                ? `Anfragen werden unter gleich passenden Profilen fair verteilt — wer zuletzt weniger bekam, steht vorne. Diese Woche: ${flowRequests} Anfragen. Der Score bleibt davon unberührt; verteilt wird nur unter Passenden über der Schwelle.`
                : `Requests are shared fairly among equally fitting profiles — whoever received fewer lately goes first. This week: ${flowRequests} requests. The score itself is untouched; distribution happens only among fitting profiles above the threshold.`}
            </p>
          </section>
        )}

        {levers && levers.length > 0 && (
          <section className="mt-3 rounded-[24px] bg-panel p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold text-ink">
              {lang === "de" ? "Deine nächsten Hebel" : "Your next levers"}
            </h3>
            <ul className="mt-4 flex flex-col gap-3.5">
              {levers.map((lever) => (
                <li key={lever.label.en} className="flex items-center gap-3.5">
                  <span className="font-display shrink-0 rounded-full bg-[#0a5c63]/10 px-2.5 py-1 text-[13px] font-semibold text-[#0a5c63] tabular-nums">
                    +{lever.gain}
                  </span>
                  <span className="text-[15px] text-ink">
                    {pickBi(lang, lever.label)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="mt-8 text-center text-[13px] leading-relaxed text-fog">
          {lang === "de"
            ? "Der Score ist eine Entscheidungshilfe, nie ein Versprechen. Er lässt sich nicht kaufen — er entsteht aus Passung und belegter Arbeit."
            : "The score is a decision aid, never a promise. It cannot be bought — it comes from fit and proven work."}
        </p>
      </div>
    </div>
  );
}
