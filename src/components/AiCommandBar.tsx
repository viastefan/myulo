"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/Lang";

/**
 * Die KI-Eingabeleiste — Liquid Glass (Umbau 9. Dez. 2026):
 * - Halbtransparentes Glas mit Blur, Lichtkante und Glanz, schwebend
 *   über dem Inhalt — präsent statt wegfallend.
 * - Dünne Schrift (font-light) in Eingabe und Platzhalter.
 * - Mobil volle nutzbare Breite (sichere Ränder); die Leiste ist das
 *   einzige feste Element unten (keine Tab-Bar mehr).
 * - Tastatur-Verhalten: Beim Fokussieren fährt die Leiste per
 *   visualViewport-Messung exakt über die Bildschirmtastatur und
 *   beim Schließen ruhig an ihre Ruheposition zurück (iOS-Safari-
 *   tauglich, da iOS fixed-Elemente bei offener Tastatur sonst
 *   falsch positioniert).
 * Ohne API-Key antwortet serverseitig eine regelbasierte Auswertung
 * der Dashboard-Daten, ehrlich als „Quick answer" gekennzeichnet.
 */
export default function AiCommandBar() {
  const { lang } = useLang();
  const de = lang === "de";
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [source, setSource] = useState<"claude" | "rule-based" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [kbOffset, setKbOffset] = useState(0);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Tastatur-Handling über das Visual Viewport: Die Differenz zwischen
  // Layout-Höhe und sichtbarer Höhe ist die Tastaturhöhe.
  useEffect(() => {
    if (!focused) {
      setKbOffset(0);
      return;
    }
    const vv = window.visualViewport;
    if (!vv) return;
    let raf = 0;
    const update = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const offset = Math.max(
          0,
          window.innerHeight - vv.height - vv.offsetTop,
        );
        // Nur echte Tastaturhöhen übernehmen (kein Scroll-Ruckeln).
        setKbOffset(offset > 80 ? offset : 0);
      });
    };
    update();
    vv.addEventListener("resize", update);
    vv.addEventListener("scroll", update);
    return () => {
      cancelAnimationFrame(raf);
      vv.removeEventListener("resize", update);
      vv.removeEventListener("scroll", update);
    };
  }, [focused]);

  // Startseiten-Hero (ChatGPT-Muster): Die große Eingabe dort ist der
  // zentrale Einstieg — Fokus und Vorschläge landen per Event hier in
  // der echten Leiste (kein zweites Eingabefeld, keine doppelte Logik).
  useEffect(() => {
    const onFocus = () => inputRef.current?.focus();
    const onPrefill = (e: Event) => {
      const text = (e as CustomEvent<string>).detail;
      if (typeof text === "string" && text.length > 0) {
        setPrompt(text);
        inputRef.current?.focus();
      }
    };
    window.addEventListener("myulo:ai-focus", onFocus);
    window.addEventListener("myulo:ai-prefill", onPrefill);
    return () => {
      window.removeEventListener("myulo:ai-focus", onFocus);
      window.removeEventListener("myulo:ai-prefill", onPrefill);
    };
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = prompt.trim();
    if (value.length < 3 || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: value }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        answer?: string;
        source?: "claude" | "rule-based";
        error?: string;
      };
      if (res.ok && data.ok && data.answer) {
        setAnswer(data.answer);
        setSource(data.source ?? null);
        setPrompt("");
      } else {
        setError(
          data.error ??
            (de
              ? "Das hat gerade nicht geklappt. Bitte versuch es noch einmal."
              : "That didn't work just now. Please try again."),
        );
      }
    } catch {
      setError(
        de
          ? "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal."
          : "No connection to the server. Please try again in a moment.",
      );
    } finally {
      setBusy(false);
    }
  }

  const panelOpen = busy || answer !== null || error !== null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:left-60 md:bottom-0"
      style={{
        transform: kbOffset > 0 ? `translateY(-${kbOffset - 10}px)` : undefined,
      }}
    >
      <div className="mx-auto w-full max-w-[60rem] px-4 pb-3 sm:px-8 sm:pb-4">
        {panelOpen && (
          <div className="liquid-glass pointer-events-auto mb-2.5 rounded-[26px] p-4 sm:p-5">
            {busy ? (
              <p className="text-sm font-light text-mist">
                {de
                  ? "Claude schaut sich dein Dashboard an …"
                  : "Claude is looking at your dashboard …"}
              </p>
            ) : error ? (
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm font-light text-error">{error}</p>
                <CloseButton onClick={() => setError(null)} />
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm leading-relaxed font-light whitespace-pre-line text-ink">
                    {answer}
                  </p>
                  {source === "rule-based" && (
                    <p className="mt-2 text-xs font-light text-fog">
                      {de
                        ? "Schnelle Antwort aus deinen Dashboard-Daten — volle Claude-Antworten starten mit der Beta."
                        : "Quick answer from your dashboard data — full Claude answers start with the beta."}
                    </p>
                  )}
                </div>
                <CloseButton
                  onClick={() => {
                    setAnswer(null);
                    setSource(null);
                  }}
                />
              </div>
            )}
          </div>
        )}
        <form
          onSubmit={submit}
          className="liquid-glass pointer-events-auto flex items-center gap-2 rounded-full py-2 pr-2 pl-5"
        >
          <input
            ref={inputRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={de ? "Frag Claude — z. B. „React-Projekte ab 700 € pro Tag“" : "Ask Claude — e.g. “React projects from €700 a day”"}
            aria-label={de ? "Claude fragen" : "Ask Claude"}
            maxLength={500}
            enterKeyHint="send"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-light text-ink outline-none placeholder:font-light placeholder:text-mist/80"
          />
          <button
            type="submit"
            disabled={busy || prompt.trim().length < 3}
            aria-label={de ? "An Claude senden" : "Send to Claude"}
            className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol text-white shadow-[0_6px_16px_-6px_rgba(10,92,99,0.7)] transition disabled:opacity-35"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 19V5" />
              <path d="m5 12 7-7 7 7" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

function CloseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Close answer"
      className="press flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    </button>
  );
}
