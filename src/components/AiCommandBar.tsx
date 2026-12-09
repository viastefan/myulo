"use client";

import { useEffect, useRef, useState } from "react";
import { useLang } from "@/components/Lang";
import { useChat } from "@/components/chat/ChatProvider";

/**
 * Die Chat-Eingabe — GANZ NORMAL und schlank (Orchestration-Umbau):
 * eine ruhige Composer-Zeile in normaler Höhe, normalem Radius und
 * klarer Border — kein Glas, kein Glow. Sie ist das einzige feste
 * Element unten. Absenden schickt die Nachricht in den App-Chat
 * (ChatProvider): Wer auf einer anderen Seite schreibt, landet per
 * Navigation direkt im Chat auf /app, wo die Antwort im Verlauf steht.
 * Tastatur-Verhalten: Beim Fokussieren fährt die Leiste per
 * visualViewport-Messung exakt über die Bildschirmtastatur (iOS).
 */
export default function AiCommandBar() {
  const { lang } = useLang();
  const de = lang === "de";
  const { send, busy } = useChat();
  const [prompt, setPrompt] = useState("");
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

  // Fokus-/Prefill-Events (z. B. aus dem Onboarding): landen hier in
  // der einen echten Eingabe — kein zweites Eingabefeld irgendwo.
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

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const value = prompt.trim();
    if (value.length < 3 || busy) return;
    send(value);
    setPrompt("");
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-[calc(8px+env(safe-area-inset-bottom))] z-40 transition-transform duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:left-60 md:bottom-2"
      style={{
        transform: kbOffset > 0 ? `translateY(-${kbOffset - 8}px)` : undefined,
      }}
    >
      <div className="mx-auto w-full max-w-3xl px-5 sm:px-8">
        <form
          onSubmit={submit}
          className="pointer-events-auto flex items-center gap-1.5 rounded-[18px] border border-ink/12 bg-panel py-1.5 pr-1.5 pl-4 shadow-[var(--shadow-card)]"
        >
          <input
            ref={inputRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={
              de
                ? "Frag Claude — z. B. „React-Projekte ab 700 € pro Tag“"
                : "Ask Claude — e.g. “React projects from €700 a day”"
            }
            aria-label={de ? "Claude fragen" : "Ask Claude"}
            maxLength={500}
            enterKeyHint="send"
            className="h-10 min-w-0 flex-1 bg-transparent text-[15px] font-normal text-ink outline-none placeholder:text-fog"
          />
          <button
            type="submit"
            disabled={busy || prompt.trim().length < 3}
            aria-label={de ? "An Claude senden" : "Send to Claude"}
            className="press flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-petrol text-white transition disabled:opacity-35"
          >
            {busy ? (
              <span className="flex items-center gap-1" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="thinking-dot h-1.5 w-1.5 rounded-full bg-current"
                    style={{ animationDelay: `${i * 0.18}s` }}
                  />
                ))}
              </span>
            ) : (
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
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
