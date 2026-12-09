"use client";

import type { TrustProject } from "@/lib/trust-record";

/**
 * Ruhige Darstellung des Trust Records — dieselbe Komponente im
 * Freelancer-Profil und in der Client-Sicht bei Bewerbungen.
 * Status-Chips: Petrol = verifiziert (mit Nachweis), neutral =
 * selbst angegeben. Kein Status wird geschönt.
 */
export function TrustStatusChip({
  status,
  de,
}: {
  status: TrustProject["status"];
  de: boolean;
}) {
  if (status === "verified") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0a5c63] px-2.5 py-1 text-xs font-semibold text-white">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-3 w-3"
          aria-hidden="true"
        >
          <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
        </svg>
        {de ? "Verifiziert" : "Verified"}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-ink/[0.07] px-2.5 py-1 text-xs font-semibold text-ink/60">
      {de ? "Selbst angegeben" : "Self-reported"}
    </span>
  );
}

export default function TrustRecordList({
  projects,
  de,
  compact = false,
}: {
  projects: TrustProject[];
  de: boolean;
  compact?: boolean;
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
    <ul className={compact ? "space-y-2.5" : "space-y-3"}>
      {projects.map((p) => (
        <li
          key={p.id}
          className="rounded-2xl bg-ink/[0.03] px-4 py-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-display text-[15px] font-semibold text-ink">
              {p.title}
            </p>
            <TrustStatusChip status={p.status} de={de} />
          </div>
          <p className="mt-1 text-sm text-ink/60">
            {p.source} · {p.period}
            {p.proof ? ` · ${de ? p.proof.de : p.proof.en}` : ""}
          </p>
          {!compact && p.skills.length > 0 && (
            <p className="mt-1.5 text-sm text-ink/50">{p.skills.join(" · ")}</p>
          )}
        </li>
      ))}
    </ul>
  );
}
