"use client";

import { useState } from "react";
import { useLang } from "@/components/Lang";
import { captureSource } from "@/lib/source";

type Status = "idle" | "sending" | "done" | "error";

type WaitlistFormProps = {
  /**
   * "hero" = maximally reduced: a single email field + button in one row.
   * "full" = name + email (default).
   */
  variant?: "hero" | "full";
  /**
   * Optional section attribution: stored as utm_campaign on the lead
   * source when the visit itself carries no campaign parameter — so
   * signups from a specific section (e.g. "team-auftraege") stay
   * recognisable in the source line without faking a real UTM value.
   */
  campaign?: string;
};

/** Sich selbst zeichnender Erfolgs-Haken im Kreis — Akzentfarbe, ruhig,
 *  kein Konfetti. Die Stroke-Animation liegt in globals.css (.success-check),
 *  bei Reduced Motion steht der Haken statisch. */
function SuccessCheck() {
  return (
    <svg
      viewBox="0 0 72 72"
      className="success-check h-16 w-16"
      role="img"
      aria-label="Done"
    >
      <circle
        className="sc-circle"
        cx="36"
        cy="36"
        r="34"
        fill="none"
        stroke="var(--color-berry)"
        strokeWidth="2.5"
      />
      <path
        className="sc-mark"
        d="M22 37.5 L32 47 L51 26"
        fill="none"
        stroke="var(--color-berry)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function WaitlistForm({ variant = "full", campaign }: WaitlistFormProps) {
  const { lang } = useLang();
  const de = lang === "de";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const trimmedEmail = email.trim();
      // The API expects a name — in the hero we derive it from the email.
      const effectiveName =
        variant === "hero"
          ? name.trim() ||
            trimmedEmail
              .split("@")[0]
              .replace(/[._-]+/g, " ")
              .trim() ||
            "Interested"
          : name.trim();
      const captured = captureSource();
      const source =
        campaign && !captured.utm_campaign
          ? { ...captured, utm_campaign: campaign }
          : captured;
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: effectiveName,
          email: trimmedEmail,
          source,
        }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="flex max-w-xl flex-col items-start gap-5">
        <SuccessCheck />
        <p className="font-display t-h2 text-ink">
          {de
            ? "Du bist dabei. Wir schreiben dir, sobald dein Beta-Platz frei wird."
            : "You're in. We'll email you as soon as your beta spot opens up."}
        </p>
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
            placeholder={de ? "Deine E-Mail-Adresse" : "Your email address"}
            autoComplete="email"
            aria-label={de ? "E-Mail-Adresse für die Warteliste" : "Email address for the waitlist"}
            className="min-h-10 min-w-0 flex-1 bg-transparent px-4 py-2 text-base text-ink placeholder:text-ink focus:outline-none"
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="inline-flex min-h-9 shrink-0 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium whitespace-nowrap text-night transition hover:bg-ink/85 disabled:opacity-60"
          >
            {status === "sending"
              ? de
                ? "Einen Moment …"
                : "One moment …"
              : de
                ? "Platz sichern"
                : "Save my spot"}
          </button>
        </div>
        {status === "error" && (
          <p className="mt-3 text-sm text-error">
            {de
              ? "Das hat nicht geklappt. Bitte versuch es noch einmal."
              : "That didn't work. Please try again."}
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
          placeholder={de ? "Dein Name" : "Your name"}
          autoComplete="name"
          className={inputClass}
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={de ? "E-Mail-Adresse" : "Email address"}
          autoComplete="email"
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85 disabled:opacity-60"
      >
        {status === "sending"
          ? de
            ? "Wird gespeichert …"
            : "Saving …"
          : de
            ? "Meinen Platz auf der Warteliste sichern"
            : "Save my spot on the waitlist"}
      </button>
      {status === "error" && (
        <p className="text-sm text-error">
          {de
            ? "Das hat nicht geklappt. Bitte versuch es noch einmal."
            : "That didn't work. Please try again."}
        </p>
      )}
    </form>
  );
}
