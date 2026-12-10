"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/Lang";
import { ScoreRing } from "@/components/ScoreRing";
import {
  CATEGORIES,
  categoryForSkills,
  categoryLabel,
  type CategoryKey,
} from "@/lib/categories";
import { freelancerPool, type PoolFreelancer } from "@/lib/freelancers";
import { flowOrder, scoreFreelancerForJob } from "@/lib/score";
import { computeAiEfficiency } from "@/lib/ai-efficiency";
import { AiEfficiencyBadge } from "@/components/AiEfficiency";

/**
 * Client-Chat-Einstieg (Phase-2-Kern, Ausbau-Stufe C) mit KI-Briefing
 * (Stufe E, Masterplan Kap. 9.6): Bedarf in einem Satz beschreiben →
 * 4 kurze Rückfragen (Kategorie, Budget, Start/Ort, Dauer) → Myulo
 * erstellt ein STRUKTURIERTES BRIEFING (Aufgabe, Skills, Budget-
 * Korridor, Start, Dauer) statt eines Formulars. Das Briefing wird
 * zum Direkt-Posting und zum Matching-Brief an passende Freelancer
 * (Direkt-Anfrage per Knopfdruck, landet wie eine umgekehrte
 * Bewerbung im Postfach des Freelancers). Regelbasiert und ehrlich
 * beschriftet, solange kein ANTHROPIC_API_KEY gesetzt ist.
 */

type Bubble = { from: "myulo" | "user"; text: string };
type Step = 0 | 1 | 2 | 3 | 4 | 5;

const POOL_SKILLS = Array.from(
  new Set(freelancerPool.flatMap((f) => f.skills)),
);

function skillsFromText(text: string): string[] {
  const lower = text.toLowerCase();
  return POOL_SKILLS.filter((s) => lower.includes(s.toLowerCase()));
}

function skillsForCategory(cat: CategoryKey, detected: string[]): string[] {
  if (detected.length > 0) return detected;
  const entry = CATEGORIES.find((c) => c.key === cat);
  if (!entry) return [];
  return POOL_SKILLS.filter((s) =>
    entry.keywords.some((k) => s.toLowerCase().includes(k)),
  ).slice(0, 4);
}

export default function ClientChat() {
  const { lang } = useLang();
  const de = lang === "de";
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const [step, setStep] = useState<Step>(0);
  const [input, setInput] = useState("");
  const [need, setNeed] = useState("");
  const [category, setCategory] = useState<CategoryKey>("web");
  const [budgetMax, setBudgetMax] = useState(900);
  const [startLabel, setStartLabel] = useState("");
  const [remote, setRemote] = useState("Remote");
  const [duration, setDuration] = useState("");
  const [quick, setQuick] = useState(false);
  const [sentTo, setSentTo] = useState<Record<string, boolean>>({});
  const [sendError, setSendError] = useState("");
  const [posted, setPosted] = useState(false);
  const [posting, setPosting] = useState(false);
  const [postError, setPostError] = useState("");
  const [bulkSending, setBulkSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const questions: string[] = de
    ? [
        "Was brauchst du? Ein Satz genügt — zum Beispiel: „Ich brauche jemanden, der unsere Website neu baut.“",
        "In welche Kategorie fällt das?",
        "Was ist dein Budget pro Tag?",
        "Wann soll es losgehen — und remote oder vor Ort?",
        "Wie lange läuft das ungefähr?",
      ]
    : [
        "What do you need? One sentence is enough — for example: “I need someone to rebuild our website.”",
        "Which category does that fall into?",
        "What is your budget per day?",
        "When should it start — and remote or on-site?",
        "Roughly how long will it run?",
      ];

  useEffect(() => {
    setBubbles([{ from: "myulo", text: questions[0] }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [de]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [bubbles, step]);

  function ask(next: Step, userText: string) {
    setBubbles((b) => [
      ...b,
      { from: "user", text: userText },
      ...(next <= 4
        ? [{ from: "myulo" as const, text: questions[next] }]
        : []),
    ]);
    setStep(next);
  }

  function submitNeed() {
    const text = input.trim();
    if (text.length < 10) return;
    setNeed(text);
    setCategory(categoryForSkills([text]));
    setInput("");
    ask(1, text);
  }

  const results = useMemo(() => {
    if (step !== 5) return [];
    const skills = skillsForCategory(category, skillsFromText(need));
    const job = {
      skills,
      budgetMin: Math.round(budgetMax * 0.6),
      budgetMax,
      remote,
      duration,
    };
    const scored = freelancerPool.map((f) => ({
      freelancer: f,
      breakdown: scoreFreelancerForJob(job, f),
      efficiency: computeAiEfficiency(f.aiUsage),
      flowRequests: f.requestsLast7Days,
      score: 0,
    }));
    for (const s of scored) s.score = s.breakdown.total;
    return flowOrder(scored).filter((s) => s.breakdown.total >= 25);
  }, [step, category, need, budgetMax, remote, duration]);

  /** Das strukturierte Briefing (Stufe E): aus den Chat-Antworten
   *  regelbasiert zusammengesetzt — Aufgabe, Skills, Budget-Korridor,
   *  Start, Ort, Dauer. Es ist Posting-Text und Matching-Brief in einem. */
  const briefing = useMemo(() => {
    if (step !== 5) return null;
    const skills = skillsForCategory(category, skillsFromText(need));
    const budgetMin = Math.round(budgetMax * 0.6);
    const catLabel = de
      ? categoryLabel(category).de
      : categoryLabel(category).en;
    const title =
      need.length > 72 ? `${need.slice(0, 69).trimEnd()} …` : need;
    const lines = de
      ? [
          `Aufgabe: ${need}`,
          `Kategorie: ${catLabel}`,
          `Skills: ${skills.join(", ") || "—"}`,
          `Budget: €${budgetMin}–${budgetMax} / Tag`,
          `Start: ${startLabel || "Flexibel"}`,
          `Ort: ${remote}`,
          `Dauer: ${duration || "—"}`,
        ]
      : [
          `Task: ${need}`,
          `Category: ${catLabel}`,
          `Skills: ${skills.join(", ") || "—"}`,
          `Budget: €${budgetMin}–${budgetMax} / day`,
          `Start: ${startLabel || "Flexible"}`,
          `Location: ${remote}`,
          `Duration: ${duration || "—"}`,
        ];
    return {
      title,
      skills,
      budgetMin,
      budgetMax,
      catLabel,
      text: lines.join("\n"),
      rows: [
        { label: de ? "Aufgabe" : "Task", value: need },
        { label: de ? "Kategorie" : "Category", value: catLabel },
        { label: "Skills", value: skills.join(", ") || "—" },
        {
          label: de ? "Budget-Korridor" : "Budget range",
          value: `€${budgetMin}–${budgetMax} ${de ? "/ Tag" : "/ day"}`,
        },
        { label: "Start", value: startLabel || (de ? "Flexibel" : "Flexible") },
        { label: de ? "Ort" : "Location", value: remote },
        { label: de ? "Dauer" : "Duration", value: duration || "—" },
      ],
    };
  }, [step, category, need, budgetMax, remote, startLabel, duration, de]);

  /** Briefing als Direkt-Posting veröffentlichen (Stufe E). */
  async function postBriefing() {
    if (!briefing || posting || posted) return;
    setPosting(true);
    setPostError("");
    try {
      const res = await fetch("/api/market/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title: briefing.title,
          description: briefing.text,
          budgetMin: briefing.budgetMin,
          budgetMax: briefing.budgetMax,
          duration,
          remote,
          category: quick ? "quick" : "project",
          field: category,
          skills: briefing.skills.join(", "),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      setPosted(true);
    } catch (err) {
      setPostError(
        err instanceof Error
          ? err.message
          : de
            ? "Posten fehlgeschlagen."
            : "Posting failed.",
      );
    } finally {
      setPosting(false);
    }
  }

  async function sendRequest(f: PoolFreelancer): Promise<boolean> {
    setSendError("");
    try {
      const res = await fetch("/api/market/requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          freelancerEmail: f.email,
          freelancerName: f.name,
          need: briefing?.text ?? need,
          briefing: true,
          category,
          budgetMax,
          start: startLabel,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        setSendError(
          res.status === 403
            ? de
              ? "Direkt-Anfragen senden Clients — melde dich mit einem Client-Konto an (Demo: client@myulo.de)."
              : "Direct requests are sent by clients — sign in with a client account (demo: client@myulo.de)."
            : (data.error ?? "Error"),
        );
        return false;
      }
      setSentTo((s) => ({ ...s, [f.id]: true }));
      return true;
    } catch {
      setSendError(de ? "Senden fehlgeschlagen." : "Sending failed.");
      return false;
    }
  }

  /** Matching-Brief: das Briefing an die drei bestpassenden,
   *  noch nicht angeschriebenen Freelancer senden (Stufe E). */
  async function sendToTop3() {
    if (bulkSending) return;
    setBulkSending(true);
    const targets = results
      .filter((r) => !sentTo[r.freelancer.id])
      .slice(0, 3);
    for (const r of targets) {
      await sendRequest(r.freelancer);
    }
    setBulkSending(false);
  }

  const budgetChips = [
    { label: de ? "bis €300" : "up to €300", value: 300 },
    { label: "€300–600", value: 600 },
    { label: "€600–900", value: 900 },
    { label: de ? "über €900" : "over €900", value: 1500 },
  ];
  const startChips = de
    ? [
        { label: "Remote, sofort", remote: "Remote", start: "Sofort" },
        { label: "Remote, diese Woche", remote: "Remote", start: "Diese Woche" },
        { label: "Vor Ort", remote: "On-site", start: "Flexibel" },
        { label: "Flexibel", remote: "Remote", start: "Flexibel" },
      ]
    : [
        { label: "Remote, right away", remote: "Remote", start: "Right away" },
        { label: "Remote, this week", remote: "Remote", start: "This week" },
        { label: "On-site", remote: "On-site", start: "Flexible" },
        { label: "Flexible", remote: "Remote", start: "Flexible" },
      ];
  const durationChips = de
    ? [
        { label: "Quick Job · 1–2 Tage", duration: "1–2 Tage", quick: true },
        { label: "1–2 Wochen", duration: "1–2 Wochen", quick: false },
        { label: "1–3 Monate", duration: "1–3 Monate", quick: false },
        { label: "Länger / laufend", duration: "Länger / laufend", quick: false },
      ]
    : [
        { label: "Quick job · 1–2 days", duration: "1–2 days", quick: true },
        { label: "1–2 weeks", duration: "1–2 weeks", quick: false },
        { label: "1–3 months", duration: "1–3 months", quick: false },
        { label: "Longer / ongoing", duration: "Longer / ongoing", quick: false },
      ];

  return (
    <section className="card p-5 sm:p-7">
      <h2 className="font-display text-lg font-semibold text-ink">
        {de ? "Per Chat zum passenden Freelancer" : "Find your freelancer by chat"}
      </h2>
      <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-mist">
        {de
          ? "Beschreibe deinen Bedarf in einem Satz — Myulo fragt kurz nach, erstellt daraus ein strukturiertes Briefing und zeigt dir sofort verfügbare Freelancer mit Score. Das Briefing postest du als Projekt oder sendest es direkt an die Besten. Regelbasierte Auswertung, bis die volle KI-Auswertung mit der Beta startet."
          : "Describe your need in one sentence — Myulo asks a few short questions, turns it into a structured briefing and shows you immediately available freelancers with a score. Post the briefing as a project or send it straight to the best matches. Rule-based evaluation until the full AI evaluation starts with the beta."}
      </p>

      <div ref={scrollRef} className="mt-5 max-h-[380px] space-y-3 overflow-y-auto pr-1">
        {bubbles.map((b, i) => (
          <div key={i} className={b.from === "user" ? "flex justify-end" : "flex justify-start"}>
            <p
              className={
                b.from === "user"
                  ? "max-w-[85%] rounded-3xl rounded-br-lg bg-petrol px-4 py-2.5 text-[15px] leading-relaxed text-white"
                  : "max-w-[85%] rounded-3xl rounded-bl-lg bg-ink/[0.05] px-4 py-2.5 text-[15px] leading-relaxed text-ink"
              }
            >
              {b.text}
            </p>
          </div>
        ))}

        {step === 5 && briefing && (
          <div className="space-y-3 pt-1">
            {/* Das strukturierte Briefing (Stufe E) */}
            <article className="rounded-2xl bg-night p-4 sm:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-[15px] font-semibold text-ink">
                  {de ? "Dein Briefing" : "Your briefing"}
                </h3>
                <span className="rounded-full bg-petrol/10 px-2.5 py-1 text-xs font-semibold text-petrol">
                  {de ? "Strukturiert · regelbasiert" : "Structured · rule-based"}
                </span>
              </div>
              <dl className="mt-3 space-y-1.5">
                {briefing.rows.map((row) => (
                  <div key={row.label} className="flex gap-3 text-sm">
                    <dt className="w-28 shrink-0 font-medium text-fog">
                      {row.label}
                    </dt>
                    <dd className="min-w-0 flex-1 font-medium text-ink">
                      {row.value}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-3 text-[13px] leading-relaxed text-fog">
                {de
                  ? "Aus deinen Angaben strukturiert — ehrlich: noch regelbasiert, bis die KI-Auswertung mit dem Schlüssel startet."
                  : "Structured from your answers — honestly: still rule-based until the AI evaluation starts with the key."}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={posting || posted}
                  onClick={postBriefing}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-semibold text-night transition hover:bg-ink/85 disabled:opacity-55"
                >
                  {posted
                    ? de ? "Als Projekt gepostet ✓" : "Posted as a project ✓"
                    : posting
                      ? de ? "Wird gepostet …" : "Posting …"
                      : de ? "Als Projekt posten" : "Post as a project"}
                </button>
                <button
                  type="button"
                  disabled={bulkSending || results.length === 0}
                  onClick={sendToTop3}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-petrol px-5 text-sm font-semibold text-white transition hover:bg-petrol/90 disabled:opacity-50"
                >
                  {bulkSending
                    ? de ? "Wird gesendet …" : "Sending …"
                    : de ? "Briefing an die Top 3 senden" : "Send briefing to the top 3"}
                </button>
              </div>
              {posted && (
                <p className="mt-3 text-sm text-mist">
                  {de
                    ? "Dein Projekt ist live — alle Freelancer sehen es in ihren Matches. "
                    : "Your project is live — every freelancer sees it in their matches. "}
                  <a href="/app/postings" className="font-semibold text-petrol underline underline-offset-2">
                    {de ? "Zu deinen Postings" : "View your postings"}
                  </a>
                </p>
              )}
              {postError && (
                <p className="mt-3 text-sm text-error" role="alert">{postError}</p>
              )}
            </article>

            <p className="pt-1 font-display text-[15px] font-semibold text-ink">
              {de ? "Passende Freelancer für dein Briefing" : "Freelancers matching your briefing"}
            </p>
            {results.length === 0 && (
              <p className="rounded-2xl bg-ink/[0.04] px-4 py-3 text-[15px] text-ink/70">
                {de
                  ? "Noch keine ausreichend passende Profile für diesen Bedarf — poste das Briefing oben als Projekt, dann sehen es alle Freelancer."
                  : "No profiles match this need well enough yet — post the briefing above as a project and every freelancer will see it."}
              </p>
            )}
            {results.map(({ freelancer: f, breakdown, efficiency }) => (
              <article key={f.id} className="rounded-2xl bg-night p-4">
                <div className="flex items-start gap-4">
                  <div className="flex shrink-0 flex-col items-center gap-1.5">
                    <ScoreRing score={breakdown.total} />
                    <AiEfficiencyBadge total={efficiency.total} compact />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[15px] font-semibold text-ink">
                      {f.name}
                      <span className="ml-2 text-sm font-normal text-fog">
                        {de ? f.role.de : f.role.en}
                      </span>
                    </p>
                    <p className="mt-0.5 text-sm text-mist">
                      {f.place} · €{f.rateDay}
                      {de ? " / Tag" : " / day"} ·{" "}
                      {f.availableFrom === "now"
                        ? de ? "sofort verfügbar" : "available now"
                        : de ? "ab nächster Woche" : "from next week"}
                    </p>
                    <p className="mt-0.5 text-sm text-mist">
                      {f.verifiedProjects}{" "}
                      {de ? "verifizierte Projekte" : "verified projects"} ·{" "}
                      {Math.round(f.responseRate * 100)} %{" "}
                      {de ? "Antwortquote" : "response rate"}
                    </p>
                    <p className="mt-0.5 text-sm text-mist">
                      {de ? "KI-Effizienz" : "AI efficiency"}:{" "}
                      <span className="font-medium text-ink">
                        {efficiency.total}
                      </span>{" "}
                      {de
                        ? "— Ergebnis pro Token, wenige Schleifen (Schätzung v1)"
                        : "— result per token, few loops (v1 estimate)"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={sentTo[f.id]}
                  onClick={() => sendRequest(f)}
                  className="mt-3 inline-flex min-h-[40px] w-full items-center justify-center rounded-full bg-ink px-4 text-sm font-semibold text-night transition hover:bg-ink/85 disabled:opacity-55"
                >
                  {sentTo[f.id]
                    ? de ? "Anfrage gesendet ✓" : "Request sent ✓"
                    : de ? `${f.name.split(" ")[0]} direkt anfragen` : `Request ${f.name.split(" ")[0]} directly`}
                </button>
              </article>
            ))}
            {sendError && (
              <p className="text-sm text-error" role="alert">{sendError}</p>
            )}
            <p className="text-[13px] leading-relaxed text-fog">
              {de
                ? "Reihenfolge: Score zuerst — unter Gleichauf-Liegenden verteilt der konstante Flow fair. Die Anfrage landet direkt im Postfach des Freelancers."
                : "Order: score first — among equals, the constant flow shares fairly. The request lands directly in the freelancer's inbox."}
            </p>
          </div>
        )}
      </div>

      {step === 0 && (
        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => { e.preventDefault(); submitNeed(); }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={de ? "Dein Bedarf in einem Satz …" : "Your need in one sentence …"}
            className="min-h-[48px] flex-1 rounded-full bg-ink/[0.04] px-5 text-[15px] text-ink outline-none placeholder:text-ink/40 focus:ring-2 focus:ring-petrol/40"
          />
          <button
            type="submit"
            className="inline-flex min-h-[48px] items-center rounded-full bg-petrol px-5 text-[15px] font-semibold text-white transition hover:bg-petrol/90"
          >
            {de ? "Senden" : "Send"}
          </button>
        </form>
      )}

      {step === 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => { setCategory(c.key); ask(2, de ? categoryLabel(c.key).de : categoryLabel(c.key).en); }}
              className={
                c.key === category
                  ? "min-h-[40px] rounded-full bg-petrol px-4 text-sm font-semibold text-white"
                  : "min-h-[40px] rounded-full bg-ink/[0.05] px-4 text-sm font-medium text-ink transition hover:bg-ink/[0.09]"
              }
            >
              {de ? c.label.de : c.label.en}
            </button>
          ))}
        </div>
      )}

      {step === 2 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {budgetChips.map((chip) => (
            <button
              key={chip.value}
              type="button"
              onClick={() => { setBudgetMax(chip.value); ask(3, chip.label); }}
              className="min-h-[40px] rounded-full bg-ink/[0.05] px-4 text-sm font-medium text-ink transition hover:bg-ink/[0.09]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {step === 3 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {startChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => { setRemote(chip.remote); setStartLabel(chip.start); ask(4, chip.label); }}
              className="min-h-[40px] rounded-full bg-ink/[0.05] px-4 text-sm font-medium text-ink transition hover:bg-ink/[0.09]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}

      {step === 4 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {durationChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => { setDuration(chip.duration); setQuick(chip.quick); ask(5, chip.label); }}
              className="min-h-[40px] rounded-full bg-ink/[0.05] px-4 text-sm font-medium text-ink transition hover:bg-ink/[0.09]"
            >
              {chip.label}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
