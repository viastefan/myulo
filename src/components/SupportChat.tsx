"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/Lang";
import LogoMark from "@/components/LogoMark";
import type { Lang } from "@/lib/i18n";

/**
 * Support-Chat (Ausbau Paket 2, Nutzer-Vorgabe 9. Dez. 2026): Der
 * Button war viel zu klein und ohne Status — jetzt eine große,
 * hochwertige Pille mit Marken-Kachel, GRÜNEM Verfügbarkeits-Punkt
 * und „Jetzt verfügbar". Das Fenster ist breiter, mit Status-Zeile
 * im Kopf, einer Begrüßungs-Nachricht, ordentlichem Verlauf und
 * ausgebauter Eingabefläche. Der Avatar ist die lokale Marken-
 * Kachel (LogoMark) — kein externes Foto (Broken-Image-Risiko).
 */

/** Apple-Grün für den Verfügbarkeits-Status — der einzige bewusst
 *  grüne Punkt der Website (Status, keine Fläche, kein Button). */
const AVAILABLE_GREEN = "#34c759";

function AvailabilityDot({
  size = 9,
  pulse = false,
}: {
  size?: number;
  /** Puls nur im geöffneten Panel — auf dem Button steht der Punkt ruhiger. */
  pulse?: boolean;
}) {
  return (
    <span
      className="relative inline-flex shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {pulse && (
        <span
          className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60"
          style={{ background: AVAILABLE_GREEN }}
        />
      )}
      <span
        className="relative inline-flex rounded-full"
        style={{ width: size, height: size, background: AVAILABLE_GREEN }}
      />
    </span>
  );
}

function faqsFor(lang: Lang) {
  if (lang === "de") {
    return [
      {
        q: "Was ist Myulo?",
        a: "Myulo sammelt die Projekte aller großen Freelancer-Plattformen in einer Ansicht, bewertet sie gegen dein Profil und schreibt die Bewerbung gleich mit. Der Agent bewirbt sich innerhalb deiner Leitplanken — Mindest-Score und Tageslimit.",
      },
      {
        q: "Was kostet es?",
        a: "Free ist für immer kostenlos (1 Plattform). Basic kostet 29 € im Monat für jede Plattform inklusive Bewerbungsentwürfen, Pro 59 € mit priorisierten Matches. Monatlich kündbar.",
      },
      {
        q: "Wie funktioniert die Verbindung?",
        a: "Du richtest deine normalen Projekt-Alerts auf deinen Plattformen ein (z. B. GULP, freelancermap, Malt) und leitest sie an deine persönliche Myulo-Adresse weiter. Kein Scraping, kein Passwort bei uns — deine Konten bleiben sicher.",
      },
      {
        q: "Wann geht es los?",
        a: "Myulo ist noch nicht gestartet. Die Warteliste ist offen — wir schreiben dir, sobald die Beta startet.",
      },
    ];
  }
  return [
    {
      q: "What is Myulo?",
      a: "Myulo collects the projects of all major freelancer platforms in one view, scores them against your profile and writes the application along with them. The agent applies inside the guardrails you set — minimum score and daily limit.",
    },
    {
      q: "What does it cost?",
      a: "Free is free forever (1 platform). Basic is €29 a month for every platform including application drafts, Pro is €59 with prioritised matches. Cancel monthly.",
    },
    {
      q: "How does the connection work?",
      a: "You set up your normal project alerts on your platforms (e.g. GULP, freelancermap, Malt) and forward them to your personal Myulo address. No scraping, no password with us — your accounts stay safe.",
    },
    {
      q: "When does it start?",
      a: "Myulo hasn't launched yet. The waitlist is open — we'll email you as soon as the beta starts.",
    },
  ];
}

type ChatMessage = { from: "user" | "support"; text: string };

export default function SupportChat() {
  const { lang } = useLang();
  const de = lang === "de";
  const faqs = faqsFor(lang);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  /* Textarea grows with the text (up to ~5 lines), then scrolls. */
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 132)}px`;
  }, [draft, open]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  function send() {
    const text = draft.trim();
    if (!text) return;
    setMessages((prev) => [
      ...prev,
      { from: "user", text },
      {
        from: "support",
        text: de
          ? "Danke für deine Nachricht — wir haben sie notiert und melden uns per E-Mail. Für Dringendes schreib an stefandirnberger@viawen.com."
          : "Thanks for your message — we've noted it and will get back to you by email. For anything urgent, write to stefandirnberger@viawen.com.",
      },
    ]);
    setDraft("");
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 hidden flex-col items-end gap-3 sm:right-6 sm:bottom-6 sm:flex">
      {open && (
        <div className="animate-pop-in flex max-h-[min(660px,84vh)] w-[min(94vw,384px)] flex-col overflow-hidden rounded-[24px] bg-panel-2 shadow-[0_28px_56px_-20px_rgba(0,0,0,0.4)] ring-1 ring-ink/10">
          {/* Kopf: Marke, Name und Verfügbarkeits-Status */}
          <div className="flex shrink-0 items-center justify-between border-b border-ink/8 px-5 py-4">
            <div className="flex items-center gap-3">
              <span className="relative shrink-0">
                <LogoMark className="h-11 w-11" />
                <span className="absolute -right-0.5 -bottom-0.5 flex rounded-full bg-panel-2 p-[2px]">
                  <AvailabilityDot size={8} pulse />
                </span>
              </span>
              <div>
                <p className="font-display text-base font-medium text-ink">
                  {de ? "Myulo Support" : "Myulo support"}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-fog">
                  <AvailabilityDot size={7} />
                  {de
                    ? "Jetzt verfügbar — Antwort meist am selben Tag."
                    : "Available now — replies usually the same day."}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close support chat"
              className="rounded-full p-1.5 text-mist transition hover:bg-ink/8 hover:text-ink"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
              >
                <path d="M5 5 L 19 19 M19 5 L 5 19" />
              </svg>
            </button>
          </div>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-5">
            {/* Begrüßung als Support-Nachricht — der Verlauf beginnt nie leer */}
            <div className="flex max-w-[88%] items-start gap-2.5 pt-4">
              <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />
              <div className="rounded-2xl rounded-tl-md bg-ink/6 px-4 py-2.5 text-sm leading-relaxed text-ink ring-1 ring-ink/8">
                {de
                  ? "Hallo — wie können wir helfen? Die häufigsten Fragen stehen direkt hier, oder schreib uns unten deine Nachricht."
                  : "Hi — how can we help? The most common questions are right here, or write us your message below."}
              </div>
            </div>

            <div className="gap-1.5 pt-2">
              {faqs.map((f, i) => (
                <div key={f.q} className="py-1.5">
                  <button
                    type="button"
                    onClick={() => setActive(active === i ? null : i)}
                    className="flex w-full items-center justify-between gap-3 py-2 text-left"
                  >
                    <span
                      className={`text-sm font-medium transition ${
                        active === i ? "text-ink" : "text-mist hover:text-ink"
                      }`}
                    >
                      {f.q}
                    </span>
                    <span
                      className={`text-fog transition-transform duration-300 ${
                        active === i ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                  {active === i && (
                    <p className="animate-fade-in pr-4 pb-3 text-sm leading-relaxed text-mist">
                      {f.a}
                    </p>
                  )}
                </div>
              ))}
            </div>

            {messages.length > 0 && (
              <div className="flex flex-col gap-3 py-4">
                {messages.map((m, i) =>
                  m.from === "user" ? (
                    <div
                      key={i}
                      className="animate-fade-in max-w-[85%] self-end rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm leading-relaxed text-night"
                    >
                      {m.text}
                    </div>
                  ) : (
                    <div key={i} className="animate-fade-in flex max-w-[88%] items-start gap-2.5 self-start">
                      <LogoMark className="mt-0.5 h-7 w-7 shrink-0" />
                      <div className="rounded-2xl rounded-tl-md bg-ink/6 px-4 py-2.5 text-sm leading-relaxed text-ink ring-1 ring-ink/8">
                        {m.text}
                      </div>
                    </div>
                  ),
                )}
              </div>
            )}
          </div>

          {/* Eingabe: wachsendes Textfeld + Sende-Knopf, ruhige Fläche */}
          <div className="shrink-0 border-t border-ink/8 px-4 py-3.5">
            <div className="flex items-end gap-2">
              <textarea
                ref={areaRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
                rows={1}
                placeholder={de ? "Schreib deine Nachricht …" : "Write your message …"}
                aria-label={de ? "Deine Nachricht an den Support" : "Your message to support"}
                className="max-h-[132px] min-h-11 min-w-0 flex-1 resize-none rounded-2xl bg-ink/5 px-4 py-3 text-sm leading-relaxed text-ink ring-1 ring-ink/10 outline-none placeholder:text-fog focus:ring-ink/35"
              />
              <button
                type="button"
                onClick={send}
                disabled={!draft.trim()}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-night transition hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-35"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-[19px] w-[19px]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 19V5m0 0l-6 6m6-6l6 6" />
                </svg>
              </button>
            </div>
            <p className="mt-2.5 px-1 text-xs leading-relaxed text-fog">
              {de ? "Oder schreib uns direkt: " : "Or email us directly: "}
              <a
                href="mailto:stefandirnberger@viawen.com"
                className="font-medium text-mist underline decoration-ink/40 underline-offset-4 transition hover:decoration-ink"
              >
                stefandirnberger@viawen.com
              </a>
            </p>
          </div>
        </div>
      )}

      {/* Button: groß und hochwertig — Marke, „Support" und der
          Verfügbarkeits-Status mit grünem Punkt in einer Pille. */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Close support chat" : "Open support chat"}
        aria-expanded={open}
        className="flex min-h-12 items-center gap-3 rounded-full bg-panel py-2 pr-5 pl-2 shadow-[0_14px_30px_-12px_rgba(0,0,0,0.4)] ring-1 ring-ink/10 transition hover:ring-ink/20"
      >
        <LogoMark className="h-8 w-8 shrink-0" />
        <span className="flex flex-col items-start gap-0.5 leading-none">
          <span className="text-[13.5px] font-medium text-ink">Support</span>
          <span className="flex items-center gap-1.5 text-[11px] font-medium text-fog">
            <AvailabilityDot size={7} />
            {de ? "Jetzt verfügbar" : "Available now"}
          </span>
        </span>
      </button>
    </div>
  );
}
