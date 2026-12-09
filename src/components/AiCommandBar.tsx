"use client";

import { useState } from "react";

/**
 * Die flache KI-Eingabeleiste am unteren Rand des Dashboards:
 * eine schlanke Zeile — der Nutzer sagt, was er braucht, Claude
 * antwortet im Panel darüber. Ohne API-Key antwortet serverseitig
 * eine regelbasierte Auswertung der Dashboard-Daten; die Antwort
 * ist dann ehrlich als „Quick answer" gekennzeichnet.
 */
export default function AiCommandBar() {
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [source, setSource] = useState<"claude" | "rule-based" | null>(null);
  const [error, setError] = useState<string | null>(null);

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
        setError(data.error ?? "That didn't work just now. Please try again.");
      }
    } catch {
      setError("No connection to the server. Please try again in a moment.");
    } finally {
      setBusy(false);
    }
  }

  const panelOpen = busy || answer !== null || error !== null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:left-60">
      <div className="mx-auto w-full max-w-[60rem] px-5 pb-4 sm:px-8">
        {panelOpen && (
          <div className="card-shadow pointer-events-auto mb-2 rounded-[20px] bg-panel p-4 ring-1 ring-ink/10 sm:p-5">
            {busy ? (
              <p className="text-sm text-mist">Claude is looking at your dashboard …</p>
            ) : error ? (
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm text-error">{error}</p>
                <CloseButton
                  onClick={() => setError(null)}
                />
              </div>
            ) : (
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm leading-relaxed whitespace-pre-line text-ink">
                    {answer}
                  </p>
                  {source === "rule-based" && (
                    <p className="mt-2 text-xs text-fog">
                      Quick answer from your dashboard data — full Claude
                      answers start with the beta.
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
          className="card-shadow pointer-events-auto flex items-center gap-2 rounded-full bg-panel py-1.5 pr-1.5 pl-5 ring-1 ring-ink/10"
        >
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask Claude — e.g. “React projects from €700 a day”"
            aria-label="Ask Claude"
            maxLength={500}
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-fog"
          />
          <button
            type="submit"
            disabled={busy || prompt.trim().length < 3}
            aria-label="Send to Claude"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-night transition enabled:hover:opacity-85 disabled:opacity-35"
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
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink"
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
