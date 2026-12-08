"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "done" | "error";

export default function WaitlistForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email }),
      });
      if (!res.ok) throw new Error("request failed");
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="max-w-xl rounded-2xl bg-white/8 px-6 py-5 text-base font-medium text-white ring-1 ring-white/10">
        Du bist dabei! Wir melden uns per E-Mail, sobald dein Beta-Platz frei
        wird.
      </div>
    );
  }

  const inputClass =
    "w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/45 focus:outline-none";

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
        className="rounded-xl bg-white px-6 py-3 text-base font-semibold text-night transition hover:bg-white/85 disabled:opacity-60"
      >
        {status === "sending" ? "Wird eingetragen …" : "Platz auf der Warteliste sichern"}
      </button>
      {status === "error" && (
        <p className="text-sm text-red-300">
          Das hat nicht geklappt. Bitte versuch es noch einmal.
        </p>
      )}
    </form>
  );
}
