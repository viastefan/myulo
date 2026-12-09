"use client";

import { useEffect, useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile } from "@/lib/ai";
import { LogoGlyph } from "@/components/LogoMark";
import { ScoreRing, ScoreSheet } from "@/components/ScoreRing";
import { ScoreDetail } from "@/components/ScoreDetail";
import { useLang } from "@/components/Lang";
import { componentLabel, pickBi, topPart } from "@/lib/score";
import {
  CATEGORIES,
  categoryForSkills,
  categoryLabel,
  type CategoryKey,
} from "@/lib/categories";

/**
 * Match-Liste — feste Karten-Anatomie (Design-Entscheidung 4):
 * Logo-Kachel, Titel, Firma/Ort, Chips, Score-Ring. Kein Fließtext
 * auf der Karte — die Begründung steht im Score-Sheet (Ring antippen).
 * Trennung über Flächen und Abstände, keine Linien.
 */

const statusClass: Record<string, string> = {
  "Draft ready": "bg-ink text-night",
  Sent: "bg-ink/12 text-ink",
  "Reply received": "bg-[#1e8e3e]/15 text-[#1e8e3e]",
  New: "bg-ink/8 text-mist",
};

const platformLogos: Record<string, string> = {
  freelancermap: "/logos/freelancermap.svg",
  GULP: "/logos/gulp-wordmark.svg",
  Malt: "/logos/malt.svg",
  "freelance.de": "/logos/freelance-de-wordmark.png",
  Upwork: "/logos/upwork.svg",
  Fiverr: "/logos/fiverr.svg",
};

function PlatformTile({ match }: { match: Match }) {
  const logo = platformLogos[match.platform];
  // Logos gross und frei stehend — kein Hintergrund, keine Box ums Logo.
  return (
    <span className="flex w-[76px] shrink-0 items-center justify-start pt-0.5">
      {match.origin === "direct" ? (
        <LogoGlyph tone="petrol" className="h-8 w-8" />
      ) : logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={match.platform} className="max-h-7 w-auto max-w-[76px] object-contain" />
      ) : (
        <span className="font-display text-[15px] font-semibold text-mist">
          {match.platform}
        </span>
      )}
    </span>
  );
}

function MatchCard({
  match,
  index,
  onScoreTap,
}: {
  match: Match;
  index: number;
  onScoreTap: (m: Match) => void;
}) {
  const { lang } = useLang();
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
      setError("No connection to the server. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  const statusLabel = isDirect && applied ? "Sent" : match.status;

  return (
    <article
      className="animate-row-in rounded-[24px] bg-panel p-5"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start gap-3.5">
        <PlatformTile match={match} />
        <div className="min-w-0 flex-1">
          <h2 className="font-display truncate text-[17px] font-semibold text-ink">
            {match.title}
          </h2>
          <p className="mt-0.5 truncate text-sm text-mist">
            {match.company} · {match.meta}
          </p>
          <p className="mt-1 text-xs font-medium tracking-wide text-fog uppercase">
            {match.platform}
          </p>
        </div>
        {match.breakdown ? (
          <ScoreRing score={match.score} onTap={() => onScoreTap(match)} />
        ) : (
          <ScoreRing score={match.score} />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${statusClass[statusLabel]}`}
        >
          {statusLabel}
        </span>
        {match.category && (
          <span className="rounded-full bg-ink/8 px-3 py-1.5 text-xs font-medium text-mist">
            {pickBi(lang, categoryLabel(match.category))}
          </span>
        )}
        {match.breakdown && (
          <span className="rounded-full bg-[#0a5c63]/10 px-3 py-1.5 text-xs font-medium text-[#0a5c63]">
            {lang === "de" ? "Stärkste Seite" : "Strongest"}:{" "}
            {pickBi(lang, componentLabel(topPart(match.breakdown).key))} ·{" "}
            {topPart(match.breakdown).value}
          </span>
        )}
        {isDirect && (
          <span className="rounded-full bg-[#0a5c63]/10 px-3 py-1.5 text-xs font-medium text-[#0a5c63]">
            Direct on Myulo
          </span>
        )}
        {isDirect && match.quick && (
          <span className="rounded-full bg-ink/8 px-3 py-1.5 text-xs font-medium text-mist">
            Quick job
          </span>
        )}
        {match.origin === "alert" && (
          <span className="rounded-full bg-ink/8 px-3 py-1.5 text-xs font-medium text-mist">
            From your alert
          </span>
        )}
        {match.origin === "alert" && match.link && (
          <a
            href={match.link}
            target="_blank"
            rel="noopener noreferrer"
            className="px-1 text-xs font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
          >
            Original post
          </a>
        )}
        <span className="ml-auto flex items-center gap-2">
          {isDirect && !applied && (
            <button
              type="button"
              onClick={applyDirect}
              disabled={applying}
              className="press inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-medium text-night transition hover:bg-ink/85 disabled:opacity-50"
            >
              {applying ? "One moment …" : "Apply with one click"}
            </button>
          )}
          {isDirect && applied && (
            <span className="text-sm text-mist">Applied — the client has your profile.</span>
          )}
          {!isDirect && match.status === "New" && (
            <button
              type="button"
              onClick={generateDraft}
              disabled={loading}
              className="press inline-flex min-h-[40px] items-center rounded-full bg-ink/8 px-4 text-[13px] font-medium text-ink transition hover:bg-ink/12 disabled:opacity-50"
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
        </span>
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
        <div className="mt-4 rounded-2xl bg-ink/[0.03] p-5">
          <p className="text-xs font-medium tracking-wider text-fog uppercase">
            Draft generated by Claude — always review before sending
          </p>
          <p className="mt-3 whitespace-pre-wrap leading-relaxed text-mist">{draft}</p>
        </div>
      )}
    </article>
  );
}

export default function MatchList({ matches }: { matches: Match[] }) {
  const { lang } = useLang();
  const [status, setStatus] = useState("All");
  const [platform, setPlatform] = useState("All");
  const [category, setCategory] = useState<CategoryKey | "All">("All");
  const [onlyMine, setOnlyMine] = useState(false);
  const [myCategories, setMyCategories] = useState<CategoryKey[]>([]);
  const [sort, setSort] = useState<"best" | "lowest">("best");
  const [query, setQuery] = useState("");
  const [sheetMatch, setSheetMatch] = useState<Match | null>(null);
  const [detailMatch, setDetailMatch] = useState<Match | null>(null);

  // Filterprofil aus dem gespeicherten Profil: Die Kategorien des
  // Nutzers werden aus seinen Skills abgeleitet (Mapping wie bei den
  // Anbietern, lib/categories.ts) — „Mein Profil" zeigt nur diese.
  useEffect(() => {
    try {
      const raw = localStorage.getItem("myulo-profile");
      if (!raw) return;
      const parsed = JSON.parse(raw) as { skills?: string };
      const skills = (parsed.skills ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (skills.length > 0) {
        const cats = new Set<CategoryKey>();
        for (const s of skills) cats.add(categoryForSkills([s]));
        cats.add(categoryForSkills(skills));
        setMyCategories([...cats]);
      }
    } catch {
      // kein Profil gespeichert — Filter bleibt neutral
    }
  }, []);

  const statuses = Array.from(new Set(matches.map((m) => m.status)));
  const platforms = Array.from(new Set(matches.map((m) => m.platform)));
  const categories = CATEGORIES.filter((c) =>
    matches.some((m) => m.category === c.key),
  );
  const q = query.trim().toLowerCase();
  const visible = matches
    .filter(
      (m) =>
        (status === "All" || m.status === status) &&
        (platform === "All" || m.platform === platform) &&
        (category === "All" || m.category === category) &&
        (!onlyMine ||
          myCategories.length === 0 ||
          (m.category !== undefined && myCategories.includes(m.category))) &&
        (q === "" ||
          `${m.title} ${m.company} ${m.platform} ${m.jobText}`
            .toLowerCase()
            .includes(q)),
    )
    .sort((a, b) => (sort === "best" ? b.score - a.score : a.score - b.score));

  const chip = (active: boolean) =>
    `press rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
      active
        ? "bg-ink text-night"
        : "bg-ink/6 text-mist hover:bg-ink/10 hover:text-ink"
    }`;

  return (
    <div className="mt-6">
      {/* Große Suchleiste (iOS-Muster) — filtert Titel, Firma, Plattform, Text. */}
      <label className="flex items-center gap-2.5 rounded-full bg-ink/[0.05] px-4 py-3 ring-ink/30 transition focus-within:ring-1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" className="h-[18px] w-[18px] shrink-0 text-fog" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.8-3.8" />
        </svg>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          type="search"
          placeholder="Search projects, companies, skills …"
          aria-label="Search matches"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-fog"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="press flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink/10 text-mist"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </label>

      <div
        className="mt-4 flex flex-wrap items-center gap-2"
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
      <div
        className="mt-2 flex flex-wrap items-center gap-2"
        role="group"
        aria-label={lang === "de" ? "Kategorien filtern" : "Filter by category"}
      >
        <button
          type="button"
          onClick={() => setOnlyMine((v) => !v)}
          aria-pressed={onlyMine}
          className={chip(onlyMine)}
        >
          {lang === "de" ? "Nur mein Profil" : "My profile only"}
        </button>
        <button
          type="button"
          onClick={() => setCategory("All")}
          aria-pressed={category === "All"}
          className={chip(category === "All")}
        >
          {lang === "de" ? "Alle Kategorien" : "All categories"}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            aria-pressed={category === c.key}
            className={chip(category === c.key)}
          >
            {pickBi(lang, c.label)}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-fog" aria-live="polite">
        {visible.length} of {matches.length} matches
      </p>
      <div className="mt-3 flex flex-col gap-3">
        {visible.map((m, i) => (
          <MatchCard key={m.id} match={m} index={i} onScoreTap={setSheetMatch} />
        ))}
        {visible.length === 0 && (
          <div className="flex flex-col items-center rounded-[24px] bg-panel px-6 py-12 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#0a5c63]/10">
              <LogoGlyph tone="petrol" className="h-7 w-7" />
            </span>
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-mist">
              No matches with this filter — widen the search and the next
              projects will land here.
            </p>
          </div>
        )}
      </div>
      {sheetMatch?.breakdown && (
        <ScoreSheet
          title={sheetMatch.title}
          subtitle={`${sheetMatch.company} · ${sheetMatch.platform}${sheetMatch.score >= 90 ? (lang === "de" ? " · Top-Match" : " · Top match") : ""}`}
          breakdown={sheetMatch.breakdown}
          reason={sheetMatch.reason}
          onClose={() => setSheetMatch(null)}
          onShowDetail={() => {
            setDetailMatch(sheetMatch);
            setSheetMatch(null);
          }}
        />
      )}
      {detailMatch?.breakdown && (
        <ScoreDetail
          title={detailMatch.title}
          subtitle={`${detailMatch.company} · ${detailMatch.platform}`}
          breakdown={detailMatch.breakdown}
          reason={detailMatch.reason}
          onClose={() => setDetailMatch(null)}
        />
      )}
    </div>
  );
}
