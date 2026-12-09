"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/Lang";
import { CATEGORIES, type CategoryKey } from "@/lib/categories";

type Category = "project" | "quick";
type Status = "idle" | "sending" | "error" | "done";

/**
 * Job posten (Client, Phase 2) — bewusst schlank wie eine iOS-App:
 * ein Formular, grosse Tippflächen, keine Textwände.
 */
export default function PostJobForm() {
  const router = useRouter();
  const { lang } = useLang();
  const de = lang === "de";
  const [category, setCategory] = useState<Category>("project");
  const [field, setField] = useState<CategoryKey>("web");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [description, setDescription] = useState("");
  const [duration, setDuration] = useState("");
  const [remote, setRemote] = useState("Remote");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");
  const [skills, setSkills] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const inputClass =
    "h-[52px] w-full rounded-xl bg-ink/[0.04] px-4 text-base text-ink ring-1 ring-ink/10 transition placeholder:text-fog hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/market/jobs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          title,
          company,
          description,
          category,
          field,
          duration,
          remote,
          budgetMin: Number(budgetMin),
          budgetMax: Number(budgetMax),
          skills,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      // Erfolgs-Moment: Petrol-Häkchen zeichnet sich, dann geht es weiter.
      setStatus("done");
      window.setTimeout(() => {
        router.push("/app/postings");
        router.refresh();
      }, 1400);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "That didn't work.");
    }
  }

  if (status === "done") {
    return (
      <div className="mt-8 flex max-w-xl flex-col items-center rounded-[28px] bg-panel px-6 py-14 text-center">
        <svg viewBox="0 0 52 52" className="h-16 w-16 text-petrol" aria-hidden="true">
          <circle
            cx="26"
            cy="26"
            r="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="success-circle"
          />
          <path
            d="M15.5 27.5 23 35l13.5-15"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="success-check"
          />
        </svg>
        <p className="font-display mt-5 text-xl font-semibold text-ink">
          {de ? "Dein Job ist live." : "Your job is live."}
        </p>
        <p className="mt-1.5 max-w-xs text-[15px] leading-relaxed text-mist">
          {de ? "Passende Freelancer sehen ihn sofort in ihrer Ansicht." : "Matching freelancers see it in their view right away."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 flex max-w-xl flex-col gap-2.5">
      <div
        className="grid grid-cols-2 gap-1 rounded-full bg-ink/[0.04] p-1 ring-1 ring-ink/10"
        role="group"
        aria-label={de ? "Job-Typ" : "Job type"}
      >
        {(
          [
            { value: "project", label: de ? "Projekt" : "Project" },
            { value: "quick", label: "Quick Job" },
          ] as { value: Category; label: string }[]
        ).map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setCategory(opt.value)}
            aria-pressed={category === opt.value}
            className={`inline-flex h-[44px] items-center justify-center rounded-full text-[15px] font-medium transition ${
              category === opt.value
                ? "bg-ink text-night"
                : "text-mist hover:text-ink"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <select
        value={field}
        onChange={(e) => setField(e.target.value as CategoryKey)}
        aria-label={de ? "Projektkategorie" : "Project category"}
        className="h-[52px] w-full appearance-none rounded-xl bg-ink/[0.04] px-4 text-base text-ink ring-1 ring-ink/10 transition hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none [&>option]:bg-panel"
      >
        {CATEGORIES.map((c) => (
          <option key={c.key} value={c.key}>
            {c.label[lang]}
          </option>
        ))}
      </select>

      <input
        type="text"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={category === "quick" ? (de ? "Was ist zu tun? z. B. Checkout reparieren" : "What needs doing? e.g. Fix our checkout") : de ? "Job-Titel, z. B. React-Dashboard für …" : "Job title, e.g. React dashboard for …"}
        className={inputClass}
      />
      <input
        type="text"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        placeholder={de ? "Deine Firma, z. B. Logistik-Startup, München" : "Your company, e.g. Logistics startup, Munich"}
        className={inputClass}
      />
      <textarea
        required
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={de ? "Kurz: Worum geht es, was soll das Ergebnis sein?" : "Briefly: what is it about, what should the result be?"}
        rows={4}
        className="w-full resize-none rounded-xl bg-ink/[0.04] px-4 py-3.5 text-base text-ink ring-1 ring-ink/10 transition placeholder:text-fog hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none"
      />
      <div className="grid grid-cols-2 gap-2.5">
        <input
          type="text"
          required
          value={duration}
          onChange={(e) => setDuration(e.target.value)}
          placeholder={category === "quick" ? (de ? "Dauer, z. B. 2 Tage" : "Duration, e.g. 2 days") : de ? "Dauer, z. B. 3 Monate" : "Duration, e.g. 3 months"}
          className={inputClass}
        />
        <input
          type="text"
          value={remote}
          onChange={(e) => setRemote(e.target.value)}
          placeholder="Remote / Hybrid, Berlin"
          className={inputClass}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <input
          type="number"
          required
          min={0}
          max={10000}
          value={budgetMin}
          onChange={(e) => setBudgetMin(e.target.value)}
          placeholder={de ? "Tagessatz von, €" : "Day rate from, €"}
          className={inputClass}
        />
        <input
          type="number"
          required
          min={0}
          max={10000}
          value={budgetMax}
          onChange={(e) => setBudgetMax(e.target.value)}
          placeholder={de ? "Tagessatz bis, €" : "Day rate to, €"}
          className={inputClass}
        />
      </div>
      <input
        type="text"
        required
        value={skills}
        onChange={(e) => setSkills(e.target.value)}
        placeholder={de ? "Skills, kommagetrennt — z. B. React, TypeScript" : "Skills, comma-separated — e.g. React, TypeScript"}
        className={inputClass}
      />

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 inline-flex h-[52px] w-full items-center justify-center rounded-full bg-ink px-5 text-base font-medium text-night transition hover:bg-ink/85 disabled:opacity-60"
      >
        {status === "sending" ? (de ? "Einen Moment …" : "One moment …") : de ? "Job posten" : "Post the job"}
      </button>
      {status === "error" && (
        <p className="pt-1 text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
