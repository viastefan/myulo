"use client";

import type { TrustProject } from "@/lib/trust-record";
import { TrustStatusChip } from "@/components/TrustRecord";
import { LogoGlyph } from "@/components/LogoMark";

/**
 * Erfahrungs-Liste des Profils (Design-Paket nach Nutzer-Vorbild):
 * Jede Station als Zeile mit Logo-Chip der Plattform (Airbnb-Prinzip
 * des Vorbilds), Titel, Zeitraum rechts, darunter Skills und der
 * Nachweis-Status. Daten: der Trust Record (Stufe A) — „Verifiziert"
 * nur mit Nachweis, sonst sichtbar „Selbst angegeben".
 */

const sourceLogos: Record<string, { src: string; cls: string }> = {
  freelancermap: { src: "/logos/freelancermap.svg", cls: "max-h-[18px]" },
  GULP: { src: "/logos/gulp-wordmark.svg", cls: "max-h-[13px]" },
  Malt: { src: "/logos/malt.svg", cls: "max-h-[18px]" },
  "freelance.de": { src: "/logos/freelance-de-wordmark.png", cls: "max-h-[15px]" },
  Upwork: { src: "/logos/upwork.svg", cls: "max-h-[17px]" },
  Fiverr: { src: "/logos/fiverr.svg", cls: "max-h-[16px]" },
};

function SourceChip({ source }: { source: string }) {
  const logo = sourceLogos[source];
  if (source.startsWith("Myulo")) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black ring-1 ring-ink/15">
        <LogoGlyph tone="white" className="w-[54%]" />
      </span>
    );
  }
  if (logo) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white px-1.5 ring-1 ring-ink/8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.src} alt={source} className={`w-auto max-w-full object-contain ${logo.cls}`} />
      </span>
    );
  }
  return (
    <span className="font-display flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink/[0.06] text-sm font-semibold text-ink">
      {source.slice(0, 1).toUpperCase()}
    </span>
  );
}

export default function TrustExperience({
  projects,
  de,
}: {
  projects: TrustProject[];
  de: boolean;
}) {
  if (projects.length === 0) {
    return (
      <p className="text-[15px] leading-relaxed text-ink/60">
        {de
          ? "Noch keine Projekte hinterlegt. Abgeschlossene Projekte erscheinen hier — verifiziert, sobald ein Nachweis vorliegt."
          : "No projects recorded yet. Completed projects appear here — verified as soon as proof is on file."}
      </p>
    );
  }
  return (
    <ul className="flex flex-col gap-3">
      {projects.map((p) => (
        <li
          key={p.id}
          className="flex items-start gap-4 rounded-2xl bg-ink/[0.03] px-4 py-4"
        >
          <SourceChip source={p.source} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p className="font-display text-[15px] font-semibold text-ink">
                {p.title}
              </p>
              <p className="text-[13px] whitespace-nowrap text-ink/50">
                {p.period}
              </p>
            </div>
            <p className="mt-0.5 text-sm text-ink/60">
              {p.source}
              {p.skills.length > 0 ? ` · ${p.skills.join(" · ")}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2.5">
              <TrustStatusChip status={p.status} de={de} />
              {p.proof && (
                <span className="text-[13px] text-ink/50">
                  {de ? p.proof.de : p.proof.en}
                </span>
              )}
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
