"use client";

import { useEffect, useMemo, useState } from "react";
import { ScoreBars, ScoreRing } from "@/components/ScoreRing";
import { LangToggle, useLang } from "@/components/Lang";
import ChatOnboarding from "@/components/ChatOnboarding";
import TrustExperience from "@/components/TrustExperience";
import ApiTokens from "@/components/ApiTokens";
import { Button } from "@/components/ui";
import { demoTrustRecord, trustSummary } from "@/lib/trust-record";
import {
  computeProfileScore,
  demoMarketFreelancer,
  pickBi,
} from "@/lib/score";
import {
  AI_TOOL_OPTIONS,
  aiEfficiencyLevers,
  aiEfficiencyLevel,
  computeAiEfficiency,
  demoAiUsage,
  emptyAiUsage,
  type AiUsage,
} from "@/lib/ai-efficiency";
import {
  AiEfficiencyBars,
  AiEfficiencyBasisNote,
  BoltGlyph,
} from "@/components/AiEfficiency";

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

/** Anzeige-Werte der Demo-Persona, solange kein eigenes Profil
 *  gespeichert ist — dieselbe Persona, von der auch Score und
 *  Trust Record auf dieser Seite ausgehen (MVP-Stand). */
const demoViewProfile: Profile = {
  skills: "React, TypeScript, Next.js, Node.js, Tailwind CSS",
  rate: "720",
  start: "sofort",
  remote: "Remote only",
  industries: "FinTech, SaaS",
  exclusions: "",
};

const DEMO_PORTRAIT =
  "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&h=256&fit=crop&crop=faces";

/** Antwort-Körbe der Selbstauskunft (First-Shot / Nacharbeit):
 *  gespeichert wird der Korb-Mittelwert, angezeigt der nächste Korb. */
const FIRST_SHOT_BUCKETS = [15, 37, 62, 85];
const REWORK_BUCKETS = [3, 10, 22, 40];
const nearestBucket = (v: number, buckets: number[]) =>
  buckets.reduce((a, b) => (Math.abs(b - v) < Math.abs(a - v) ? b : a), buckets[0]);

const STORAGE_KEY = "myulo-profile";
const AVAIL_KEY = "myulo-availability";
const AI_USAGE_KEY = "myulo-ai-usage";

type Availability = "now" | "date" | "full";

export default function ProfilPage() {
  const { lang } = useLang();
  const de = lang === "de";
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [hasStored, setHasStored] = useState(false);
  const [me, setMe] = useState<{
    name: string;
    email: string;
    emailVerified?: boolean;
  } | null>(null);
  const [resendState, setResendState] = useState<
    "idle" | "sending" | "sent" | "pending" | "error"
  >("idle");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteEmail, setDeleteEmail] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [availability, setAvailability] = useState<Availability>("now");
  const [availOpen, setAvailOpen] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [cvName, setCvName] = useState("");
  const [saved, setSaved] = useState(false);
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiNote, setAiNote] = useState("");
  const [aiUsage, setAiUsage] = useState<AiUsage>(emptyAiUsage);
  const [hasAiUsage, setHasAiUsage] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        setProfile({ ...emptyProfile, ...JSON.parse(raw) });
        setHasStored(true);
      }
      const av = localStorage.getItem(AVAIL_KEY);
      if (av === "now" || av === "date" || av === "full") {
        setAvailability(av);
      }
      const usageRaw = localStorage.getItem(AI_USAGE_KEY);
      if (usageRaw) {
        setAiUsage({ ...emptyAiUsage, ...JSON.parse(usageRaw) });
        setHasAiUsage(true);
      }
    } catch {
      // leer starten
    }
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok)
          setMe({
            name: d.name,
            email: d.email,
            emailVerified: d.emailVerified,
          });
      })
      .catch(() => {});
  }, []);

  function set(field: keyof Profile, value: string) {
    setProfile((p) => ({ ...p, [field]: value }));
    setSaved(false);
  }

  const view = hasStored ? profile : demoViewProfile;
  const isDemoUser = !me || me.email === "demo@myulo.de";
  const displayName = me?.name ?? "Demo-Freelancer";
  const viewSkills = view.skills
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const roleLine = !hasStored
    ? de
      ? "Senior Frontend Developer"
      : "Senior frontend developer"
    : viewSkills.slice(0, 3).join(" · ") || "Freelancer";
  const years = demoTrustRecord.yearsActive;

  const availabilityLabel =
    availability === "now"
      ? de
        ? "Sofort verfügbar"
        : "Available now"
      : availability === "date"
        ? de
          ? `Verfügbar ab ${hasStored && profile.start ? profile.start : "Absprache"}`
          : `Available from ${hasStored && profile.start ? profile.start : "arrangement"}`
        : de
          ? "Aktuell ausgelastet"
          : "Fully booked";

  function chooseAvailability(a: Availability) {
    setAvailability(a);
    setAvailOpen(false);
    try {
      localStorage.setItem(AVAIL_KEY, a);
    } catch {
      // nur Anzeige
    }
  }

  async function shareProfile() {
    const text = `${displayName} — ${roleLine}. ${de ? "Skills" : "Skills"}: ${view.skills}. ${de ? "Tagessatz" : "Day rate"}: €${view.rate}. ${de ? "Profil auf Myulo" : "Profile on Myulo"}: ${window.location.origin}/app/profil`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Myulo", text });
        return;
      }
      throw new Error("no-share");
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setShareNote(de ? "Profil-Text kopiert." : "Profile text copied.");
      } catch {
        setShareNote(
          de
            ? "Teilen ist hier gerade nicht möglich."
            : "Sharing isn't available here right now.",
        );
      }
      window.setTimeout(() => setShareNote(""), 2600);
    }
  }

  async function resendVerification() {
    if (resendState === "sending") return;
    setResendState("sending");
    try {
      const res = await fetch("/api/auth/resend-verification", {
        method: "POST",
      });
      const d = await res.json().catch(() => ({}));
      if (d.mailStatus === "pending") {
        setResendState("pending");
      } else if (res.ok) {
        setResendState("sent");
      } else {
        setResendState("error");
      }
    } catch {
      setResendState("error");
    }
  }

  async function deleteAccount() {
    if (deleteBusy || deleteEmail.trim().length === 0) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const res = await fetch("/api/account/delete", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmEmail: deleteEmail }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || d.ok === false) {
        throw new Error(
          d.error ??
            (de
              ? "Das Löschen hat nicht geklappt."
              : "Deleting didn't work."),
        );
      }
      window.location.href = "/login";
    } catch (err) {
      setDeleteError(
        err instanceof Error
          ? err.message
          : de
            ? "Das Löschen hat nicht geklappt."
            : "Deleting didn't work.",
      );
      setDeleteBusy(false);
    }
  }

  function scrollToEdit() {
    document
      .getElementById("profil-bearbeiten")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const aboutText = de
    ? `Ich arbeite mit ${view.skills}. ${view.industries ? `Branchen: ${view.industries}. ` : ""}${view.remote === "Remote only" ? "Ich arbeite remote." : view.remote === "Remote preferred, hybrid possible" ? "Remote bevorzugt, hybrid möglich." : "Auch vor Ort möglich."} Tagessatz: €${view.rate}. Mein Trust Record zeigt ${demoTrustRecord.verifiedTotal} verifizierte Projekte.`
    : `I work with ${view.skills}. ${view.industries ? `Industries: ${view.industries}. ` : ""}${view.remote === "Remote only" ? "I work remotely." : view.remote === "Remote preferred, hybrid possible" ? "Remote preferred, hybrid possible." : "On-site also possible."} Day rate: €${view.rate}. My trust record shows ${demoTrustRecord.verifiedTotal} verified projects.`;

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

  // AI Efficiency Score (Kap. 19): eigene Selbstauskunft, eigener
  // Storage — die Demo-Ansicht zeigt die Demo-Persona, ein echtes
  // Profil ohne Auskunft startet ehrlich neutral (basis „none").
  const usageView: AiUsage | null = hasAiUsage
    ? aiUsage
    : !hasStored
      ? demoAiUsage
      : null;
  const efficiency = useMemo(
    () => computeAiEfficiency(usageView),
    [usageView],
  );
  const effLevers = useMemo(
    () => aiEfficiencyLevers(usageView, efficiency),
    [usageView, efficiency],
  );

  function setUsage(patch: Partial<AiUsage>) {
    setAiUsage((u) => ({ ...u, ...patch }));
    setSaved(false);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
      setHasStored(true);
      localStorage.setItem(AI_USAGE_KEY, JSON.stringify(aiUsage));
      setHasAiUsage(true);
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

  const initials = displayName
    .split(" ")
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Dein Profil." : "Your profile."}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de
          ? "So sehen Clients dich: Foto, Erfahrung und dein verifizierter Trust Record. Bearbeiten geht weiter unten — per Chat in 60 Sekunden oder klassisch im Formular."
          : "This is how clients see you: photo, experience and your verified trust record. Edit further down — by chat in 60 seconds or the classic form."}
      </p>
      <div className="mt-4 flex justify-end">
        <LangToggle />
      </div>

      {/* Verifizierungs-Banner: nur, wenn /api/me ausdrücklich
          emailVerified === false meldet (true/undefined: kein Banner). */}
      {me?.emailVerified === false && (
        <section className="card mt-8 flex flex-wrap items-center gap-4 p-5 sm:p-6">
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-petrol"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-semibold text-ink">
              {de
                ? "Bitte bestätige deine E-Mail-Adresse"
                : "Please confirm your email address"}
            </p>
            <p className="mt-0.5 text-sm leading-relaxed text-mist">
              {resendState === "sent"
                ? de
                  ? "Bestätigungs-Mail ist unterwegs — bitte prüfe dein Postfach."
                  : "Confirmation email is on its way — please check your inbox."
                : resendState === "pending"
                  ? de
                    ? "Der E-Mail-Versand wird gerade eingerichtet — dein Bestätigungslink kommt in Kürze."
                    : "Email sending is being set up — your confirmation link will arrive shortly."
                  : resendState === "error"
                    ? de
                      ? "Das hat gerade nicht geklappt — bitte versuch es gleich noch einmal."
                      : "That didn't work just now — please try again in a moment."
                    : de
                      ? "Wir haben dir einen Bestätigungslink geschickt. Erst danach ist dein Konto vollständig aktiviert."
                      : "We sent you a confirmation link. Your account is fully activated once you confirm."}
            </p>
          </div>
          <Button
            variant="petrol"
            onClick={resendVerification}
            disabled={resendState === "sending" || resendState === "sent"}
          >
            {resendState === "sending"
              ? de
                ? "Einen Moment …"
                : "One moment …"
              : de
                ? "Bestätigungs-Mail erneut senden"
                : "Resend confirmation email"}
          </Button>
        </section>
      )}

      {/* Kopf-Karte nach dem Vorbild: großes Portrait, Name,
          Erfahrungs-Angabe, Verfügbarkeits-Status, zwei schwarze
          Pill-Buttons mit echten Aktionen, Bearbeiten-Knopf oben rechts. */}
      <section className="relative mt-8 card p-6 sm:p-8">
        <button
          type="button"
          onClick={scrollToEdit}
          aria-label={de ? "Profil bearbeiten" : "Edit profile"}
          className="press absolute top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.05] text-ink transition hover:bg-ink/[0.09]"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
            <path d="M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
        </button>
        <div className="flex flex-wrap items-center gap-5 sm:gap-6">
          {isDemoUser ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={DEMO_PORTRAIT}
              alt={displayName}
              width={128}
              height={128}
              className="h-20 w-20 shrink-0 rounded-[20px] bg-panel-3 object-cover sm:h-32 sm:w-32 sm:rounded-[24px]"
            />
          ) : (
            <span className="font-display flex h-20 w-20 shrink-0 items-center justify-center rounded-[20px] bg-ink text-2xl font-semibold text-night sm:h-32 sm:w-32 sm:rounded-[24px] sm:text-3xl">
              {initials}
            </span>
          )}
          <div className="min-w-0 flex-1 pr-6 sm:pr-10">
            <p className="font-display truncate text-lg font-semibold text-ink sm:text-[28px]">
              {displayName}
            </p>
            <p className="mt-1 truncate text-[15px] text-mist">{roleLine}</p>
            <p className="mt-1.5 text-[15px] text-mist">
              {de
                ? `${years} Jahre Erfahrung`
                : `${years} years of experience`}
            </p>
            <p className="mt-2.5 flex items-center gap-2 text-sm font-medium text-ink">
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${availability === "full" ? "bg-ink/30" : "bg-petrol"}`}
                aria-hidden="true"
              />
              {availabilityLabel}
            </p>
          </div>
        </div>
        <div className="relative mt-6 flex flex-col gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={shareProfile}
            className="btn btn-primary min-h-[48px] flex-1 px-5 text-[15px]"
          >
            {de ? "Profil teilen" : "Share profile"}
          </button>
          <button
            type="button"
            onClick={() => setAvailOpen((o) => !o)}
            aria-expanded={availOpen}
            className="btn btn-primary min-h-[48px] flex-1 px-5 text-[15px]"
          >
            {de ? "Verfügbarkeit" : "Availability"}: {availabilityLabel}
          </button>
          {availOpen && (
            <div className="absolute right-0 -bottom-2 z-10 w-full translate-y-full rounded-2xl bg-panel p-2 shadow-xl ring-1 ring-ink/10 sm:w-[calc(50%-5px)]">
              {(
                [
                  ["now", de ? "Sofort verfügbar" : "Available now"],
                  ["date", de ? "Ab einem Datum" : "From a date"],
                  ["full", de ? "Aktuell ausgelastet" : "Fully booked"],
                ] as Array<[Availability, string]>
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => chooseAvailability(value)}
                  className={`press block w-full rounded-xl px-4 py-2.5 text-left text-[15px] transition ${
                    availability === value
                      ? "bg-petrol/10 font-semibold text-petrol"
                      : "text-ink hover:bg-ink/[0.04]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        {shareNote && (
          <p className="mt-3 text-sm font-medium text-ink" role="status">
            {shareNote}
          </p>
        )}
      </section>

      {/* Über mich — aus dem Master-Profil zusammengesetzt. */}
      <section className="mt-8 card p-5 sm:p-6">
        <h2 className="font-display text-lg font-semibold text-ink">
          {de ? "Über mich" : "About"}
        </h2>
        <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-mist">
          {aboutText}
        </p>
        {viewSkills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {viewSkills.map((s) => (
              <span
                key={s}
                className="rounded-full bg-ink/[0.05] px-3 py-1.5 text-[13px] font-medium text-ink"
              >
                {s}
              </span>
            ))}
          </div>
        )}
      </section>

      {/* Erfahrung: Trust-Record-Liste mit Plattform-Logo-Chips
          (Vorbild: Work-experience-Zeilen mit Firmen-Chips). */}
      <section className="mt-8 card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">
              {de ? "Erfahrung — Trust Record" : "Experience — trust record"}
            </h2>
            <p className="mt-1 max-w-xl text-[15px] leading-relaxed text-mist">
              {de
                ? `${summary.verified} verifizierte Projekte aus ${summary.sources.length} Quellen — Auftraggeber sehen genau diese Historie bei deiner Bewerbung.`
                : `${summary.verified} verified projects from ${summary.sources.length} sources — clients see exactly this history with your application.`}
            </p>
          </div>
          <span className="rounded-full bg-petrol px-3.5 py-1.5 text-[13px] font-semibold text-white">
            {de ? `${summary.verified} verifiziert` : `${summary.verified} verified`}
          </span>
        </div>
        <div className="mt-5">
          <TrustExperience projects={demoTrustRecord.projects} de={de} />
        </div>
        <p className="mt-4 text-sm leading-relaxed text-fog">
          {de
            ? "„Verifiziert“ steht nur, wo ein Nachweis hinterlegt ist — Nachweise entstehen aus abgeschlossenen Aufträgen über Myulo oder bestätigten Abschlüssen auf den Plattformen und lassen sich nicht kaufen."
            : "“Verified” only appears where proof is on file — proof comes from jobs completed through Myulo or confirmed completions on the platforms and cannot be bought."}
        </p>
      </section>

      {/* Profil-Score: Wo stehe ich — und was hebt mich konkret? */}
      <section className="mt-8 card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-6">
          <ScoreRing score={profileScore.breakdown.total} size={120} />
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-semibold text-ink">
              {de ? "Dein Myulo-Score" : "Your Myulo score"} ·{" "}
              {pickBi(lang, profileScore.level.label)}
            </p>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-mist">
              {de
                ? `So sehen Clients deine Passung, bevor sie anfragen. Anfragen diese Woche: ${profileScore.flowRequests} — der konstante Flow verteilt unter Gleichauf-Liegenden fair.`
                : `This is how clients see your fit before they reach out. Requests this week: ${profileScore.flowRequests} — the constant flow shares fairly among equals.`}
            </p>
            {profileScore.levers.length > 0 && (
              <ul className="mt-3.5 flex flex-col gap-2">
                {profileScore.levers.map((lever) => (
                  <li key={lever.label.en} className="flex items-center gap-2.5 text-sm">
                    <span className="font-display shrink-0 rounded-full bg-petrol/10 px-2 py-0.5 text-[12px] font-semibold text-petrol tabular-nums">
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

      {/* AI Efficiency Score: Wie effizient arbeitest du mit KI?
          Eigenständiger Wert neben dem Myulo-Score — Clients sehen
          ihn bei jeder Bewerbung (Kap. 19 im Masterplan). */}
      <section className="mt-8 card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex shrink-0 flex-col items-center gap-1.5">
            <span className="flex items-center gap-2 text-brand-bright">
              <BoltGlyph className="h-6 w-6" />
              <span className="font-display text-5xl font-semibold text-ink tabular-nums">
                {efficiency.total}
              </span>
            </span>
            <span className="text-[11px] font-medium tracking-wide text-fog uppercase">
              {de ? "AI Efficiency Score" : "AI Efficiency Score"}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-lg font-semibold text-ink">
              {de ? "Deine KI-Effizienz" : "Your AI efficiency"} ·{" "}
              {pickBi(lang, aiEfficiencyLevel(efficiency.total).label)}
            </p>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-mist">
              {de
                ? "Skills kann heute jeder behaupten — Clients fragen: Wer erreicht das Ziel mit weniger Tokens und weniger Schleifen? Diesen Wert sehen sie bei jeder deiner Bewerbungen, direkt neben deiner Passung."
                : "Anyone can claim skills today — clients ask: who reaches the goal with fewer tokens and fewer loops? They see this value on every application you send, right next to your fit."}
            </p>
            {effLevers.length > 0 && (
              <ul className="mt-3.5 flex flex-col gap-2">
                {effLevers.map((lever) => (
                  <li key={lever.label.en} className="flex items-center gap-2.5 text-sm">
                    <span className="font-display shrink-0 rounded-full bg-petrol/10 px-2 py-0.5 text-[12px] font-semibold text-petrol tabular-nums">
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
          <AiEfficiencyBars breakdown={efficiency} shown />
        </div>
        <AiEfficiencyBasisNote basis={efficiency.basis} className="mt-5" />
      </section>

      {/* Works with Claude (Stufe B): API-Tokens verwalten */}
      <ApiTokens />

      {/* ---------- Bearbeiten: Chat + klassischer Weg ---------- */}
      <h2
        id="profil-bearbeiten"
        className="font-display mt-14 scroll-mt-24 text-lg font-medium text-ink"
      >
        {de ? "Profil bearbeiten" : "Edit profile"}
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-mist">
        {de
          ? "Dein Profil in 60 Sekunden: Lade deinen Lebenslauf hoch oder fülle die wenigen Felder aus, die das Matching braucht — dein Master-Profil für alle Plattformen."
          : "Your profile in 60 seconds: upload your CV or fill in the few fields matching needs — your master profile for all platforms."}
      </p>

      {/* Standard-Weg: Profil per Chat (unter einer Minute). Das
          klassische Formular darunter bleibt der Fallback. */}
      <div className="mt-5">
        <ChatOnboarding
          onSaved={(p) => {
            setProfile((prev) => ({ ...prev, ...p }));
            setHasStored(true);
            setSaved(true);
          }}
        />
      </div>

      <h3 className="font-display mt-12 text-lg font-medium text-ink">
        {de
          ? "Oder der klassische Weg — Upload & Formular"
          : "Or the classic way — upload & form"}
      </h3>

      {/* CV-Upload */}
      <section className="mt-5 rounded-2xl border-2 border-dashed border-ink/15 p-6 sm:p-8">
        <p className="font-display text-[15px] font-medium text-ink">
          {de ? "Lebenslauf hochladen — die KI baut dein Profil" : "Upload your CV — the AI builds your profile"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-mist">
          {de
            ? "PDF oder Word — oder füge deinen Lebenslauf-Text unten ein und lass die KI die Felder ausfüllen."
            : "PDF or Word — or paste your CV text below and let the AI fill in the fields."}
        </p>
        <label className="glass-btn mt-5 inline-flex min-h-9 cursor-pointer items-center rounded-full px-4 py-2 text-sm font-medium">
          {de ? "Datei wählen" : "Choose file"}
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
                  de
                    ? "Datei unten geladen — lass jetzt die KI die Felder ausfüllen."
                    : "File loaded below — now let the AI fill in the fields.",
                );
              } else {
                setAiNote(
                  de
                    ? "Diese Datei kann hier noch nicht gelesen werden — bitte füge den Lebenslauf-Text stattdessen in das Feld unten ein."
                    : "This file can't be read here yet — please paste the CV text into the field below instead.",
                );
              }
            }}
          />
        </label>
        {cvName && (
          <p className="mt-3 text-sm text-mist">
            {de ? "Ausgewählt" : "Selected"}: <span className="font-medium text-ink">{cvName}</span>
          </p>
        )}
      </section>

      {/* Fill in with AI */}
      <section className="mt-10 pt-2">
        <p className="font-display text-[15px] font-medium text-ink">
          {de ? "Mit KI ausfüllen" : "Fill in with AI"}
        </p>
        <p className="mt-1 text-sm leading-relaxed text-mist">
          {de
            ? "Füge deinen Lebenslauf oder dein Plattform-Profil ein — Claude liest Skills, Satz, Standort und Verfügbarkeit und füllt die Felder unten aus."
            : "Paste your CV or platform profile — Claude reads skills, rate, location and availability and fills in the fields below."}
        </p>
        <textarea
          value={aiText}
          onChange={(e) => setAiText(e.target.value)}
          rows={7}
          placeholder={de ? "z. B. den Text deines Lebenslaufs oder deines freelancermap-Profils hier einfügen …" : "e.g. paste the text of your CV or your freelancermap profile here …"}
          className="mt-5 w-full resize-y rounded-xl border border-ink/12 bg-ink/5 px-4 py-3 text-base leading-relaxed text-ink placeholder:text-ink focus:border-ink/40 focus:outline-none"
        />
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={fillWithAi}
            disabled={aiLoading || aiText.trim().length < 40}
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
          >
            {aiLoading ? (de ? "Claude liest …" : "Claude is reading …") : de ? "Felder mit KI ausfüllen" : "Fill fields with AI"}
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
            placeholder={de ? "z. B. React, TypeScript, Next.js, Node.js, UI-Design" : "e.g. React, TypeScript, Next.js, Node.js, UI design"}
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <label htmlFor="rate" className={labelClass}>
              {de ? "Tagessatz (EUR)" : "Day rate (EUR)"}
            </label>
            <input
              id="rate"
              type="text"
              inputMode="numeric"
              value={profile.rate}
              onChange={(e) => set("rate", e.target.value)}
              placeholder={de ? "z. B. 800" : "e.g. 800"}
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="start" className={labelClass}>
              {de ? "Verfügbar ab" : "Available from"}
            </label>
            <input
              id="start"
              type="text"
              value={profile.start}
              onChange={(e) => set("start", e.target.value)}
              placeholder={de ? "z. B. sofort / 1. Februar" : "e.g. now / February 1"}
              className={`mt-2 ${inputClass}`}
            />
          </div>
          <div>
            <label htmlFor="remote" className={labelClass}>
              {de ? "Arbeitsort" : "Work location"}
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
            {de ? "Branchen, die du magst" : "Industries you like"}
          </label>
          <input
            id="industries"
            type="text"
            value={profile.industries}
            onChange={(e) => set("industries", e.target.value)}
            placeholder={de ? "z. B. FinTech, E-Commerce, SaaS" : "e.g. FinTech, E-Commerce, SaaS"}
            className={`mt-2 ${inputClass}`}
          />
        </div>

        <div>
          <label htmlFor="exclusions" className={labelClass}>
            {de ? "Harte Ausschlüsse" : "Hard exclusions"}
          </label>
          <input
            id="exclusions"
            type="text"
            value={profile.exclusions}
            onChange={(e) => set("exclusions", e.target.value)}
            placeholder={de ? "z. B. keine Festanstellung, keine Projekte unter 3 Monaten, kein Angular" : "e.g. no permanent employment, no projects under 3 months, no Angular"}
            className={`mt-2 ${inputClass}`}
          />
          <p className="mt-2 text-sm text-fog">
            {de ? "Was hier steht, beendet ein Projekt sofort — kein Score kann es retten." : "Whatever is written here kills a project instantly — no score can save it."}
          </p>
        </div>

        {/* Selbstauskunft KI-Arbeitsweise → AI Efficiency Score (Kap. 19).
            Ehrlich beschriftet: v1 rechnet aus dieser Auskunft, die
            gemessene Stufe folgt über Works with Claude. */}
        <fieldset className="rounded-2xl border border-ink/10 p-5 sm:p-6">
          <legend className={`${labelClass} px-1`}>
            {de ? "Wie du mit KI arbeitest" : "How you work with AI"}
          </legend>
          <p className="text-sm leading-relaxed text-mist">
            {de
              ? "Sechs kurze Angaben — daraus entsteht dein AI Efficiency Score, den Clients bei jeder Bewerbung sehen. Ehrlich antworten lohnt sich: Sobald echte Sessions gemessen werden, wird die Auskunft dagegen gespiegelt."
              : "Six short answers — they build your AI Efficiency Score, which clients see on every application. Answer honestly: once real sessions are measured, the self-report is mirrored against them."}
          </p>

          <div className="mt-5 grid gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="ai-share" className={labelClass}>
                {de ? "Anteil KI an deiner Arbeit" : "AI share of your work"}
              </label>
              <select
                id="ai-share"
                value={aiUsage.aiShare}
                onChange={(e) => setUsage({ aiShare: e.target.value as AiUsage["aiShare"] })}
                className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
              >
                <option value="some">{de ? "Ein Teil — KI unterstützt mich" : "Some — AI assists me"}</option>
                <option value="half">{de ? "Etwa die Hälfte" : "About half"}</option>
                <option value="most">{de ? "Das meiste entsteht mit KI" : "Most of it is built with AI"}</option>
                <option value="nearly-all">{de ? "Fast alles" : "Nearly everything"}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ai-firstshot" className={labelClass}>
                {de ? "First-Shot-Rate" : "First-shot rate"}
              </label>
              <select
                id="ai-firstshot"
                value={nearestBucket(aiUsage.firstShotRate, FIRST_SHOT_BUCKETS)}
                onChange={(e) => setUsage({ firstShotRate: Number(e.target.value) })}
                className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
              >
                <option value={15}>{de ? "Unter 25 % sitzen sofort" : "Under 25% land first try"}</option>
                <option value={37}>{de ? "25–50 % sitzen sofort" : "25–50% land first try"}</option>
                <option value={62}>{de ? "50–75 % sitzen sofort" : "50–75% land first try"}</option>
                <option value={85}>{de ? "Über 75 % sitzen sofort" : "Over 75% land first try"}</option>
              </select>
              <p className="mt-2 text-sm text-fog">
                {de ? "Wie viele KI-Ergebnisse akzeptierst du ohne Nachprompten?" : "How many AI results do you accept without re-prompting?"}
              </p>
            </div>
            <div>
              <label htmlFor="ai-iterations" className={labelClass}>
                {de ? "Prompt-Runden bis zum Ergebnis" : "Prompt rounds to a result"}
              </label>
              <select
                id="ai-iterations"
                value={aiUsage.avgIterations}
                onChange={(e) => setUsage({ avgIterations: Number(e.target.value) })}
                className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
              >
                <option value={1}>1</option>
                <option value={2}>2</option>
                <option value={3}>3</option>
                <option value={4}>4</option>
                <option value={5}>{de ? "5 oder mehr" : "5 or more"}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ai-context" className={labelClass}>
                {de ? "So pflegst du Kontext" : "How you keep context"}
              </label>
              <select
                id="ai-context"
                value={aiUsage.contextStyle}
                onChange={(e) => setUsage({ contextStyle: e.target.value as AiUsage["contextStyle"] })}
                className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
              >
                <option value="structured">{de ? "Strukturiert — Anweisungen, Kontext-Dateien, Templates" : "Structured — instructions, context files, templates"}</option>
                <option value="mixed">{de ? "Mal so, mal so" : "A bit of both"}</option>
                <option value="ad-hoc">{de ? "Ad hoc — jeder Chat startet bei null" : "Ad hoc — every chat starts from zero"}</option>
              </select>
            </div>
            <div>
              <label htmlFor="ai-rework" className={labelClass}>
                {de ? "Nacharbeit beim Client" : "Rework with clients"}
              </label>
              <select
                id="ai-rework"
                value={nearestBucket(aiUsage.reworkRate, REWORK_BUCKETS)}
                onChange={(e) => setUsage({ reworkRate: Number(e.target.value) })}
                className={`mt-2 ${inputClass} appearance-none [&>option]:bg-panel`}
              >
                <option value={3}>{de ? "Fast nie (unter 5 % der Lieferungen)" : "Almost never (under 5% of deliveries)"}</option>
                <option value={10}>{de ? "Selten (5–15 %)" : "Rarely (5–15%)"}</option>
                <option value={22}>{de ? "Manchmal (15–30 %)" : "Sometimes (15–30%)"}</option>
                <option value={40}>{de ? "Oft (über 30 %)" : "Often (over 30%)"}</option>
              </select>
            </div>
          </div>

          <div className="mt-6">
            <span className={labelClass}>
              {de ? "Werkzeuge, die du regelmäßig nutzt" : "Tools you use regularly"}
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {AI_TOOL_OPTIONS.map((tool) => {
                const active = aiUsage.tools.includes(tool.key);
                return (
                  <button
                    key={tool.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setUsage({
                        tools: active
                          ? aiUsage.tools.filter((t) => t !== tool.key)
                          : [...aiUsage.tools, tool.key],
                      })
                    }
                    className={`press rounded-full px-3.5 py-2 text-[13px] font-medium transition ${
                      active
                        ? "bg-ink text-night"
                        : "bg-ink/[0.05] text-ink hover:bg-ink/[0.09]"
                    }`}
                  >
                    {tool.label}
                  </button>
                );
              })}
            </div>
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="glass-btn inline-flex min-h-9 items-center rounded-full px-5 py-2 text-sm font-medium"
          >
            {de ? "Profil speichern" : "Save profile"}
          </button>
          {saved && (
            <p className="text-sm font-medium text-ink">
              {de ? "Gespeichert — vorerst lokal in deinem Browser (MVP)." : "Saved — for now locally in your browser (MVP)."}
            </p>
          )}
        </div>
      </form>

      {/* Konto & Daten: Export als JSON, Löschen nur nach Inline-
          Bestätigung mit der eigenen E-Mail-Adresse (kein window.confirm). */}
      <h2 className="font-display mt-14 text-lg font-medium text-ink">
        {de ? "Konto & Daten" : "Account & data"}
      </h2>
      <section className="card mt-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-md text-[15px] leading-relaxed text-mist">
            {de
              ? "Lade alle deine Daten als JSON herunter — Profil, Bewerbungen und Einstellungen."
              : "Download all your data as JSON — profile, applications and settings."}
          </p>
          <Button href="/api/account/export" variant="soft">
            {de ? "Meine Daten herunterladen (JSON)" : "Download my data (JSON)"}
          </Button>
        </div>
        <div className="mt-6">
          {!deleteOpen ? (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="press text-[15px] font-medium text-error transition hover:opacity-80"
            >
              {de ? "Konto löschen" : "Delete account"}
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="max-w-md text-[15px] leading-relaxed text-mist">
                {de
                  ? "Das löscht dein Konto und alle deine Daten endgültig. Bitte gib zur Bestätigung deine E-Mail-Adresse ein."
                  : "This permanently deletes your account and all your data. Please enter your email address to confirm."}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  type="email"
                  value={deleteEmail}
                  onChange={(e) => setDeleteEmail(e.target.value)}
                  placeholder={de ? "E-Mail-Adresse" : "Email address"}
                  autoComplete="email"
                  aria-label={de ? "E-Mail-Adresse zur Bestätigung" : "Email address to confirm"}
                  className="field h-[46px] max-w-xs text-base"
                />
                <button
                  type="button"
                  onClick={deleteAccount}
                  disabled={deleteBusy || deleteEmail.trim().length === 0}
                  className="btn press min-h-[46px] bg-[#c62f3b] px-5 text-[15px] text-white disabled:opacity-50"
                >
                  {deleteBusy
                    ? de
                      ? "Einen Moment …"
                      : "One moment …"
                    : de
                      ? "Endgültig löschen"
                      : "Permanently delete"}
                </button>
                <Button
                  variant="soft"
                  onClick={() => {
                    setDeleteOpen(false);
                    setDeleteEmail("");
                    setDeleteError("");
                  }}
                  className="min-h-[46px]"
                >
                  {de ? "Abbrechen" : "Cancel"}
                </Button>
              </div>
              {deleteError && (
                <p className="text-sm text-error" role="alert">
                  {deleteError}
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
