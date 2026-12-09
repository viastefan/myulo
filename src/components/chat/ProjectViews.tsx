"use client";

import Link from "next/link";
import { useState } from "react";
import type { Match } from "@/lib/data";
import { sampleProfile } from "@/lib/ai";
import { demoMarketFreelancer } from "@/lib/score";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { useLang } from "@/components/Lang";
import { useChat } from "@/components/chat/ChatProvider";

/**
 * Projekte im Chat (Orchestration-Umbau): kompakte Karten im Verlauf
 * und die ausführliche Erklärung, wenn ein Projekt angetippt wird —
 * warum es passt (Score + Begründung), was gefragt ist (Skills mit
 * Abgleich gegen das Profil) und was als Nächstes ansteht, inklusive
 * der Aktionen direkt aus dem Chat (Entwurf, Bewerbung, Erledigt).
 */

const platformLogoFiles: { name: string; src: string }[] = [
  { name: "freelancermap", src: "/logos/freelancermap.svg" },
  { name: "GULP", src: "/logos/gulp-wordmark.svg" },
  { name: "Malt", src: "/logos/malt.svg" },
  { name: "freelance.de", src: "/logos/freelance-de-wordmark.png" },
  { name: "Upwork", src: "/logos/upwork.svg" },
  { name: "Fiverr", src: "/logos/fiverr.svg" },
];

export function PlatformLogo({ match, size = 40 }: { match: Match; size?: number }) {
  if (match.origin === "direct") {
    return (
      <span
        className="flex shrink-0 items-center justify-center rounded-[12px] bg-petrol text-[10px] font-bold tracking-wide text-white"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        M
      </span>
    );
  }
  const logo = platformLogoFiles.find((l) => l.name === match.platform);
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-[12px] bg-white px-1.5 ring-1 ring-ink/8"
      style={{ width: size, height: size }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logo?.src ?? "/logos/freelancermap.svg"}
        alt={match.platform}
        className="max-h-[55%] w-auto max-w-full object-contain"
      />
    </span>
  );
}

const statusText: Record<Match["status"], { de: string; en: string }> = {
  New: { de: "Neu", en: "New" },
  "Draft ready": { de: "Entwurf bereit", en: "Draft ready" },
  Sent: { de: "Gesendet", en: "Sent" },
  "Reply received": { de: "Antwort da", en: "Reply received" },
};

/** Kompakte Projekt-Karte: im Projekt-Streifen und unter Antworten. */
export function ProjectCard({ match }: { match: Match }) {
  const { lang } = useLang();
  const de = lang === "de";
  const { explainProject, doneIds } = useChat();
  const done = doneIds.includes(match.id);
  return (
    <button
      type="button"
      onClick={() => explainProject(match.id)}
      className={`press card flex w-full items-center gap-3.5 p-4 text-left ${done ? "opacity-55" : ""}`}
      aria-label={`${match.title} — ${de ? "im Chat erklären" : "explain in chat"}`}
    >
      <PlatformLogo match={match} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">
          {match.title}
        </span>
        <span className="mt-0.5 block truncate text-[13px] text-fog">
          {match.company} · {match.origin === "direct" ? "Myulo" : match.platform}
          {match.rateLabel ? ` · ${match.rateLabel}${de ? "/Tag" : "/day"}` : ""}
        </span>
      </span>
      {done ? (
        <span className="flex shrink-0 items-center gap-1.5 text-[13px] font-medium text-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="m4.5 12.5 5 5 10-11" />
          </svg>
          {de ? "Erledigt" : "Done"}
        </span>
      ) : (
        <span className="flex shrink-0 items-center gap-3">
          <span className="chip-petrol px-2.5 py-1 text-[11px]">
            {statusText[match.status][lang]}
          </span>
          <ScoreRing score={match.score} size={42} />
        </span>
      )}
    </button>
  );
}

/** Skill im Profil bestätigt? Abgleich gegen die Profildaten, mit
 *  denen auch die Entwürfe arbeiten. */
const profileSkills = [
  ...demoMarketFreelancer.skills,
  ...sampleProfile.skills.map((s) => s.name),
].map((s) => s.toLowerCase());

function skillConfirmed(skill: string): boolean {
  const s = skill.toLowerCase();
  return profileSkills.some((p) => p.includes(s) || s.includes(p));
}

/** Die Erklärung eines Projekts — direkt im Chatverlauf. */
export function ProjectExplain({ match }: { match: Match }) {
  const { lang } = useLang();
  const de = lang === "de";
  const { markDone, doneIds } = useChat();
  const done = doneIds.includes(match.id);
  const isDirect = match.origin === "direct";
  const [applied, setApplied] = useState(isDirect && match.status === "Sent");
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [draft, setDraft] = useState("");
  const [draftBusy, setDraftBusy] = useState(false);
  const [draftError, setDraftError] = useState("");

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
      if (!res.ok || !data.ok) throw new Error(data.error || "That didn't work.");
      setApplied(true);
    } catch (err) {
      setApplyError(err instanceof Error ? err.message : "That didn't work.");
    } finally {
      setApplying(false);
    }
  }

  async function generateDraft() {
    if (draftBusy) return;
    if (draft) return;
    setDraftBusy(true);
    setDraftError("");
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ profile: sampleProfile, jobText: match.jobText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setDraftError(
          data.error ??
            (de
              ? "Der Entwurf konnte gerade nicht erstellt werden."
              : "The draft could not be created just now."),
        );
        return;
      }
      setDraft(data.draft as string);
    } catch {
      setDraftError(
        de
          ? "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal."
          : "No connection to the server. Please try again in a moment.",
      );
    } finally {
      setDraftBusy(false);
    }
  }

  const facts = [
    match.facts?.budget,
    match.facts?.duration,
    match.facts?.place,
  ].filter(Boolean) as string[];

  return (
    <article className="card animate-row-in p-5 sm:p-6" aria-label={match.title}>
      <div className="flex items-start gap-4">
        <PlatformLogo match={match} size={46} />
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-[19px] leading-snug font-semibold text-ink">
            {match.title}
          </h3>
          <p className="mt-1 text-sm text-mist">
            {match.company} · {isDirect ? "Direct on Myulo" : match.platform}
            {match.meta ? ` · ${match.meta}` : ""}
          </p>
        </div>
        <ScoreRing score={match.score} size={56} />
      </div>

      {/* Warum es passt */}
      <p className="mt-5 text-[15px] leading-relaxed text-ink">
        <span className="font-semibold">
          {de ? "Warum es passt: " : "Why it fits: "}
        </span>
        {match.reason}
      </p>

      {match.breakdown && (
        <div className="mt-5">
          <ScoreBars breakdown={match.breakdown} shown />
          {match.breakdown.limiters[0] && (
            <p className="mt-3 text-[13px] text-fog">
              {de ? "Größter Abzug: " : "Biggest deduction: "}
              {match.breakdown.limiters[0].note[lang]}
            </p>
          )}
        </div>
      )}

      {/* Was gefragt ist */}
      {match.skills && match.skills.length > 0 && (
        <div className="mt-5">
          <p className="text-[13px] font-semibold tracking-wide text-fog uppercase">
            {de ? "Was gefragt ist" : "What is asked for"}
          </p>
          <ul className="mt-2.5 flex flex-wrap gap-2">
            {match.skills.map((skill) => {
              const ok = skillConfirmed(skill);
              return (
                <li
                  key={skill}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium ${
                    ok ? "bg-petrol/10 text-petrol" : "bg-ink/6 text-mist"
                  }`}
                >
                  {ok ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                      <path d="m4.5 12.5 5 5 10-11" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden="true">
                      <path d="M12 6v6M12 16.5v.01" strokeWidth={2.6} />
                      <circle cx="12" cy="12" r="9" />
                    </svg>
                  )}
                  {skill}
                  <span className="sr-only">
                    {ok
                      ? de
                        ? "im Profil bestätigt"
                        : "confirmed in your profile"
                      : de
                        ? "nicht im Profil bestätigt"
                        : "not confirmed in your profile"}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {facts.length > 0 && (
        <p className="mt-4 text-sm text-mist">{facts.join(" · ")}</p>
      )}

      {match.jobText && (
        <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-fog">
          {match.jobText}
        </p>
      )}

      {/* Aktionen aus dem Chat heraus */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {isDirect &&
          (applied ? (
            <span className="inline-flex min-h-10 items-center gap-2 rounded-full bg-petrol/10 px-4 text-sm font-medium text-petrol">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="m4.5 12.5 5 5 10-11" />
              </svg>
              {de ? "Bewerbung gesendet" : "Application sent"}
            </span>
          ) : (
            <button
              type="button"
              onClick={applyDirect}
              disabled={applying}
              className="btn btn-petrol press min-h-10 px-4 text-sm disabled:opacity-50"
            >
              {applying
                ? de
                  ? "Wird gesendet …"
                  : "Sending …"
                : de
                  ? "Jetzt bewerben"
                  : "Apply now"}
            </button>
          ))}
        {!isDirect && (
          <button
            type="button"
            onClick={generateDraft}
            disabled={draftBusy}
            className="btn btn-petrol press min-h-10 px-4 text-sm disabled:opacity-50"
          >
            {draftBusy
              ? de
                ? "Entwurf wird erstellt …"
                : "Creating draft …"
              : draft
                ? de
                  ? "Entwurf erstellt"
                  : "Draft created"
                : de
                  ? "Bewerbungsentwurf erstellen"
                  : "Create application draft"}
          </button>
        )}
        <Link
          href="/app/matches"
          className="btn btn-soft press min-h-10 px-4 text-sm"
        >
          {de ? "Alle Details" : "All details"}
        </Link>
        {!done && (
          <button
            type="button"
            onClick={() => markDone(match.id)}
            className="press inline-flex min-h-10 items-center rounded-full px-3 text-sm font-medium text-mist transition hover:text-ink"
          >
            {de ? "Als erledigt markieren" : "Mark as done"}
          </button>
        )}
      </div>
      {applyError && <p className="text-error mt-3 text-sm">{applyError}</p>}
      {draftError && <p className="text-error mt-3 text-sm">{draftError}</p>}

      {draft && (
        <div className="mt-4 rounded-[16px] bg-ink/[0.03] p-4">
          <p className="text-[13px] font-semibold tracking-wide text-fog uppercase">
            {de ? "Dein Entwurf — nichts wird ohne dich gesendet" : "Your draft — nothing is sent without you"}
          </p>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-line text-ink">
            {draft}
          </p>
          <Link
            href="/app/bewerbungen"
            className="mt-3 inline-block text-sm font-medium text-petrol"
          >
            {de ? "In den Bewerbungen öffnen →" : "Open in Applications →"}
          </Link>
        </div>
      )}
      {done && (
        <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
            <path d="m4.5 12.5 5 5 10-11" />
          </svg>
          {de ? "Als erledigt markiert." : "Marked as done."}
        </p>
      )}
    </article>
  );
}
