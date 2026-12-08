"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "done" | "error";

type WaitlistFormProps = {
  /**
   * "hero" = maximal reduziert: ein einziges E-Mail-Feld + Button in einer Zeile.
   * "full" = Name + E-Mail (Standard).
   */
  variant?: "hero" | "full";
};

export default function WaitlistForm({ variant = "full" }: WaitlistFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const trimmedEmail = email.trim();
      // Die API erwartet einen Namen – im Hero leiten wir ihn aus der E-Mail ab.
      const effectiveName =
        variant === "hero"
          ? name.trim() ||
            trimmedEmail
              .split("@")[0]
              .replace(/[._-]+/g, " ")
              .trim() ||
            "Interessent"
          : name.trim();
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: effectiveName, email: trimmedEmail }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="max-w-xl rounded-2xl bg-ink/8 px-6 py-5 text-base font-medium text-ink ring-1 ring-ink/10">
        Du bist dabei! Wir melden uns per E-Mail, sobald dein Beta-Platz frei
        wird.
      </div>
    );
  }

  if (variant === "hero") {
    return (
      <form onSubmit={submit} className="w-full max-w-xl">
        <div className="flex flex-col gap-2 rounded-3xl bg-ink/6 p-1.5 ring-1 ring-ink/15 transition focus-within:ring-ink/40 sm:flex-row sm:items-center sm:rounded-full">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Deine E-Mail-Adresse"
            autoComplete="email"
            aria-label="E-Mail-Adresse für die Warteliste"
            className="min-h-12 min-w-0 flex-1 bg-transparent px-4 py-2.5 text-base text-ink placeholder:text-ink focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="min-h-12 shrink-0 rounded-full bg-ink text-night px-5 py-2.5 text-base font-medium whitespace-nowrap transition hover:bg-ink/85 disabled:opacity-60"
          >
            {status === "sending" ? "Einen Moment …" : "Platz sichern"}
          </button>
        </div>
        {status === "error" && (
          <p className="mt-3 text-sm text-error">
            Das hat nicht geklappt. Bitte versuch es noch einmal.
          </p>
        )}
      </form>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-ink/15 bg-ink/5 px-4 py-3 text-base text-ink placeholder:text-ink focus:border-ink/45 focus:outline-none";

  return (
    <form onSubmit={submit} className="flex w-full max-w-xl flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Dein Name"
          autoComplete="name"
          className={inputClass}
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-Mail-Adresse"
          autoComplete="email"
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="min-h-12 rounded-full bg-ink text-night hover:bg-ink/85 px-6 py-3 text-base font-medium transition disabled:opacity-60"
      >
        {status === "sending"
          ? "Wird eingetragen …"
          : "Platz auf der Warteliste sichern"}
      </button>
      {status === "error" && (
        <p className="text-sm text-error">
          Das hat nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
    </form>
  );
}
