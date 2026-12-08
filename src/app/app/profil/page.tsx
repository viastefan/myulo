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
  remote: "Nur remote",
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
            "Das Auswerten hat gerade nicht geklappt. Bitte versuch es noch einmal.",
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
          .map((s) => (s.years ? `${s.name} (${s.years} J.)` : s.name))
          .join(", "),
        rate: p.rateDay ? String(p.rateDay) : prev.rate,
        start: p.availability || prev.start,
        remote:
          p.remote === "hybrid"
            ? "Remote bevorzugt, Hybrid möglich"
            : p.remote === "onsite"
              ? "Auch vor Ort möglich"
              : p.remote === "remote"
                ? "Nur remote"
                : prev.remote,
        industries: p.industries.join(", ") || prev.industries,
      }));
      setSaved(false);
      setAiNote(
        p.location
          ? `Felder sind gefüllt – bitte kurz gegenlesen. Erkannter Standort: ${p.location} (wird beim Matching für den Radius genutzt).`
          : "Felder sind gefüllt – bitte kurz gegenlesen und dann speichern.",
      );
    } catch {
      setAiError(
        "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal.",
      );
    } finally {
      setAiLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-base text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none";
  const labelClass =
    "font-display text-sm font-bold tracking-wide text-white uppercase";

  return (
    <>
      <h1 className="font-display text-3xl font-black tracking-tight text-white sm:text-4xl">
        Dein Profil in 60 Sekunden
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Kein Formular-Marathon: Lade deinen CV hoch oder füll nur die wenigen
        Felder aus, die das Matching wirklich braucht. Daraus entsteht dein
        Master-Profil für alle Plattformen.
      </p>

      {/* CV-Upload */}
      <section className="mt-8 rounded-2xl border-2 border-dashed border-white/15 bg-panel p-6 sm:p-8">
        <p className="font-display text-lg font-extrabold text-white">
          CV hochladen – die KI baut dein Profil
        </p>
        <p className="mt-1 text-sm leading-relaxed text-fog">
          PDF oder Word. Die Datei-Auswertung folgt im nächsten Schritt –
          den Text deines CV oder Profils kannst du schon jetzt unten
          einfügen, die KI füllt damit alle Felder aus.
        </p>
        <label className="mt-5 inline-block cursor-pointer rounded-xl bg-white px-5 py-3 text-sm font-semibold text-night transition hover:bg-white/85">
          Datei auswählen
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={(e) => setCvName(e.target.files?.[0]?.name ?? "")}
          />
        </label>
        {cvName && (
          <p className="mt-3 text-sm text-mist">
            Ausgewählt: <span className="font-semibold text-white">{cvName}</span>
          </p>
        )}
      </section>

      {/* Mit KI ausfüllen */}
      <section className="mt-8 rounded-2xl bg-panel p-6 ring-1 ring-white/8 sm:p-8">
        <p className="font-display text-lg font-extrabold text-white">
          Mit KI ausfüllen
        </p>
        <p className="mt-1 text-sm leading-relaxed text-fog">
          Füge den Text deines CV oder deines Plattform-Profils ein – Claude
          liest Skills, Satz, Standort und Verfügbarkeit heraus und füllt die
          Felder unten aus. Du liest nur noch gegen.
        </p>
        <textarea
          value={aiText}
          onChange={(e) => setAiText(e.target.value)}
          rows={7}
          placeholder="z. B. den Text deines Lebenslaufs oder deines freelancermap-Profils hier einfügen …"
          className="mt-5 w-full resize-y rounded-xl border border-white/12 bg-white/5 px-4 py-3 text-base leading-relaxed text-white placeholder:text-white/35 focus:border-white/40 focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={fillWithAi}
            disabled={aiLoading || aiText.trim().length < 40}
            className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-night transition hover:bg-white/85 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {aiLoading ? "Claude liest …" : "Felder mit KI ausfüllen"}
          </button>
          {aiNote && (
            <p className="max-w-xl text-sm font-medium text-white">{aiNote}</p>
          )}
        </div>
        {aiError && (
          <p className="mt-4 rounded-xl bg-white/6 px-4 py-3 text-sm leading-relaxed text-mist ring-1 ring-white/10">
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
            placeholder="z. B. React, TypeScript, Next.js, Node.js, UI-Design"
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <label htmlFor="rate" className={labelClass}>
              Tagessatz (EUR)
            </label>
            <input
              id="rate"
              type="text"
              inputMode="numeric"
              value={profile.rate}
              onChange={(e) => set("rate", e.target.value)}
              placeholder="z. B. 800"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="start" className={labelClass}>
              Verfügbar ab
            </label>
            <input
              id="start"
              type="text"
              value={profile.start}
              onChange={(e) => set("start", e.target.value)}
              placeholder="z. B. sofort / 1. Februar"
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="remote" className={labelClass}>
              Arbeitsort
            </label>
            <select
              id="remote"
              value={profile.remote}
              onChange={(e) => set("remote", e.target.value)}
              className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
            >
              <option>Nur remote</option>
              <option>Remote bevorzugt, Hybrid möglich</option>
              <option>Auch vor Ort möglich</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="industries" className={labelClass}>
            Branchen, die du magst
          </label>
          <input
            id="industries"
            type="text"
            value={profile.industries}
            onChange={(e) => set("industries", e.target.value)}
            placeholder="z. B. FinTech, E-Commerce, SaaS"
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div>
          <label htmlFor="exclusions" className={labelClass}>
            Absolute Ausschlüsse
          </label>
          <input
            id="exclusions"
            type="text"
            value={profile.exclusions}
            onChange={(e) => set("exclusions", e.target.value)}
            placeholder="z. B. keine Festanstellung, keine Projekte unter 3 Monaten, kein Angular"
            className={`mt-2 ${inputClass}`}
          />
          <p className="mt-2 text-sm text-fog">
            Was hier steht, killt jedes Projekt sofort – kein Score rettet es.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="rounded-xl bg-white px-6 py-3 text-base font-semibold text-night transition hover:bg-white/85"
          >
            Profil speichern
          </button>
          {saved && (
            <p className="text-sm font-medium text-white">
              Gespeichert. (MVP-Stand: aktuell nur lokal in deinem Browser –
              Server-Speicherung folgt.)
            </p>
          )}
        </div>
      </form>
    </>
  );
}
