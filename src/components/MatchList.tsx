"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile } from "@/lib/ai";

const statusClass: Record<string, string> = {
  "Entwurf bereit": "bg-ink text-night",
  Gesendet: "bg-ink/12 text-ink",
  "Antwort erhalten": "bg-ink/20 text-ink",
  Neu: "bg-transparent text-mist ring-1 ring-ink/20",
};

function MatchCard({ match }: { match: Match }) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  async function generateDraft() {
    if (draft) {
      setOpen((o) => !o);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile: sampleProfile, jobText: match.jobText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(
          data.error ??
            "Der Entwurf konnte gerade nicht erstellt werden. Bitte versuch es noch einmal.",
        );
        return;
      }
      setDraft(data.draft as string);
      setOpen(true);
    } catch {
      setError(
        "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="rounded-2xl bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-semibold text-ink sm:text-xl">
            {match.title}
          </h2>
          <p className="mt-1 text-sm text-fog">
            {match.company} · {match.meta}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <span className="font-display block text-2xl leading-none font-bold text-ink">
            {match.score}&nbsp;%
          </span>
          <span className="mt-1.5 block text-[11px] font-medium tracking-wider text-fog uppercase">
            {match.platform}
          </span>
        </div>
      </div>
      <p className="mt-4 leading-relaxed text-mist">
        <span className="font-semibold text-ink">Warum es passt: </span>
        {match.reason}
      </p>
      {match.origin === "alert" && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-ink/25">
            Aus deinem Alert
          </span>
          {match.link && (
            <a
              href={match.link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              Original-Ausschreibung ansehen
            </a>
          )}
        </p>
      )}
      {match.needsReview && (
        <p className="mt-3 text-sm leading-relaxed text-mist">
          Hinweis: Nicht alles wurde sicher erkannt – bitte Titel und
          Details anhand der Original-Ausschreibung prüfen.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass[match.status]}`}
        >
          {match.status}
        </span>
        {match.status === "Entwurf bereit" && (
          <span className="rounded-full bg-ink text-night px-4 py-1.5 text-xs font-semibold">
            Entwurf prüfen &amp; freigeben
          </span>
        )}
        {match.status === "Neu" && (
          <button
            type="button"
            onClick={generateDraft}
            disabled={loading}
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-ink ring-1 ring-ink/25 transition hover:ring-ink/50 disabled:opacity-50"
          >
            {loading
              ? "Claude schreibt …"
              : draft
                ? open
                  ? "Entwurf ausblenden"
                  : "Entwurf anzeigen"
                : "Entwurf erzeugen"}
          </button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-xl bg-ink/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-ink/10">
          {error}
        </p>
      )}

      {draft && open && (
        <div className="mt-5 rounded-2xl bg-night p-5 ring-1 ring-ink/10 sm:p-6">
          <p className="text-xs font-semibold tracking-wider text-fog uppercase">
            Von Claude erzeugter Entwurf – vor dem Senden immer prüfen
          </p>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-mist">
            {draft}
          </p>
        </div>
      )}
    </article>
  );
}

export default function MatchList({ matches }: { matches: Match[] }) {
  return (
    <div className="mt-8 flex flex-col gap-4">
      {matches.map((m) => (
        <MatchCard key={m.id} match={m} />
      ))}
    </div>
  );
}
