"use client";

import { useEffect, useState } from "react";

type Profile = {
  skills: string;
  rate: string;
  start: string;
  remote: string;
  industries: string;
  exclusions: string;
};

const emptyProfile: Profile = {
  skills: "",
  rate: "",
  start: "",
  remote: "Remote only",
  industries: "",
  exclusions: "",
};

const STORAGE_KEY = "myulo-profile";

export default function ProfilPage() {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [cvName, setCvName] = useState("");
  const [saved, setSaved] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiNote, setAiNote] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile({ ...emptyProfile, ...JSON.parse(raw) });
    } catch {
      // leer starten
    }
  }, []);

  function set(field: keyof Profile, value: string) {
    setProfile((p) => ({ ...p, [field]: value }));
    setSaved(false);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Speichern ist im MVP lokal – Fehler ignorieren
    }
    setSaved(true);
  }

  async function fillWithAi() {
    setAiLoading(true);
    setAiError("");
    setAiNote("");
    try {
      const res = await fetch("/api/profile-parse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text: aiText }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setAiError(
          data.error ??
            "The evaluation didn't work just now. Please try again.",
        );
        return;
      }
      const p = data.profile as {
        skills: Array<{ name: string; years: number | null }>;
        rateDay: number | null;
        location: string;
        remote: string;
        industries: string[];
        availability: string;
      };
      setProfile((prev) => ({
        ...prev,
        skills: p.skills
          .map((s) => (s.years ? `${s.name} (${s.years} yrs)` : s.name))
          .join(", "),
        rate: p.rateDay ? String(p.rateDay) : prev.rate,
        start: p.availability || prev.start,
        remote:
          p.remote === "hybrid"
            ? "Remote preferred, hybrid possible"
            : p.remote === "onsite"
              ? "On-site also possible"
              : p.remote === "remote"
                ? "Remote only"
                : prev.remote,
        industries: p.industries.join(", ") || prev.industries,
      }));
      setSaved(false);
      setAiNote(
        p.location
          ? `Fields are filled — please review them briefly. Detected location: ${p.location} (used for the radius in matching).`
          : "Fields are filled — please review them briefly, then save.",
      );
    } catch {
      setAiError(
        "No connection to the server. Please try again in a moment.",
      );
    } finally {
      setAiLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-ink/12 bg-ink/5 px-4 py-3 text-base text-ink placeholder:text-ink focus:border-ink/40 focus:outline-none";
  const labelClass =
    "font-display text-sm font-medium tracking-wide text-ink uppercase";

  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        Your profile in 60 seconds
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Upload your CV or fill in the few fields matching needs — your
        master profile for all platforms.
      </p>

      {/* CV-Upload */}
      <section className="mt-8 rounded-2xl border-2 border-dashed border-ink/15 p-6 sm:p-8">
        <p className="font-display text-[15px] font-medium text-ink">
          Upload your CV — the AI builds your profile
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/60">
          PDF or Word — or paste your CV text below and let the AI fill
          in the fields.
        </p>
        <label className="glass-btn mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-medium">
          Choose file
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt,.md"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              setCvName(file?.name ?? "");
              setAiError("");
              if (!file) return;
              // Text-Dateien direkt in das KI-Feld laden; PDF/Word kann der
              // Browser nicht lesen — dann ehrlich auf das Einfügen verweisen.
              if (file.type.startsWith("text/") || /\.(txt|md)$/i.test(file.name)) {
                const text = await file.text();
                setAiText(text.slice(0, 20000));
                setAiNote(
                  "File loaded below — now let the AI fill in the fields.",
                );
              } else {
                setAiNote(
                  "This file can't be read here yet — please paste the CV text into the field below instead.",
                );
              }
            }}
          />
        </label>
        {cvName && (
          <p className="mt-3 text-sm text-mist">
            Selected: <span className="font-medium text-ink">{cvName}</span>
          </p>
        )}
      </section>

      {/* Fill in with AI */}
      <section className="mt-10 border-t border-ink/10 pt-8">
        <p className="font-display text-[15px] font-medium text-ink">
          Fill in with AI
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/60">
          Paste your CV or platform profile — Claude reads skills, rate,
          location and availability and fills in the fields below.
        </p>
        <textarea
          value={aiText}
          onChange={(e) => setAiText(e.target.value)}
          rows={7}
          placeholder="e.g. paste the text of your CV or your freelancermap profile here …"
          className="mt-5 w-full resize-y rounded-xl border border-ink/12 bg-ink/5 px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink focus:border-ink/40 focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={fillWithAi}
            disabled={aiLoading || aiText.trim().length < 40}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            {aiLoading ? "Claude is reading …" : "Fill fields with AI"}
          </button>
          {aiNote && (
            <p className="max-w-xl text-sm font-medium text-ink">{aiNote}</p>
          )}
        </div>
        {aiError && (
          <p className="mt-4 rounded-xl bg-ink/[0.05] px-4 py-3 text-sm leading-relaxed text-mist">
            {aiError}
          </p>
        )}
      </section>

      {/* Profil-Formular */}
      <form onSubmit={save} className="mt-8 flex flex-col gap-6">
        <div>
          <label htmlFor="skills" className={labelClass}>
            Skills
          </label>
          <input
            id="skills"
            type="text"
            value={profile.skills}
            onChange={(e) => set("skills", e.target.value)}
            placeholder="e.g. React, TypeScript, Next.js, Node.js, UI design"
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <label htmlFor="rate" className={labelClass}>
              Day rate (EUR)
            </label>
            <input
              id="rate"
              type="text"
              inputMode="numeric"
              value={profile.rate}
              onChange={(e) => set("rate", e.target.value)}
              placeholder="e.g. 800"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="start" className={labelClass}>
              Available from
            </label>
            <input
              id="start"
              type="text"
              value={profile.start}
              onChange={(e) => set("start", e.target.value)}
              placeholder="e.g. now / February 1"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="remote" className={labelClass}>
              Work location
            </label>
            <select
              id="remote"
              value={profile.remote}
              onChange={(e) => set("remote", e.target.value)}
              className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
            >
              <option>Remote only</option>
              <option>Remote preferred, hybrid possible</option>
              <option>On-site also possible</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="industries" className={labelClass}>
            Industries you like
          </label>
          <input
            id="industries"
            type="text"
            value={profile.industries}
            onChange={(e) => set("industries", e.target.value)}
            placeholder="e.g. FinTech, E-Commerce, SaaS"
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div>
          <label htmlFor="exclusions" className={labelClass}>
            Hard exclusions
          </label>
          <input
            id="exclusions"
            type="text"
            value={profile.exclusions}
            onChange={(e) => set("exclusions", e.target.value)}
            placeholder="e.g. no permanent employment, no projects under 3 months, no Angular"
            className={`mt-2 ${inputClass}`}
          />
          <p className="mt-2 text-sm text-fog">
            Whatever is written here kills a project instantly — no score can save it.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium"
          >
            Save profile
          </button>
          {saved && (
            <p className="text-sm font-medium text-ink">
              Saved — for now locally in your browser (MVP).
            </p>
          )}
        </div>
      </form>
    </>
  );
}
