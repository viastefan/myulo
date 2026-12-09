"use client";

import { useEffect, useState } from "react";
import type { Match } from "@/lib/data";
import { LogoGlyph } from "@/components/LogoMark";
import { ScoreRing } from "@/components/ScoreRing";
import { componentLabel, pickBi, topPart } from "@/lib/score";
import { useLang } from "@/components/Lang";

/**
 * Job-Detailansicht (Design-Paket nach Nutzer-Vorbild): Kopf mit
 * großem Logo-Chip, Titel, Fakten-Zeile (Budget · Dauer · Ort),
 * Qualifikationen mit Petrol-Haken-Chips (gleiche Chip-Sprache wie
 * die Preise-Seite), kurzer Überblick und ein großer Apply-Pill.
 * Der Score-Ring bleibt das Score-Element — mit Sprung in die volle
 * Score-Detailansicht. Das Overlay liegt bei z-30, damit die
 * Liquid-Glass-AI-Leiste (z-40) und die Tab-Bar auch hier sichtbar
 * unten stehen bleiben.
 */

const platformLogos: Record<string, string> = {
  freelancermap: "/logos/freelancermap.svg",
  GULP: "/logos/gulp-wordmark.svg",
  Malt: "/logos/malt.svg",
  "freelance.de": "/logos/freelance-de-wordmark.png",
  Upwork: "/logos/upwork.svg",
  Fiverr: "/logos/fiverr.svg",
};

function BigLogoChip({ match }: { match: Match }) {
  if (match.origin === "direct") {
    return (
      <span className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-[#0a5c63]">
        <LogoGlyph tone="white" className="w-[52%]" />
      </span>
    );
  }
  const logo = platformLogos[match.platform];
  return (
    <span className="flex h-20 w-20 items-center justify-center rounded-[24px] bg-white px-3 ring-1 ring-ink/8">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={match.platform} className="max-h-9 w-auto max-w-full object-contain" />
      ) : (
        <span className="font-display text-lg font-semibold text-ink">
          {match.platform.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

function CheckChip() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0a5c63]">
      <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
        <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
      </svg>
    </span>
  );
}

export function JobDetail({
  match,
  applied,
  applying,
  onApply,
  draft,
  draftOpen,
  draftLoading,
  onGenerateDraft,
  applyError,
  draftError,
  onShowScoreDetail,
  onClose,
}: {
  match: Match;
  applied: boolean;
  applying: boolean;
  onApply: () => void;
  draft: string;
  draftOpen: boolean;
  draftLoading: boolean;
  onGenerateDraft: () => void;
  applyError: string;
  draftError: string;
  onShowScoreDetail: () => void;
  onClose: () => void;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const [shown, setShown] = useState(false);
  const isDirect = match.origin === "direct";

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

  const facts = match.facts;
  const factItems: Array<{ label: string; value: string }> = [];
  if (facts?.budget) factItems.push({ label: de ? "Budget" : "Budget", value: facts.budget });
  if (facts?.duration) factItems.push({ label: de ? "Dauer" : "Duration", value: facts.duration });
  if (facts?.place) factItems.push({ label: de ? "Ort" : "Location", value: facts.place });

  return (
    <div
      className={`fixed inset-0 z-30 overflow-y-auto bg-night transition-opacity duration-300 ${shown ? "opacity-100" : "opacity-0"}`}
      role="dialog"
      aria-modal="true"
      aria-label={de ? "Job-Details" : "Job details"}
    >
      <div className="mx-auto w-full max-w-2xl px-5 pt-5 pb-48 sm:px-6 md:pb-32">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label={de ? "Zurück" : "Back"}
            className="press flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.05] text-ink"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4.5 w-4.5" aria-hidden="true">
              <path d="m14.5 5.5-6 6.5 6 6.5" />
            </svg>
          </button>
          <p className="text-sm font-medium tracking-wide text-fog uppercase">
            {de ? "Job-Details" : "Job details"}
          </p>
          <span className="h-10 w-10" aria-hidden="true" />
        </div>

        <div className="mt-8 flex flex-col items-center text-center">
          <BigLogoChip match={match} />
          <h2 className="font-display mt-5 text-[26px] leading-tight font-semibold text-ink">
            {match.title}
          </h2>
          <p className="mt-1.5 text-[15px] text-mist">
            {match.company} · {isDirect ? "Myulo Direct" : match.platform}
            {match.quick ? (de ? " · Quick Job" : " · Quick job") : ""}
          </p>
        </div>

        {/* Score: Ring + stärkste Seite + Sprung ins Score-Detail */}
        <section className="mt-8 flex items-center gap-5 rounded-[24px] bg-panel p-5 sm:p-6">
          <ScoreRing score={match.score} size={76} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-semibold text-ink">
              {de ? "Dein Score für diesen Job" : "Your score for this job"}
            </p>
            {match.breakdown && (
              <p className="mt-1 text-sm text-mist">
                {de ? "Stärkste Seite" : "Strongest"}:{" "}
                {pickBi(lang, componentLabel(topPart(match.breakdown).key))} ·{" "}
                {topPart(match.breakdown).value}
              </p>
            )}
            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-mist">
              {match.reason}
            </p>
            {match.breakdown && (
              <button
                type="button"
                onClick={onShowScoreDetail}
                className="press mt-2.5 text-sm font-semibold text-[#0a5c63]"
              >
                {de ? "Score im Detail ansehen →" : "See the score in detail →"}
              </button>
            )}
          </div>
        </section>

        {/* Fakten-Zeile: Budget · Dauer · Ort */}
        {factItems.length > 0 && (
          <section className="mt-3 grid grid-cols-3 gap-2 rounded-[24px] bg-panel p-5">
            {factItems.map((f) => (
              <div key={f.label} className="text-center">
                <p className="text-xs font-medium tracking-wide text-fog uppercase">
                  {f.label}
                </p>
                <p className="font-display mt-1.5 text-[15px] leading-snug font-semibold text-ink">
                  {f.value}
                </p>
              </div>
            ))}
          </section>
        )}

        {/* Qualifikationen mit Haken-Chips wie auf der Preise-Seite */}
        {match.skills && match.skills.length > 0 && (
          <section className="mt-3 rounded-[24px] bg-panel p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-semibold text-ink">
              {de ? "Qualifikationen" : "Qualifications"}
            </h3>
            <ul className="mt-4 flex flex-col gap-3">
              {match.skills.map((s) => (
                <li key={s} className="flex items-center gap-3">
                  <CheckChip />
                  <span className="text-[15px] text-ink">{s}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Überblick */}
        <section className="mt-3 rounded-[24px] bg-panel p-5 sm:p-6">
          <h3 className="font-display text-[17px] font-semibold text-ink">
            {de ? "Überblick" : "Job overview"}
          </h3>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            {match.jobText}
          </p>
          <p className="mt-3 text-sm text-fog">{match.meta}</p>
        </section>

        {draftError && (
          <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
            {draftError}
          </p>
        )}
        {applyError && (
          <p className="mt-4 text-sm text-error" role="alert">
            {applyError}
          </p>
        )}
        {draft && draftOpen && (
          <div className="mt-4 rounded-[24px] bg-panel p-5 sm:p-6">
            <p className="text-xs font-medium tracking-wider text-fog uppercase">
              {de
                ? "Entwurf von Claude — vor dem Senden immer prüfen"
                : "Draft generated by Claude — always review before sending"}
            </p>
            <p className="mt-3 whitespace-pre-wrap leading-relaxed text-mist">{draft}</p>
          </div>
        )}

        {/* Apply-Leiste: großer Pill wie im Vorbild. Sie steht sticky
            über der AI-Leiste, die darunter sichtbar bleibt. */}
        <div className="sticky bottom-[132px] z-10 mt-8 flex items-center gap-2.5 md:bottom-8">
          {isDirect ? (
            <button
              type="button"
              onClick={onApply}
              disabled={applying || applied}
              className={`press inline-flex min-h-[54px] flex-1 items-center justify-center rounded-full px-6 text-[15px] font-semibold shadow-lg transition disabled:opacity-100 ${
                applied
                  ? "bg-[#0a5c63] text-white"
                  : "bg-ink text-night hover:bg-ink/85 disabled:opacity-50"
              }`}
            >
              {applied
                ? de
                  ? "Beworben ✓ — der Client hat dein Profil"
                  : "Applied ✓ — the client has your profile"
                : applying
                  ? de
                    ? "Einen Moment …"
                    : "One moment …"
                  : de
                    ? "Mit einem Klick bewerben"
                    : "Apply with one click"}
            </button>
          ) : (
            <button
              type="button"
              onClick={onGenerateDraft}
              disabled={draftLoading}
              className="press inline-flex min-h-[54px] flex-1 items-center justify-center rounded-full bg-ink px-6 text-[15px] font-semibold text-night shadow-lg transition hover:bg-ink/85 disabled:opacity-50"
            >
              {draftLoading
                ? de
                  ? "Claude schreibt …"
                  : "Claude is writing …"
                : draft
                  ? draftOpen
                    ? de
                      ? "Entwurf ausblenden"
                      : "Hide draft"
                    : de
                      ? "Entwurf ansehen"
                      : "Show draft"
                  : de
                    ? "Bewerbung entwerfen"
                    : "Draft my application"}
            </button>
          )}
          {match.link && (
            <a
              href={match.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={de ? "Original-Ausschreibung öffnen" : "Open the original post"}
              className="press flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full bg-panel text-ink shadow-lg ring-1 ring-ink/10 transition hover:ring-ink/25"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden="true">
                <path d="M7 17 17 7" />
                <path d="M9 7h8v8" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
