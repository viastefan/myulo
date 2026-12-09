"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useLang } from "@/components/Lang";
import { ScoreRing } from "@/components/ScoreRing";
import { computeProfileScore } from "@/lib/score";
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

/**
 * Onboarding wie ein AI-Chat (Masterplan Kap. 17): Die Profil-Erstellung
 * ist ein geführter Chat statt einer Formular-Batterie — eine Frage pro
 * Blase, Antworten in Freitext oder per Schnell-Chip. Aus den Antworten
 * entsteht sofort das Master-Profil (gleicher Storage wie das klassische
 * Formular) plus eine erste Score-SCHÄTZUNG, sichtbar als Ring mit
 * „Geschätzt“-Kennzeichnung, bis echte Signale (Projekte, Antworten)
 * vorliegen. Die Freitext-Antwort wird über /api/profile-parse
 * ausgewertet (regelbasiert, bis der ANTHROPIC_API_KEY gesetzt ist —
 * ehrlich als smarte Auswertung gelabelt, nicht als KI).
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
  const [answers, setAnswers] = useState({
    about: "",
    skills: [] as string[],
    rate: "",
    start: "",
    remote: "Remote only",
    place: "",
  });
  const scrollRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(false);

  const questions: { text: string; chips?: string[] }[] = useMemo(
    () => [
      {
        text: de
          ? "Hi! Wir bauen dein Profil — wie in einem Chat, unter einer Minute. Zuerst: Was machst du beruflich? Ein, zwei Sätze genügen."
          : "Hi! Let's build your profile — like a chat, under a minute. First: what do you do? A sentence or two is enough.",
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

  async function parseAbout(text: string) {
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
          setAnswers((a) => ({
            ...a,
            skills: p.skills.map((s) => s.name),
            rate: p.rateDay ? String(p.rateDay) : a.rate,
            start: p.availability || a.start,
            remote:
              p.remote === "hybrid"
                ? "Remote preferred, hybrid possible"
                : p.remote === "onsite"
                  ? "On-site also possible"
                  : a.remote,
            place: p.location || a.place,
          }));
          return p.skills.map((s) => s.name);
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
    if (found.length > 0) {
      setAnswers((a) => ({ ...a, skills: found }));
    }
    const rateMatch = text.match(/(\d{3,4})\s*(?:€|eur)/i);
    if (rateMatch) {
      setAnswers((a) => ({ ...a, rate: rateMatch[1] }));
    }
    return found;
  }

  async function answer(value: string) {
    const text = value.trim();
    if (!text || busy || done) return;
    setDraft("");
    setMessages((m) => [...m, { from: "user", text }]);
    const current = step;
    if (current === 0) {
      setBusy(true);
      setAnswers((a) => ({ ...a, about: text }));
      const found = await parseAbout(text);
      setBusy(false);
      const note =
        found.length > 0
          ? de
            ? `Erkannt: ${found.join(", ")}. `
            : `Detected: ${found.join(", ")}. `
          : "";
      pushNext(1, note + questions[1].text);
    } else if (current === 1) {
      const skills = text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      setAnswers((a) => ({ ...a, skills: skills.length ? skills : a.skills }));
      pushNext(2, questions[2].text);
    } else if (current === 2) {
      const num = text.replace(/[^0-9]/g, "");
      setAnswers((a) => ({ ...a, rate: num || text }));
      pushNext(3, questions[3].text);
    } else if (current === 3) {
      setAnswers((a) => ({ ...a, start: text }));
      pushNext(4, questions[4].text);
    } else if (current === 4) {
      const lower = text.toLowerCase();
      const remote = lower.includes("vor ort") || lower.includes("on-site") || lower.includes("onsite")
        ? "On-site also possible"
        : lower.includes("hybrid")
          ? "Remote preferred, hybrid possible"
          : "Remote only";
      setAnswers((a) => ({ ...a, remote, place: text }));
      setStep(5);
      setDone(true);
      setMessages((m) => [
        ...m,
        {
          from: "myulo",
          text: de
            ? "Fertig — dein Profil steht. Rechts siehst du deine erste Score-Schätzung; echte Signale (bestätigte Projekte, Antwortverhalten) ersetzen sie Schritt für Schritt."
            : "Done — your profile is ready. On the side you see your first score estimate; real signals (confirmed projects, reply behaviour) replace it step by step.",
        },
      ]);
    }
  }

  function pushNext(nextStep: number, text: string) {
    setStep(nextStep);
    setMessages((m) => [...m, { from: "myulo", text }]);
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
    setSavedNote(true);
    onSaved?.(profile);
  }

  const chips =
    step === 1 && answers.skills.length > 0
      ? [answers.skills.join(", ")]
      : (questions[step]?.chips ?? []);

  return (
    <section className="mt-8 card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-md">
          <h2 className="font-display text-xl font-semibold text-ink">
            {de ? "Profil per Chat erstellen" : "Build your profile by chat"}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-mist">
            {de
              ? "Antworte wie in einer Nachricht — daraus entsteht sofort dein Master-Profil. Smarte Auswertung deiner Antworten (regelbasiert, bis die volle KI-Auswertung mit der Beta startet)."
              : "Answer like in a message — your master profile appears right away. Smart evaluation of your answers (rule-based until the full AI evaluation starts with the beta)."}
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
