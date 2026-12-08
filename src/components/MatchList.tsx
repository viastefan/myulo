"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile } from "@/lib/ai";

const statusClass: Record<string, string> = {
  "Entwurf bereit": "bg-marine text-white",
  Gesendet: "bg-white/12 text-white",
  "Antwort erhalten": "bg-white/20 text-white",
  Neu: "bg-transparent text-mist ring-1 ring-white/20",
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
    <article className="rounded-2xl bg-panel p-5 ring-1 ring-white/8 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-extrabold text-white sm:text-xl">
            {match.title}
          </h2>
          <p className="mt-1 text-sm text-fog">
            {match.company} · {match.meta}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <span className="font-display block text-3xl leading-none font-black text-white">
            {match.score}&nbsp;%
          </span>
          <span className="mt-1.5 block text-[11px] font-medium tracking-wider text-fog uppercase">
            {match.platform}
          </span>
        </div>
      </div>
      <p className="mt-4 leading-relaxed text-mist">
        <span className="font-semibold text-white">Warum es passt: </span>
        {match.reason}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusClass[match.status]}`}
        >
          {match.status}
        </span>
        {match.status === "Entwurf bereit" && (
          <span className="rounded-full bg-marine px-4 py-1.5 text-xs font-semibold text-white">
            Entwurf prüfen &amp; freigeben
          </span>
        )}
        {match.status === "Neu" && (
          <button
            type="button"
            onClick={generateDraft}
            disabled={loading}
            className="rounded-full px-4 py-1.5 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:ring-steel/60 disabled:opacity-50"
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
        <p className="mt-4 rounded-xl bg-white/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-white/10">
          {error}
        </p>
      )}

      {draft && open && (
        <div className="mt-5 rounded-2xl bg-night p-5 ring-1 ring-white/10 sm:p-6">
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
