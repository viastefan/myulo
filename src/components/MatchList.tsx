"use client";

import { useEffect, useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile, type AiProfile } from "@/lib/ai";
import { LogoGlyph } from "@/components/LogoMark";
import { ScoreRing, ScoreSheet } from "@/components/ScoreRing";
import { ScoreDetail } from "@/components/ScoreDetail";
import { JobDetail } from "@/components/JobDetail";
import { EmptyState } from "@/components/ui";
import { AiEfficiencyBadge } from "@/components/AiEfficiency";
import {
  computeAiEfficiency,
  demoAiUsage,
  type AiUsage,
} from "@/lib/ai-efficiency";
import { useLang } from "@/components/Lang";
import { pickBi } from "@/lib/score";
import {
  CATEGORIES,
  categoryForSkills,
  categoryLabel,
  type CategoryKey,
} from "@/lib/categories";

/**
 * Match-Liste — Karten-Anatomie nach dem Nutzer-Vorbild (Design-Paket
 * Dez. 2026): Logo-Chip + Firma oben, der Satz als großer Anker,
 * Titel darunter, unten der Avatar-Stapel der echten Bewerber (nur
 * Direkt-Jobs, nur wenn es Bewerbungen gibt) bzw. die Status-Chips —
 * und der runde schwarze Pfeil-Button in die Job-Detailansicht.
 * Der Score-Ring bleibt das Score-Element (Tipp → Score-Sheet).
 * Trennung über Flächen und Abstände, keine Linien.
 */

const statusClass: Record<string, string> = {
  "Draft ready": "bg-ink text-night",
  Sent: "bg-ink/12 text-ink",
  "Reply received": "bg-accent/15 text-accent",
  New: "bg-berry/12 text-berry",
};

const platformLogos: Record<string, string> = {
  freelancermap: "/logos/freelancermap.svg",
  GULP: "/logos/gulp-wordmark.svg",
  Malt: "/logos/malt.svg",
  "freelance.de": "/logos/freelance-de-wordmark.png",
  Upwork: "/logos/upwork.svg",
  Fiverr: "/logos/fiverr.svg",
};

function LogoChip({ match }: { match: Match }) {
  if (match.origin === "direct") {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white ring-1 ring-ink/10">
        <LogoGlyph tone="blue" className="w-[52%]" />
      </span>
    );
  }
  const logo = platformLogos[match.platform];
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-white px-1.5 ring-1 ring-ink/8">
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={match.platform} className="max-h-5 w-auto max-w-full object-contain" />
      ) : (
        <span className="font-display text-[15px] font-semibold text-mist">
          {match.platform.slice(0, 1)}
        </span>
      )}
    </span>
  );
}

function initialsOf(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Avatar-Stapel der echten Bewerber eines Direkt-Jobs („50+"-Prinzip
 *  des Vorbilds — hier mit echten Zahlen statt Dekoration). */
function AvatarStack({
  applicants,
  de,
}: {
  applicants: { name: string }[];
  de: boolean;
}) {
  const shown = applicants.slice(0, 4);
  const rest = applicants.length - shown.length;
  return (
    <span className="flex items-center gap-2.5">
      <span className="flex -space-x-2">
        {shown.map((a, i) => (
          <span
            key={`${a.name}-${i}`}
            title={a.name}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-night ring-2 ring-panel"
          >
            {initialsOf(a.name)}
          </span>
        ))}
        {rest > 0 && (
          <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-ink/8 px-1 text-[11px] font-semibold text-ink ring-2 ring-panel">
            +{rest}
          </span>
        )}
      </span>
      <span className="text-[13px] whitespace-nowrap text-mist">
        {applicants.length}{" "}
        {de
          ? applicants.length === 1
            ? "Bewerbung"
            : "Bewerbungen"
          : applicants.length === 1
            ? "application"
            : "applications"}
      </span>
    </span>
  );
}

function MatchCard({
  match,
  index,
  applicants,
  draftProfile,
  aiEfficiencyTotal,
  onScoreTap,
  onScoreDetail,
}: {
  match: Match;
  index: number;
  applicants: { name: string }[];
  draftProfile: AiProfile | null;
  /** Eigener AI-Efficiency-Wert (0-100) oder null = kein ehrlicher
   *  Wert vorhanden, dann kein Badge (keine Demo-/Fake-Werte). */
  aiEfficiencyTotal?: number | null;
  onScoreTap: (m: Match) => void;
  onScoreDetail: (m: Match) => void;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [draftOpen, setDraftOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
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
      setDraftOpen((o) => !o);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          // Das echte Master-Profil des Nutzers (Registrierung);
          // das Beispiel-Profil nur als Rückfall ohne eigenes Profil.
          profile: draftProfile ?? sampleProfile,
          jobText: match.jobText,
        }),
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
      setDraftOpen(true);
    } catch {
      setError("No connection to the server. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  const statusLabel = isDirect && applied ? "Sent" : match.status;
  const showStack = isDirect && applicants.length > 0;

  return (
    <article
      className="animate-row-in card p-5 sm:p-6"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-center gap-3">
        <LogoChip match={match} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px] font-semibold text-ink">
            {match.company}
          </p>
          <p className="mt-0.5 truncate text-[13px] text-fog">
            {isDirect ? "Direct on Myulo" : match.platform}
            {match.quick ? (de ? " · Quick Job" : " · Quick job") : ""}
            {match.origin === "alert" ? (de ? " · aus deinem Alert" : " · from your alert") : ""}
            {match.origin === "live" ? (de ? " · Live-Feed" : " · live feed") : ""}
          </p>
        </div>
        {match.breakdown ? (
          <ScoreRing score={match.score} onTap={() => onScoreTap(match)} />
        ) : (
          <ScoreRing score={match.score} />
        )}
      </div>

      {match.rateLabel && (
        <p className="font-display mt-4 text-[26px] leading-none font-semibold text-ink">
          {match.rateLabel}
          <span className="ml-1.5 text-sm font-medium text-fog">
            {de ? "/ Tag" : "/ day"}
          </span>
        </p>
      )}

      <button
        type="button"
        onClick={() => setDetailOpen(true)}
        className="press mt-2 block w-full text-left"
        aria-label={`${match.title} — ${de ? "Details ansehen" : "view details"}`}
      >
        <span className="font-display line-clamp-2 text-[17px] leading-snug font-semibold text-ink">
          {match.title}
        </span>
      </button>
      <p className="mt-1 truncate text-sm text-mist">{match.meta}</p>

      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          {showStack ? (
            <AvatarStack applicants={applicants} de={de} />
          ) : (
            <>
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
              {/* Die „stärkste Seite" steht nicht mehr als Chip auf der
                  Karte (Referenz-System: weniger Kleinteiliges) — sie
                  steht weiter in Score-Sheet und Detailansicht, einen
                  Tipp auf den Ring entfernt. */}
              {isDirect && (
                <span className="chip-petrol px-3 py-1.5 text-xs">
                  Direct on Myulo
                </span>
              )}
            </>
          )}
          {isDirect && applied && (
            <span className="text-[13px] font-medium text-petrol">
              {de ? "Beworben ✓" : "Applied ✓"}
            </span>
          )}
          {aiEfficiencyTotal != null && (
            <AiEfficiencyBadge total={aiEfficiencyTotal} compact />
          )}
        </div>
        <button
          type="button"
          onClick={() => setDetailOpen(true)}
          aria-label={`${match.title} — ${de ? "Details ansehen" : "view details"}`}
          className="press flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-night transition hover:bg-ink/85"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
            <path d="M7 17 17 7" />
            <path d="M9 7h8v8" />
          </svg>
        </button>
      </div>

      {applyError && (
        <p className="mt-4 text-sm text-error" role="alert">
          {applyError}
        </p>
      )}
      {error && !detailOpen && (
        <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
          {error}
        </p>
      )}

      {detailOpen && (
        <JobDetail
          match={match}
          applied={applied}
          applying={applying}
          onApply={applyDirect}
          draft={draft}
          draftOpen={draftOpen}
          draftLoading={loading}
          onGenerateDraft={generateDraft}
          applyError={applyError}
          draftError={error}
          onShowScoreDetail={() => {
            setDetailOpen(false);
            onScoreDetail(match);
          }}
          onClose={() => setDetailOpen(false)}
        />
      )}
    </article>
  );
}

export default function MatchList({
  matches,
  applicantsByJob = {},
  aiEfficiencyTotal: aiEfficiencyProp,
}: {
  matches: Match[];
  applicantsByJob?: Record<string, { name: string }[]>;
  /** Optional von aussen gesetzt; sonst clientseitig exakt wie auf
   *  der Profil-Seite aus der echten Selbstauskunft berechnet
   *  (localStorage "myulo-ai-usage"). Demo-Persona (kein eigenes
   *  Profil gespeichert) nutzt demoAiUsage wie die Profil-Seite;
   *  echte Nutzer ohne Selbstauskunft bekommen KEIN Badge. */
  aiEfficiencyTotal?: number | null;
}) {
  const [localAiEffTotal, setLocalAiEffTotal] = useState<number | null>(null);
  useEffect(() => {
    if (aiEfficiencyProp !== undefined) return;
    try {
      const usageRaw = localStorage.getItem("myulo-ai-usage");
      if (usageRaw) {
        const usage = JSON.parse(usageRaw) as AiUsage;
        setLocalAiEffTotal(computeAiEfficiency(usage).total);
        return;
      }
      // Kein eigenes Profil gespeichert = Demo-Ansicht (wie Profil-Seite).
      if (!localStorage.getItem("myulo-profile")) {
        setLocalAiEffTotal(computeAiEfficiency(demoAiUsage).total);
      }
    } catch {
      // kein ehrlicher Wert ableitbar — kein Badge
    }
  }, [aiEfficiencyProp]);
  const aiEfficiencyTotal =
    aiEfficiencyProp !== undefined ? aiEfficiencyProp : localAiEffTotal;
  const { lang } = useLang();
  const de = lang === "de";
  const [status, setStatus] = useState("All");
  const [platform, setPlatform] = useState("All");
  const [category, setCategory] = useState<CategoryKey | "All">("All");
  const [onlyMine, setOnlyMine] = useState(false);
  const [myCategories, setMyCategories] = useState<CategoryKey[]>([]);
  const [sort, setSort] = useState<"best" | "lowest">("best");
  const [query, setQuery] = useState("");
  const [sheetMatch, setSheetMatch] = useState<Match | null>(null);
  const [detailMatch, setDetailMatch] = useState<Match | null>(null);
  // Master-Profil für die Bewerbungs-Entwürfe (serverseitig aus der
  // Registrierung) — einmal laden, an alle Karten weitergeben.
  const [draftProfile, setDraftProfile] = useState<AiProfile | null>(null);
  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.profile?.profile) setDraftProfile(d.profile.profile);
      })
      .catch(() => {});
  }, []);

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
  const catChip = (active: boolean) =>
    `press shrink-0 rounded-full px-4 py-2 text-[13px] font-medium whitespace-nowrap transition ${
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

      {/* Kategorie-Zeile wie im Vorbild: eine ruhige Chip-Reihe,
          aktive Kategorie als schwarze Pill. */}
      <div
        className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
        role="group"
        aria-label={de ? "Kategorien filtern" : "Filter by category"}
      >
        <button
          type="button"
          onClick={() => setCategory("All")}
          aria-pressed={category === "All"}
          className={catChip(category === "All")}
        >
          {de ? "Alle Kategorien" : "All categories"}
        </button>
        {categories.map((c) => (
          <button
            key={c.key}
            type="button"
            onClick={() => setCategory(c.key)}
            aria-pressed={category === c.key}
            className={catChip(category === c.key)}
          >
            {pickBi(lang, c.label)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setOnlyMine((v) => !v)}
          aria-pressed={onlyMine}
          className={catChip(onlyMine)}
        >
          {de ? "Nur mein Profil" : "My profile only"}
        </button>
      </div>

      <div
        className="mt-2.5 flex flex-wrap items-center gap-2"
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
      <p className="mt-3 text-sm text-fog" aria-live="polite">
        {visible.length} of {matches.length} matches
      </p>
      <div className="mt-4 flex flex-col gap-4">
        {visible.map((m, i) => (
          <MatchCard
            key={m.id}
            match={m}
            index={i}
            applicants={
              m.directJobId ? (applicantsByJob[m.directJobId] ?? []) : []
            }
            draftProfile={draftProfile}
            aiEfficiencyTotal={aiEfficiencyTotal}
            onScoreTap={setSheetMatch}
            onScoreDetail={setDetailMatch}
          />
        ))}
        {visible.length === 0 && (
          <EmptyState
            text={
              de
                ? "Keine Matches mit diesem Filter — erweitere die Suche, dann landen die nächsten Projekte hier."
                : "No matches with this filter — widen the search and the next projects will land here."
            }
          />
        )}
      </div>
      {sheetMatch?.breakdown && (
        <ScoreSheet
          title={sheetMatch.title}
          subtitle={`${sheetMatch.company} · ${sheetMatch.platform}${sheetMatch.score >= 90 ? (de ? " · Top-Match" : " · Top match") : ""}`}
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
