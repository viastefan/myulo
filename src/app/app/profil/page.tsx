"use client";

import { useEffect, useMemo, useState } from "react";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { LangToggle, useLang } from "@/components/Lang";
import ChatOnboarding from "@/components/ChatOnboarding";
import TrustRecordList from "@/components/TrustRecord";
import ApiTokens from "@/components/ApiTokens";
import { demoTrustRecord, trustSummary } from "@/lib/trust-record";
import {
  computeProfileScore,
  demoMarketFreelancer,
  pickBi,
} from "@/lib/score";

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
  const { lang } = useLang();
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

  // Profil-Score: dieselbe Engine wie überall (lib/score.ts). Er
  // reagiert live auf das Formular — Hebel zeigen, was ihn hebt.
  const profileScore = useMemo(() => {
    const skills = profile.skills
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    return computeProfileScore({
      skills,
      hasRate: profile.rate.trim() !== "",
      hasStart: profile.start.trim() !== "",
      remoteFlexible: profile.remote !== "Remote only",
      industries: profile.industries
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean).length,
      verifiedProjects: demoMarketFreelancer.verifiedProjects,
      responseRate: demoMarketFreelancer.responseRate,
      requestsLast7Days: demoMarketFreelancer.requestsLast7Days,
      hasPhoto: false,
      hasReferences: false,
    });
  }, [profile]);

  const summary = trustSummary(demoTrustRecord);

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
          ? lang === "de"
            ? `Felder sind ausgefüllt — bitte kurz prüfen. Erkannter Standort: ${p.location} (wird für den Radius im Matching genutzt).`
            : `Fields are filled — please review them briefly. Detected location: ${p.location} (used for the radius in matching).`
          : lang === "de"
            ? "Felder sind ausgefüllt — bitte kurz prüfen und dann speichern."
            : "Fields are filled — please review them briefly, then save.",
      );
    } catch {
      setAiError(
        lang === "de"
          ? "Keine Verbindung zum Server. Bitte versuch es gleich noch einmal."
          : "No connection to the server. Please try again in a moment.",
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
        {lang === "de" ? "Dein Profil in 60 Sekunden" : "Your profile in 60 seconds"}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {lang === "de"
          ? "Lade deinen Lebenslauf hoch oder fülle die wenigen Felder aus, die das Matching braucht — dein Master-Profil für alle Plattformen."
          : "Upload your CV or fill in the few fields matching needs — your master profile for all platforms."}
      </p>
      <div className="mt-4 flex justify-end">
        <LangToggle />
      </div>

      {/* Standard-Weg: Profil per Chat (unter einer Minute). Das
          klassische Formular darunter bleibt der Fallback. */}
      <ChatOnboarding
        onSaved={(p) => {
          setProfile((prev) => ({ ...prev, ...p }));
          setSaved(true);
        }}
      />

      {/* Profil-Score: Wo stehe ich — und was hebt mich konkret? */}
      <section className="mt-6 rounded-[24px] bg-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreRing score={profileScore.breakdown.total} size={104} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-semibold text-ink">
              {lang === "de" ? "Dein Myulo-Score" : "Your Myulo score"} ·{" "}
              {pickBi(lang, profileScore.level.label)}
            </p>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-mist">
              {lang === "de"
                ? `So sehen Clients deine Passung, bevor sie anfragen. Anfragen diese Woche: ${profileScore.flowRequests} — der konstante Flow verteilt unter Gleichauf-Liegenden fair.`
                : `This is how clients see your fit before they reach out. Requests this week: ${profileScore.flowRequests} — the constant flow shares fairly among equals.`}
            </p>
            {profileScore.levers.length > 0 && (
              <ul className="mt-3.5 flex flex-col gap-2">
                {profileScore.levers.map((lever) => (
                  <li key={lever.label.en} className="flex items-center gap-2.5 text-sm">
                    <span className="font-display shrink-0 rounded-full bg-[#0a5c63]/10 px-2 py-0.5 text-[12px] font-semibold text-[#0a5c63] tabular-nums">
                      +{lever.gain}
                    </span>
                    <span className="text-ink">{pickBi(lang, lever.label)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="mt-6">
          <ScoreBars breakdown={profileScore.breakdown} shown />
        </div>
      </section>

      {/* Trust Record (Stufe A): verifizierte Projekt-Historie.
          „Verifiziert" nur mit Nachweis, sonst „selbst angegeben". */}
      <section className="mt-6 rounded-3xl bg-panel p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              Trust Record
            </h2>
            <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-ink/65">
              {lang === "de"
                ? `${summary.verified} verifizierte Projekte aus ${summary.sources.length} Quellen — Auftraggeber sehen genau diese Historie bei deiner Bewerbung. „Verifiziert“ steht nur, wo ein Nachweis hinterlegt ist.`
                : `${summary.verified} verified projects from ${summary.sources.length} sources — clients see exactly this history with your application. “Verified” only appears where proof is on file.`}
            </p>
          </div>
          <span className="rounded-full bg-[#0a5c63] px-3.5 py-1.5 text-[13px] font-semibold text-white">
            {lang === "de"
              ? `${summary.verified} verifiziert`
              : `${summary.verified} verified`}
          </span>
        </div>
        <div className="mt-5">
          <TrustRecordList projects={demoTrustRecord.projects} de={lang === "de"} />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-ink/55">
          {lang === "de"
            ? "Nachweise entstehen aus abgeschlossenen Aufträgen über Myulo oder bestätigten Abschlüssen auf den Plattformen — sie lassen sich nicht kaufen und nicht nachtragen ohne Quelle."
            : "Proof comes from jobs completed through Myulo or confirmed completions on the platforms — it cannot be bought or added without a source."}
        </p>
      </section>

      {/* Works with Claude (Stufe B): API-Tokens verwalten */}
      <ApiTokens />

      <h2 className="font-display mt-12 text-lg font-medium text-ink">
        {lang === "de"
          ? "Oder der klassische Weg — Upload & Formular"
          : "Or the classic way — upload & form"}
      </h2>

      {/* CV-Upload */}
      <section className="mt-5 rounded-2xl border-2 border-dashed border-ink/15 p-6 sm:p-8">
        <p className="font-display text-[15px] font-medium text-ink">
          {lang === "de" ? "Lebenslauf hochladen — die KI baut dein Profil" : "Upload your CV — the AI builds your profile"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/60">
          {lang === "de"
            ? "PDF oder Word — oder füge deinen Lebenslauf-Text unten ein und lass die KI die Felder ausfüllen."
            : "PDF or Word — or paste your CV text below and let the AI fill in the fields."}
        </p>
        <label className="glass-btn mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-medium">
          {lang === "de" ? "Datei wählen" : "Choose file"}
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
                  lang === "de"
                    ? "Datei unten geladen — lass jetzt die KI die Felder ausfüllen."
                    : "File loaded below — now let the AI fill in the fields.",
                );
              } else {
                setAiNote(
                  lang === "de"
                    ? "Diese Datei kann hier noch nicht gelesen werden — bitte füge den Lebenslauf-Text stattdessen in das Feld unten ein."
                    : "This file can't be read here yet — please paste the CV text into the field below instead.",
                );
              }
            }}
          />
        </label>
        {cvName && (
          <p className="mt-3 text-sm text-mist">
            {lang === "de" ? "Ausgewählt" : "Selected"}: <span className="font-medium text-ink">{cvName}</span>
          </p>
        )}
      </section>

      {/* Fill in with AI */}
      <section className="mt-10 pt-2">
        <p className="font-display text-[15px] font-medium text-ink">
          {lang === "de" ? "Mit KI ausfüllen" : "Fill in with AI"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-ink/60">
          {lang === "de"
            ? "Füge deinen Lebenslauf oder dein Plattform-Profil ein — Claude liest Skills, Satz, Standort und Verfügbarkeit und füllt die Felder unten aus."
            : "Paste your CV or platform profile — Claude reads skills, rate, location and availability and fills in the fields below."}
        </p>
        <textarea
          value={aiText}
          onChange={(e) => setAiText(e.target.value)}
          rows={7}
          placeholder={lang === "de" ? "z. B. den Text deines Lebenslaufs oder deines freelancermap-Profils hier einfügen …" : "e.g. paste the text of your CV or your freelancermap profile here …"}
          className="mt-5 w-full resize-y rounded-xl border border-ink/12 bg-ink/5 px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink focus:border-ink/40 focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={fillWithAi}
            disabled={aiLoading || aiText.trim().length < 40}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            {aiLoading ? (lang === "de" ? "Claude liest …" : "Claude is reading …") : lang === "de" ? "Felder mit KI ausfüllen" : "Fill fields with AI"}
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
            placeholder={lang === "de" ? "z. B. React, TypeScript, Next.js, Node.js, UI-Design" : "e.g. React, TypeScript, Next.js, Node.js, UI design"}
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <label htmlFor="rate" className={labelClass}>
              {lang === "de" ? "Tagessatz (EUR)" : "Day rate (EUR)"}
            </label>
            <input
              id="rate"
              type="text"
              inputMode="numeric"
              value={profile.rate}
              onChange={(e) => set("rate", e.target.value)}
              placeholder={lang === "de" ? "z. B. 800" : "e.g. 800"}
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="start" className={labelClass}>
              {lang === "de" ? "Verfügbar ab" : "Available from"}
            </label>
            <input
              id="start"
              type="text"
              value={profile.start}
              onChange={(e) => set("start", e.target.value)}
              placeholder={lang === "de" ? "z. B. sofort / 1. Februar" : "e.g. now / February 1"}
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="remote" className={labelClass}>
              {lang === "de" ? "Arbeitsort" : "Work location"}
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
            {lang === "de" ? "Branchen, die du magst" : "Industries you like"}
          </label>
          <input
            id="industries"
            type="text"
            value={profile.industries}
            onChange={(e) => set("industries", e.target.value)}
            placeholder={lang === "de" ? "z. B. FinTech, E-Commerce, SaaS" : "e.g. FinTech, E-Commerce, SaaS"}
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div>
          <label htmlFor="exclusions" className={labelClass}>
            {lang === "de" ? "Harte Ausschlüsse" : "Hard exclusions"}
          </label>
          <input
            id="exclusions"
            type="text"
            value={profile.exclusions}
            onChange={(e) => set("exclusions", e.target.value)}
            placeholder={lang === "de" ? "z. B. keine Festanstellung, keine Projekte unter 3 Monaten, kein Angular" : "e.g. no permanent employment, no projects under 3 months, no Angular"}
            className={`mt-2 ${inputClass}`}
          />
          <p className="mt-2 text-sm text-fog">
            {lang === "de" ? "Was hier steht, beendet ein Projekt sofort — kein Score kann es retten." : "Whatever is written here kills a project instantly — no score can save it."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium"
          >
            {lang === "de" ? "Profil speichern" : "Save profile"}
          </button>
          {saved && (
            <p className="text-sm font-medium text-ink">
              {lang === "de" ? "Gespeichert — vorerst lokal in deinem Browser (MVP)." : "Saved — for now locally in your browser (MVP)."}
            </p>
          )}
        </div>
      </form>
    </>
  );
}
