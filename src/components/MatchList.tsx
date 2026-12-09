"use client";

import { useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile } from "@/lib/ai";

const statusClass: Record<string, string> = {
  "Draft ready": "bg-ink text-night",
  Sent: "bg-ink/12 text-ink",
  "Reply received": "bg-accent/15 text-accent",
  New: "bg-ink/8 text-mist",
};

function MatchCard({ match }: { match: Match }) {
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const isDirect = match.origin === "direct";
  const [applied, setApplied] = useState(isDirect && match.status === "Sent");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");

  async function applyDirect() {
    if (applying || applied || !match.directJobId) return;
    setApplying(true);
    setApplyError("");
    try {
      const res = await fetch("/api/market/apply", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jobId: match.directJobId }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      setApplied(true);
    } catch (err) {
      setApplyError(err instanceof Error ? err.message : "That didn't work.");
    } finally {
      setApplying(false);
    }
  }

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
            "The draft could not be created just now. Please try again.",
        );
        return;
      }
      setDraft(data.draft as string);
      setOpen(true);
    } catch {
      setError(
        "No connection to the server. Please try again in a moment.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <article className="border-t border-ink/10 py-6 first:border-t-0 first:pt-2">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-medium text-ink sm:text-xl">
            {match.title}
          </h2>
          <p className="mt-1 text-sm text-ink/55">
            {match.company} · {match.meta}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <span className="font-display block text-2xl leading-none font-medium text-ink">
            {match.score}&nbsp;%
          </span>
          <span className="mt-1.5 block text-[11px] font-medium tracking-wider text-fog uppercase">
            {match.platform}
          </span>
        </div>
      </div>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink/80">
        <span className="font-medium text-ink">Why it fits: </span>
        {match.reason}
      </p>
      {isDirect && (
        <p className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#0a5c63]/10 px-3 py-1 text-xs font-medium text-[#0a5c63] ring-1 ring-[#0a5c63]/25">
            Direct on Myulo
          </span>
          {match.quick && (
            <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-medium text-mist">
              Quick job
            </span>
          )}
        </p>
      )}
      {match.origin === "alert" && (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
          <span className="rounded-full bg-ink/8 px-3 py-1 text-xs font-medium text-mist">
            From your alert
          </span>
          {match.link && (
            <a
              href={match.link}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              View the original job post
            </a>
          )}
        </p>
      )}
      {match.needsReview && (
        <p className="mt-3 text-sm leading-relaxed text-mist">
          Note: not everything was detected with certainty — please check the title and
          details against the original job post.
        </p>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusClass[isDirect && applied ? "Sent" : match.status]}`}
        >
          {isDirect && applied ? "Sent" : match.status}
        </span>
        {isDirect && !applied && (
          <button
            type="button"
            onClick={applyDirect}
            disabled={applying}
            className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-medium text-night transition hover:bg-ink/85 disabled:opacity-50"
          >
            {applying ? "One moment …" : "Apply with one click"}
          </button>
        )}
        {isDirect && applied && (
          <span className="text-sm text-mist">
            Applied — the client has your profile.
          </span>
        )}
        {!isDirect && match.status === "Draft ready" && (
          <span className="rounded-full bg-ink text-night px-4 py-1.5 text-xs font-medium">
            Review draft
          </span>
        )}
        {!isDirect && match.status === "New" && (
          <button
            type="button"
            onClick={generateDraft}
            disabled={loading}
            className="rounded-full bg-ink/8 px-4 py-1.5 text-xs font-medium text-ink transition hover:bg-ink/12 disabled:opacity-50"
          >
            {loading
              ? "Claude is writing …"
              : draft
                ? open
                  ? "Hide draft"
                  : "Show draft"
                : "Generate draft"}
          </button>
        )}
      </div>

      {applyError && (
        <p className="mt-4 text-sm text-error" role="alert">
          {applyError}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
          {error}
        </p>
      )}

      {draft && open && (
        <div className="mt-5 rounded-xl bg-panel p-5 sm:p-6">
          <p className="text-xs font-medium tracking-wider text-fog uppercase">
            Draft generated by Claude — always review before sending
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
  const [status, setStatus] = useState("All");
  const [platform, setPlatform] = useState("All");
  const [sort, setSort] = useState<"best" | "lowest">("best");

  const statuses = Array.from(new Set(matches.map((m) => m.status)));
  const platforms = Array.from(new Set(matches.map((m) => m.platform)));
  const visible = matches
    .filter(
      (m) =>
        (status === "All" || m.status === status) &&
        (platform === "All" || m.platform === platform),
    )
    .sort((a, b) => (sort === "best" ? b.score - a.score : a.score - b.score));

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
      active
        ? "bg-ink text-night"
        : "bg-ink/6 text-mist hover:bg-ink/10 hover:text-ink"
    }`;

  return (
    <div className="mt-8">
      {/* Echte Filter-/Sortier-Elemente — ohne Ränder, aktive Auswahl als volle Fläche */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter and sort matches"
      >
        {["All", ...statuses].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatus(s)}
            aria-pressed={status === s}
            className={chip(status === s)}
          >
            {s === "All" ? "All statuses" : s}
          </button>
        ))}
        <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-ink/10 sm:block" />
        {["All", ...platforms].map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPlatform(p)}
            aria-pressed={platform === p}
            className={chip(platform === p)}
          >
            {p === "All" ? "All platforms" : p}
          </button>
        ))}
        <span className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSort("best")}
            aria-pressed={sort === "best"}
            className={chip(sort === "best")}
          >
            Best score
          </button>
          <button
            type="button"
            onClick={() => setSort("lowest")}
            aria-pressed={sort === "lowest"}
            className={chip(sort === "lowest")}
          >
            Lowest score
          </button>
        </span>
      </div>
      <p className="mt-3 text-sm text-fog" aria-live="polite">
        {visible.length} of {matches.length} matches
      </p>
      <div className="mt-2 flex flex-col">
        {visible.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
        {visible.length === 0 && (
          <p className="py-6 text-mist">No matches with this filter.</p>
        )}
      </div>
    </div>
  );
}
