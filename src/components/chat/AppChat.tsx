"use client";

import { useEffect, useMemo, useRef } from "react";
import type { Match } from "@/lib/data";
import { useLang } from "@/components/Lang";
import { LogoGlyphAnimated } from "@/components/LogoMark";
import { useChat } from "@/components/chat/ChatProvider";
import { ProjectCard, ProjectExplain } from "@/components/chat/ProjectViews";

/**
 * Die Chat-Startseite (Orchestration-Umbau): EIN Verlauf ist die
 * Zentrale der App. Oben die aktuellen Projekte als Reiter (wie Tabs)
 * und als Karten im Verlauf; ein Tipp auf ein Projekt hängt seine
 * Erklärung direkt darunter in den Chat. Fragen laufen über die
 * Eingabeleiste unten (AiCommandBar) und landen hier als Nachrichten,
 * passende Projekte werden unter der Antwort als Karten eingebettet.
 */

export type ChatSummary = {
  newCount: number;
  openApplications: number;
  replies: number;
  agentEnabled: boolean;
  agentMinScore: number;
  agentDailyLimit: number;
};

export default function AppChat({
  name,
  matches,
  summary,
  hideHeader = false,
}: {
  name: string;
  matches: Match[];
  summary: ChatSummary;
  /** Steht das Heute-Dashboard über dem Chat, trägt es Begrüßung und
   *  Tageszahlen — der Chat beginnt dann direkt mit einer ruhigen
   *  Bereichs-Zeile statt einer zweiten großen Überschrift. */
  hideHeader?: boolean;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const { entries, busy, setProjects, send, explainProject, doneIds } =
    useChat();
  const endRef = useRef<HTMLDivElement>(null);
  const first = name.trim().split(/\s+/).filter(Boolean)[0] ?? "";

  /* Projekte für Karten/Erklärungen im Provider registrieren. */
  useEffect(() => {
    setProjects(matches);
  }, [matches, setProjects]);

  const sorted = useMemo(
    () => [...matches].sort((a, b) => b.score - a.score),
    [matches],
  );
  const hasEntries = entries.length > 0;

  /* Bei neuen Einträgen ans Ende scrollen (nur innerhalb der Seite). */
  useEffect(() => {
    if (hasEntries) {
      endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [entries.length, busy, hasEntries]);

  const suggestions = de
    ? [
        "Welche neuen Matches habe ich?",
        "Bewerbung für meinen Top-Match schreiben",
        "React-Projekte ab 800 € pro Tag",
      ]
    : [
        "What new matches do I have?",
        "Write an application for my top match",
        "React projects from €800 a day",
      ];

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Ruhiger Kopf (Korrektur 9. Dez. 2026): EINE große Zeile,
          linksbündig, darunter höchstens eine kurze Zeile — kein Logo
          neben der Überschrift, keine Status-/Meta-Texte. Man sieht
          sofort, wo man ist: Chat-Start, darunter die Projekte.
          Mit Heute-Dashboard darüber (hideHeader) übernimmt das
          Dashboard die Begrüßung; hier bleibt nur die Bereichs-Zeile. */}
      {hideHeader ? (
        <h2 className="text-[13px] font-semibold tracking-[0.08em] text-fog uppercase">
          {de ? "Dein Chat" : "Your chat"}
        </h2>
      ) : (
        <header>
          <h1 className="font-display text-[30px] leading-[1.12] font-semibold tracking-[-0.02em] text-ink sm:text-[34px]">
            {de
              ? `Hallo${first ? `, ${first}` : ""}.`
              : `Hi${first ? `, ${first}` : ""}.`}
          </h1>
          {summary.newCount > 0 && (
            <p className="mt-2.5 text-[15px] text-mist">
              {de
                ? `${summary.newCount} neue Matches für dich.`
                : `${summary.newCount} new matches for you.`}
            </p>
          )}
        </header>
      )}

      {/* Projekt-Reiter: wie Tabs über dem Verlauf. */}
      {sorted.length > 0 && (
        <div
          className="scrollbar-none -mx-5 mt-7 flex gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8"
          role="tablist"
          aria-label={de ? "Deine aktuellen Projekte" : "Your current projects"}
        >
          {sorted.slice(0, 8).map((m) => {
            const done = doneIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                onClick={() => explainProject(m.id)}
                className={`press flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium whitespace-nowrap ring-1 transition ${
                  done
                    ? "bg-ink/[0.03] text-fog ring-ink/8"
                    : "bg-panel text-ink ring-ink/10 hover:ring-ink/25"
                }`}
              >
                <span
                  className={`font-display font-semibold ${done ? "text-fog" : "text-petrol"}`}
                >
                  {m.score}
                </span>
                <span className="max-w-[180px] truncate">{m.title}</span>
                {done && (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-accent" aria-hidden="true">
                    <path d="m4.5 12.5 5 5 10-11" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Der Verlauf: direkt die Projekt-Karten, kein Erklär-Absatz
          davor — antippen erklärt das Projekt hier im Verlauf. */}
      <div className="mt-8 flex flex-col gap-6">
        {sorted.length > 0 && (
          <div className="flex flex-col gap-4">
            {sorted.slice(0, 4).map((m) => (
              <ProjectCard key={m.id} match={m} />
            ))}
          </div>
        )}

        {!hasEntries && (
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="press rounded-full bg-panel px-4 py-2.5 text-sm font-medium text-mist ring-1 ring-ink/8 transition hover:text-ink hover:ring-ink/20"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Nachrichten + Projekt-Erklärungen in Reihenfolge */}
        {entries.map((entry) => {
          if (entry.kind === "project") {
            const match = sorted.find((m) => m.id === entry.matchId);
            if (!match) return null;
            return (
              <div key={entry.id} id={`chat-project-${entry.matchId}`} className="pl-0 sm:pl-11">
                <ProjectExplain match={match} />
              </div>
            );
          }
          if (entry.role === "user") {
            return (
              <div key={entry.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-[20px] rounded-br-[8px] bg-petrol px-4 py-3 text-[15px] leading-relaxed text-white sm:max-w-[75%]">
                  {entry.text}
                </p>
              </div>
            );
          }
          const embedded = (entry.matchIds ?? [])
            .map((id) => sorted.find((m) => m.id === id))
            .filter((m): m is Match => Boolean(m));
          return (
            <div key={entry.id} className="flex flex-col gap-3">
              <AssistantBlock>
                <p className="text-[15px] leading-relaxed whitespace-pre-line text-ink">
                  {entry.text}
                </p>
                {entry.source === "rule-based" && (
                  <p className="mt-2 text-xs text-fog">
                    {de
                      ? "Schnelle Antwort aus deinen Dashboard-Daten — die vollen Claude-Antworten starten, sobald der API-Key hinterlegt ist."
                      : "Quick answer from your dashboard data — full Claude answers start once the API key is in place."}
                  </p>
                )}
              </AssistantBlock>
              {embedded.length > 0 && (
                <div className="flex flex-col gap-4 pl-0 sm:pl-11">
                  {embedded.map((m) => (
                    <ProjectCard key={m.id} match={m} />
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* Denken-Zustand: kleine animierte Marke + Punkte */}
        {busy && (
          <AssistantBlock>
            <span className="flex items-center gap-1.5" aria-label={de ? "Claude denkt nach" : "Claude is thinking"}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="thinking-dot h-2 w-2 rounded-full bg-mist"
                  style={{ animationDelay: `${i * 0.18}s` }}
                />
              ))}
            </span>
          </AssistantBlock>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

/** Assistenten-Nachricht: kleine Marke links, Text daneben — ruhig,
 *  ohne Blase (Muse-Muster). */
function AssistantBlock({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-petrol/10">
        <LogoGlyphAnimated className="h-[15px] w-auto" />
      </span>
      <div className="min-w-0 flex-1 pt-1">{children}</div>
    </div>
  );
}
