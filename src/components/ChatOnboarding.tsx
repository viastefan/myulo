"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/Lang";
import { ScoreRing } from "@/components/ScoreRing";
import { computeProfileScore } from "@/lib/score";
import {
  emptyAiUsage,
  type AiShare,
  type AiUsage,
} from "@/lib/ai-efficiency";
import type { AiProfile } from "@/lib/ai";

export type ChatProfile = {
  skills: string;
  rate: string;
  start: string;
  remote: string;
  industries: string;
  exclusions: string;
};

type Msg = { from: "myulo" | "user"; text: string };

type Answers = {
  about: string;
  skills: string[];
  rate: string;
  start: string;
  remote: string;
  place: string;
  /** Erste Angabe zum AI Efficiency Score (Kap. 19) — die Details
   *  (First-Shot-Rate, Tools, Kontext) ergänzt das Profil-Formular. */
  aiShare: AiShare;
};

/** Was die Auswertung aus einer Freitext-Antwort herausliest. */
type Extraction = {
  skills: string[];
  rate?: string;
  start?: string;
  remote?: string;
  place?: string;
};

/**
 * Onboarding wie ein AI-Chat (Masterplan Kap. 17) — nach dem
 * Referenz-System (@uiadrian, „6 UI screens", Slide 04) so kurz wie
 * möglich: Die erste Freitext-Antwort wird ausgewertet, und jede
 * Frage, deren Antwort darin schon steht, wird ÜBERSPRUNGEN — aus
 * fünf Fragen werden im Regelfall zwei bis drei. Ein Gedanke pro
 * Frage, der Fortschritt steht ruhig als Segment-Leiste über dem
 * Verlauf. Aus den Antworten entsteht sofort das Master-Profil
 * (gleicher Storage wie das klassische Formular) plus eine erste
 * Score-SCHÄTZUNG, sichtbar als Ring mit „Geschätzt“-Kennzeichnung,
 * bis echte Signale (Projekte, Antworten) vorliegen. Die Auswertung
 * läuft über /api/profile-parse (regelbasiert, bis der
 * ANTHROPIC_API_KEY gesetzt ist — ehrlich als smarte Auswertung
 * gelabelt, nicht als KI).
 */
export default function ChatOnboarding({
  onSaved,
}: {
  onSaved?: (profile: ChatProfile) => void;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const [messages, setMessages] = useState<Msg[]>([]);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [savedNote, setSavedNote] = useState(false);
  const [remoteAnswered, setRemoteAnswered] = useState(false);
  const [answers, setAnswers] = useState<Answers>({
    about: "",
    skills: [],
    rate: "",
    start: "",
    remote: "Remote only",
    place: "",
    aiShare: "half",
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const questions: { text: string; chips?: string[] }[] = useMemo(
    () => [
      {
        text: de
          ? "Hi! Wir bauen dein Profil — wie in einem Chat, unter einer Minute. Was machst du beruflich? Ein, zwei Sätze genügen."
          : "Hi! Let's build your profile — like a chat, under a minute. What do you do? A sentence or two is enough.",
      },
      {
        text: de
          ? "Deine wichtigsten Skills? Kommagetrennt ist völlig okay — oder tippe auf die Vorschläge."
          : "Your key skills? Comma-separated is fine — or tap the suggestions.",
      },
      {
        text: de
          ? "Dein Tagessatz in Euro?"
          : "Your day rate in euros?",
        chips: ["600", "700", "800", "900"],
      },
      {
        text: de ? "Ab wann kannst du starten?" : "When can you start?",
        chips: de
          ? ["Sofort", "In 2 Wochen", "Nächsten Monat"]
          : ["Immediately", "In 2 weeks", "Next month"],
      },
      {
        text: de
          ? "Remote, hybrid oder vor Ort — und wo sitzt du?"
          : "Remote, hybrid or on-site — and where are you based?",
        chips: de
          ? ["Nur remote", "Remote, hybrid möglich", "Auch vor Ort möglich"]
          : ["Remote only", "Remote, hybrid possible", "On-site also possible"],
      },
      {
        text: de
          ? "Letzte Frage: Wie viel deiner Arbeit entsteht mit KI? Das fließt in deinen AI Efficiency Score — Clients sehen daran, wie effizient du mit KI lieferst: Ergebnis pro Token, wenige Schleifen."
          : "Last question: how much of your work is built with AI? It feeds your AI Efficiency Score — clients see from it how efficiently you deliver with AI: result per token, few loops.",
        chips: de
          ? ["Wenig", "Etwa die Hälfte", "Das meiste", "Fast alles"]
          : ["A little", "About half", "Most of it", "Nearly everything"],
      },
    ],
    [de],
  );

  // Startfrage einmalig stellen.
  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    setMessages([{ from: "myulo", text: questions[0].text }]);
  }, [questions]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, busy]);

  // Live-Schätzung aus den bisherigen Antworten (ehrlich: geschätzt).
  const estimate = useMemo(
    () =>
      computeProfileScore({
        skills: answers.skills,
        hasRate: answers.rate.trim() !== "",
        hasStart: answers.start.trim() !== "",
        remoteFlexible: answers.remote !== "Remote only",
        industries: 0,
        verifiedProjects: 0,
        responseRate: 0,
        requestsLast7Days: 0,
        hasPhoto: false,
        hasReferences: false,
      }),
    [answers],
  );

  // Fortschritt: fünf Segmente, eines pro Profilfeld — gefüllt ist,
  // was beantwortet oder aus der Freitext-Antwort erkannt wurde.
  const filledCount = [
    answers.about !== "",
    answers.skills.length > 0,
    answers.rate.trim() !== "",
    answers.start.trim() !== "",
    remoteAnswered,
  ].filter(Boolean).length;
  const progress = done ? 5 : filledCount;

  async function parseAbout(text: string): Promise<Extraction> {
    // Freitext über die vorhandene Auswertung laufen lassen, wenn er
    // lang genug ist; kurze Antworten werten wir lokal aus.
    if (text.trim().length >= 40) {
      try {
        const res = await fetch("/api/profile-parse", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.ok && data.profile) {
          const p = data.profile as AiProfile;
          return {
            skills: p.skills.map((s) => s.name),
            rate: p.rateDay ? String(p.rateDay) : undefined,
            start: p.availability || undefined,
            remote:
              p.remote === "hybrid"
                ? "Remote preferred, hybrid possible"
                : p.remote === "onsite"
                  ? "On-site also possible"
                  : undefined,
            place: p.location || undefined,
          };
        }
      } catch {
        // Lokale Auswertung unten greift trotzdem.
      }
    }
    // Lokale, regelbasierte Auswertung: bekannte Skills im Text finden.
    const known = [
      "React", "TypeScript", "JavaScript", "Next.js", "Node.js", "Vue",
      "Angular", "Python", "PHP", "Java", "Swift", "Kotlin", "UI design",
      "UX design", "Figma", "WordPress", "Shopify", "SQL", "AWS", "Docker",
    ];
    const found = known.filter((k) =>
      text.toLowerCase().includes(k.toLowerCase()),
    );
    const rateMatch = text.match(/(\d{3,4})\s*(?:€|eur)/i);
    return {
      skills: found,
      rate: rateMatch ? rateMatch[1] : undefined,
    };
  }

  /** Nächste Frage ab `from`, deren Antwort noch nicht vorliegt —
   *  erkannte Felder werden übersprungen (questions.length = fertig). */
  function nextQuestion(from: number, a: Answers): number {
    for (let i = from; i < questions.length; i++) {
      if (i === 1 && a.skills.length > 0) continue;
      if (i === 2 && a.rate.trim() !== "") continue;
      if (i === 3 && a.start.trim() !== "") continue;
      return i;
    }
    return questions.length;
  }

  function finish() {
    setStep(questions.length);
    setDone(true);
    setMessages((m) => [
      ...m,
      {
        from: "myulo",
        text: de
          ? "Fertig — dein Profil steht. Oben siehst du deine erste Score-Schätzung; echte Signale (bestätigte Projekte, Antwortverhalten) ersetzen sie Schritt für Schritt. Deine KI-Arbeitsweise ist als erste Angabe im AI Efficiency Score — First-Shot-Rate, Tools und Kontext ergänzt du im Profil."
          : "Done — your profile is ready. At the top you see your first score estimate; real signals (confirmed projects, reply behaviour) replace it step by step. Your AI working style is the first input to your AI Efficiency Score — first-shot rate, tools and context are completed in your profile.",
      },
    ]);
  }

  function advance(next: Answers, from: number, note: string) {
    const idx = nextQuestion(from, next);
    if (idx >= questions.length) {
      finish();
      return;
    }
    setStep(idx);
    setMessages((m) => [...m, { from: "myulo", text: note + questions[idx].text }]);
  }

  async function answer(value: string) {
    const text = value.trim();
    if (!text || busy || done) return;
    setDraft("");
    setMessages((m) => [...m, { from: "user", text }]);
    const current = step;
    if (current === 0) {
      setBusy(true);
      const ex = await parseAbout(text);
      setBusy(false);
      const next: Answers = {
        ...answers,
        about: text,
        skills: ex.skills.length > 0 ? ex.skills : answers.skills,
        rate: ex.rate ?? answers.rate,
        start: ex.start ?? answers.start,
        remote: ex.remote ?? answers.remote,
        place: ex.place ?? answers.place,
      };
      setAnswers(next);
      const note =
        ex.skills.length > 0
          ? de
            ? `Erkannt: ${ex.skills.join(", ")}. `
            : `Detected: ${ex.skills.join(", ")}. `
          : "";
      advance(next, 1, note);
    } else if (current === 1) {
      const skills = text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const next: Answers = {
        ...answers,
        skills: skills.length ? skills : answers.skills,
      };
      setAnswers(next);
      advance(next, 2, "");
    } else if (current === 2) {
      const num = text.replace(/[^0-9]/g, "");
      const next: Answers = { ...answers, rate: num || text };
      setAnswers(next);
      advance(next, 3, "");
    } else if (current === 3) {
      const next: Answers = { ...answers, start: text };
      setAnswers(next);
      advance(next, 4, "");
    } else if (current === 4) {
      const lower = text.toLowerCase();
      const remote = lower.includes("vor ort") || lower.includes("on-site") || lower.includes("onsite")
        ? "On-site also possible"
        : lower.includes("hybrid")
          ? "Remote preferred, hybrid possible"
          : "Remote only";
      const next: Answers = { ...answers, remote, place: text };
      setAnswers(next);
      setRemoteAnswered(true);
      advance(next, 5, "");
    } else if (current === 5) {
      const lower = text.toLowerCase();
      const aiShare: AiShare =
        lower.includes("fast alles") || lower.includes("nearly")
          ? "nearly-all"
          : lower.includes("meiste") || lower.includes("most")
            ? "most"
            : lower.includes("hälfte") || lower.includes("half")
              ? "half"
              : "some";
      setAnswers((a) => ({ ...a, aiShare }));
      finish();
    }
  }

  function save() {
    const profile: ChatProfile = {
      skills: answers.skills.join(", "),
      rate: answers.rate,
      start: answers.start,
      remote: answers.remote,
      industries: "",
      exclusions: "",
    };
    try {
      localStorage.setItem("myulo-profile", JSON.stringify(profile));
    } catch {
      // Speichern ist optional.
    }
    try {
      // KI-Arbeitsweise in denselben Storage wie das Profil-Formular —
      // vorhandene Detail-Angaben bleiben erhalten, nur der Anteil
      // wird aus dem Onboarding übernommen.
      const raw = localStorage.getItem("myulo-ai-usage");
      const prev = raw ? (JSON.parse(raw) as Partial<AiUsage>) : {};
      localStorage.setItem(
        "myulo-ai-usage",
        JSON.stringify({ ...emptyAiUsage, ...prev, aiShare: answers.aiShare }),
      );
    } catch {
      // Speichern ist optional.
    }
    setSavedNote(true);
    onSaved?.(profile);
  }

  const chips = questions[step]?.chips ?? [];

  return (
    <section className="mt-8 card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-md">
          <h2 className="font-display text-xl font-semibold text-ink">
            {de ? "Profil per Chat erstellen" : "Build your profile by chat"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mist">
            {de
              ? "Antworte wie in einer Nachricht — daraus entsteht sofort dein Master-Profil. Die Auswertung läuft regelbasiert, bis die volle KI-Auswertung mit der Beta startet."
              : "Answer like in a message — your master profile appears right away. Evaluation is rule-based until the full AI evaluation starts with the beta."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ScoreRing score={estimate.breakdown.total} size={56} />
          <div>
            <p className="text-sm font-medium text-ink">
              {pickLevel(estimate.level.label, de)}
            </p>
            <span className="mt-0.5 inline-block rounded-full bg-[#b25e09]/15 px-2.5 py-0.5 text-[11px] font-medium text-[#b25e09]">
              {de ? "Geschätzt" : "Estimated"}
            </span>
          </div>
        </div>
      </div>

      {/* Fortschritt: ruhige Segment-Leiste — gefüllt ist, was das
          Profil schon weiß (beantwortet oder erkannt). */}
      <div
        className="mt-5 flex gap-1.5"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={5}
        aria-valuenow={progress}
        aria-label={de ? "Profil-Fortschritt" : "Profile progress"}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
              i < progress ? "bg-ink" : "bg-ink/10"
            }`}
          />
        ))}
      </div>

      <div
        ref={scrollRef}
        className="mt-5 flex max-h-[380px] flex-col gap-2.5 overflow-y-auto pr-1"
      >
        {messages.map((m, i) =>
          m.from === "myulo" ? (
            <div
              key={i}
              className="animate-fade-in max-w-[85%] self-start rounded-2xl rounded-tl-md bg-ink/[0.05] px-4 py-3 text-[15px] leading-relaxed text-ink"
            >
              {m.text}
            </div>
          ) : (
            <div
              key={i}
              className="animate-fade-in max-w-[85%] self-end rounded-2xl rounded-br-md bg-petrol px-4 py-3 text-[15px] leading-relaxed text-white"
            >
              {m.text}
            </div>
          ),
        )}
        {busy && (
          <p className="self-start px-2 text-sm text-fog">
            {de ? "Werte aus …" : "Evaluating …"}
          </p>
        )}
      </div>

      {!done ? (
        <>
          {chips.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => answer(chip)}
                  className="press inline-flex min-h-9 items-center rounded-full bg-ink/[0.05] px-4 py-2 text-sm font-medium text-ink transition hover:bg-ink/10"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              answer(draft);
            }}
            className="mt-4 flex items-center gap-1.5 rounded-[18px] border border-ink/12 bg-panel py-1.5 pr-1.5 pl-4 shadow-[var(--shadow-card)]"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={de ? "Schreib deine Antwort …" : "Write your answer …"}
              aria-label={de ? "Deine Antwort" : "Your answer"}
              maxLength={600}
              enterKeyHint="send"
              className="h-10 min-w-0 flex-1 bg-transparent text-[15px] font-normal text-ink outline-none placeholder:text-fog"
            />
            <button
              type="submit"
              disabled={busy || draft.trim().length === 0}
              aria-label={de ? "Senden" : "Send"}
              className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol text-white transition disabled:opacity-35"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
            </button>
          </form>
        </>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium"
          >
            {de ? "Profil speichern" : "Save profile"}
          </button>
          <Link
            href="/app/matches"
            className="inline-flex min-h-9 items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
          >
            {de ? "Zu deinen Matches" : "See your matches"}
          </Link>
          {savedNote && (
            <span className="text-sm font-medium text-accent">
              {de ? "Gespeichert." : "Saved."}
            </span>
          )}
        </div>
      )}
    </section>
  );
}

function pickLevel(label: { de: string; en: string }, de: boolean): string {
  return de ? label.de : label.en;
}
