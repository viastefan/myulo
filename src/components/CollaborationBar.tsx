import Link from "next/link";
import type { Collaboration } from "@/lib/collaborations";

/**
 * Zusammenarbeits-Leiste (9. Dez. 2026, Vorbild Festag-App): Oben im
 * Dashboard steht immer, wer gerade mit wem zusammenarbeitet —
 * Kunde + Projekt + Status als ruhige Chips mit Initialen-Avatar.
 * Daten kommen ausschließlich aus echten Marktplatz-Vorgängen
 * (lib/collaborations.ts); ohne echte Vorgänge zeigt die Leiste
 * einen ehrlichen Leerzustand mit dem Weg zur ersten Zusammenarbeit.
 * Monochrom-System der App: Schwarz/Weiß/Grau, keine Farbe.
 */

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "·";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function statusLabel(kind: Collaboration["kind"], de: boolean): string {
  switch (kind) {
    case "application-out":
      return de ? "Bewerbung läuft" : "Application sent";
    case "application-in":
      return de ? "Bewerbung erhalten" : "Application received";
    case "request-in":
      return de ? "Anfrage erhalten" : "Request received";
    case "request-out":
      return de ? "Anfrage gesendet" : "Request sent";
  }
}

export default function CollaborationBar({
  items,
  de,
  role,
}: {
  items: Collaboration[];
  de: boolean;
  role: "freelancer" | "client";
}) {
  const listHref = role === "client" ? "/app/postings" : "/app/bewerbungen";
  return (
    <section
      aria-label={de ? "Deine Zusammenarbeiten" : "Your collaborations"}
      className="mb-8"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[13px] font-semibold tracking-[0.08em] text-fog uppercase">
          {de ? "Zusammenarbeit" : "Working with"}
        </h2>
        {items.length > 0 && (
          <Link
            href={listHref}
            className="text-[13px] font-medium text-mist transition hover:text-ink"
          >
            {de ? "Alle ansehen" : "View all"}
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="card mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4">
          <p className="text-[15px] text-mist">
            {role === "client"
              ? de
                ? "Noch keine Zusammenarbeit — poste deinen ersten Job, Bewerbungen erscheinen hier."
                : "No collaboration yet — post your first job and applications will appear here."
              : de
                ? "Noch keine Zusammenarbeit — deine erste Bewerbung startet hier."
                : "No collaboration yet — your first application starts here."}
          </p>
          <Link
            href={role === "client" ? "/app/posten" : "/app/matches"}
            className="press inline-flex min-h-[36px] items-center rounded-full bg-ink px-4 py-1.5 text-sm font-medium text-night transition hover:opacity-85"
          >
            {role === "client"
              ? de
                ? "Job posten"
                : "Post a job"
              : de
                ? "Projekte ansehen"
                : "Browse projects"}
          </Link>
        </div>
      ) : (
        <div className="scrollbar-none -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
          {items.slice(0, 6).map((item) => (
            <Link
              key={item.id}
              href={listHref}
              className="press flex shrink-0 items-center gap-3 rounded-full bg-panel py-2 pr-5 pl-2 ring-1 ring-ink/10 transition hover:ring-ink/25"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-[12px] font-semibold text-night"
              >
                {initials(item.partnerName)}
              </span>
              <span className="min-w-0">
                <span className="block max-w-[220px] truncate text-[14px] font-medium text-ink">
                  {item.partnerName}
                  <span className="text-fog"> · {item.projectTitle}</span>
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[12px] text-mist">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-ink/50"
                  />
                  {statusLabel(item.kind, de)}
                </span>
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
