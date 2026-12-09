"use client";

import { useState } from "react";
import type { AgentSettings as Settings } from "@/lib/agent";

export type CorePlatform = { id: string; name: string; logo: string };

/**
 * Steuerung des Agenten: Master-Schalter, Leitplanken (Mindest-Score,
 * Tageslimit, Modus) und die Sitzungs-Verbindung je Kernplattform.
 * Alles wird echt gespeichert (POST /api/agent, Blob pro Nutzer).
 */
export default function AgentSettings({
  initial,
  corePlatforms,
}: {
  initial: Settings;
  corePlatforms: CorePlatform[];
}) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [minScore, setMinScore] = useState(initial.minScore);
  const [dailyLimit, setDailyLimit] = useState(initial.dailyLimit);
  const [mode, setMode] = useState(initial.mode);
  const [sessions, setSessions] = useState<Record<string, boolean>>(
    initial.sessions,
  );
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">(
    "idle",
  );

  async function save() {
    setState("saving");
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ enabled, minScore, dailyLimit, mode, sessions }),
      });
      const data = (await res.json()) as { ok?: boolean };
      setState(res.ok && data.ok ? "saved" : "error");
    } catch {
      setState("error");
    }
  }

  const connectedCount = corePlatforms.filter((p) => sessions[p.id]).length;

  return (
    <div className="space-y-5">
      {/* Master switch + guardrails */}
      <section className="rounded-[20px] bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-medium text-ink">
              Agent {enabled ? "active" : "paused"}
            </h2>
            <p className="mt-1 text-sm text-mist">
              {enabled
                ? "Working in your sessions, inside your guardrails."
                : "Switch the agent on — it only ever runs when you say so."}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            aria-label="Agent on or off"
            onClick={() => setEnabled((v) => !v)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
              enabled ? "bg-accent" : "bg-ink/20"
            }`}
          >
            <span
              className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${
                enabled ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        <div className="mt-6 grid gap-6 border-t border-ink/8 pt-6 sm:grid-cols-3">
          <div>
            <label
              htmlFor="agent-min-score"
              className="text-sm font-medium text-ink"
            >
              Minimum score — {minScore}%
            </label>
            <input
              id="agent-min-score"
              type="range"
              min={50}
              max={98}
              step={1}
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="mt-3 w-full accent-accent"
            />
            <p className="mt-1.5 text-xs text-fog">
              Below this score, the agent never applies.
            </p>
          </div>
          <div>
            <label
              htmlFor="agent-daily-limit"
              className="text-sm font-medium text-ink"
            >
              Daily limit
            </label>
            <select
              id="agent-daily-limit"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(Number(e.target.value))}
              className="mt-3 h-10 w-full rounded-xl bg-night px-3 text-sm text-ink ring-1 ring-ink/10 outline-none"
            >
              {[1, 3, 5, 10, 15].map((n) => (
                <option key={n} value={n}>
                  {n} application{n === 1 ? "" : "s"} per day
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-fog">
              Quality over volume — 5 is the sensible default.
            </p>
          </div>
          <div>
            <span className="text-sm font-medium text-ink">Mode</span>
            <div className="mt-3 grid grid-cols-2 gap-1 rounded-full bg-night p-1 ring-1 ring-ink/10">
              {(
                [
                  { value: "auto", label: "Automatic" },
                  { value: "approval", label: "Approval" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMode(opt.value)}
                  aria-pressed={mode === opt.value}
                  className={`h-8 rounded-full text-sm transition ${
                    mode === opt.value
                      ? "bg-ink font-medium text-night"
                      : "text-mist hover:text-ink"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-xs text-fog">
              {mode === "auto"
                ? "The agent applies directly, inside your guardrails."
                : "Every draft waits for your go-ahead first."}
            </p>
          </div>
        </div>
      </section>

      {/* Sessions per platform */}
      <section className="rounded-[20px] bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
        <h2 className="font-display text-lg font-medium text-ink">
          Your sessions — {connectedCount} of {corePlatforms.length} connected
        </h2>
        <p className="mt-1 text-sm text-mist">
          The agent works in your own signed-in session on each platform —
          the way you would yourself. No platform passwords are stored.
        </p>
        <ul className="mt-4 divide-y divide-ink/6">
          {corePlatforms.map((p) => {
            const connected = Boolean(sessions[p.id]);
            return (
              <li
                key={p.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <span className="flex min-w-0 items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.logo}
                    alt={p.name}
                    className="logo-img h-[15px] w-auto max-w-28 object-contain object-left"
                  />
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setSessions((s) => ({ ...s, [p.id]: !s[p.id] }))
                  }
                  aria-pressed={connected}
                  className={`inline-flex h-8 shrink-0 items-center rounded-full px-3.5 text-sm font-medium transition ${
                    connected
                      ? "bg-accent/15 text-accent hover:bg-accent/20"
                      : "bg-ink text-night hover:opacity-85"
                  }`}
                >
                  {connected ? "Connected" : "Connect"}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={save}
          disabled={state === "saving"}
          className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-sm font-medium text-night transition hover:opacity-85 disabled:opacity-50"
        >
          {state === "saving" ? "Saving …" : "Save settings"}
        </button>
        {state === "saved" && (
          <p className="text-sm text-accent">Saved — the agent works by these rules.</p>
        )}
        {state === "error" && (
          <p className="text-sm text-error">
            Saving didn't work. Please try again.
          </p>
        )}
      </div>
    </div>
  );
}
