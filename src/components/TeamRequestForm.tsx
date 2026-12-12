"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/Lang";

type Status = "idle" | "sending" | "done" | "error";

/**
 * Team-Anfrage vormerken (Masterplan Kap. 20.8, Phase 1).
 * Client: beschreibt ein Vorhaben + Team-Größe + Wunsch-Rollen.
 * Freelancer: hinterlegt Rollen/Skills als Mitwirkende:r.
 * Ehrlich: Es wird nur vorgemerkt — keine Zusammenstellung, kein
 * Vorschlag. Der Erfolgstext sagt genau das.
 */
export default function TeamRequestForm({ role }: { role: "freelancer" | "client" }) {
  const { lang } = useLang();
  const de = lang === "de";
  const router = useRouter();
  const isClient = role === "client";

  const [project, setProject] = useState("");
  const [teamSize, setTeamSize] = useState(3);
  const [roles, setRoles] = useState("");
  const [start, setStart] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const inputClass = "field h-[48px]";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/team-requests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project, teamSize, roles, start }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Request failed");
      }
      setStatus("done");
      router.refresh();
    } catch {
      setStatus("error");
      setError(
        de
          ? "Das hat gerade nicht geklappt. Bitte versuch es noch einmal."
          : "That didn't go through. Please try again.",
      );
    }
  }

  if (status === "done") {
    return (
      <div className="card mt-8 flex max-w-xl flex-col items-center px-6 py-14 text-center">
        <svg viewBox="0 0 52 52" className="h-16 w-16 text-petrol" aria-hidden="true">
          <circle cx="26" cy="26" r="24" fill="none" stroke="currentColor" strokeWidth="2" className="success-circle" />
          <path d="M16 27.5 L23.5 35 L37 19" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="success-check" />
        </svg>
        <p className="font-display mt-5 text-xl font-semibold text-ink">
          {de ? "Vorgemerkt." : "Noted."}
        </p>
        <p className="mt-1.5 max-w-xs text-[15px] leading-relaxed text-mist">
          {de
            ? "Deine Team-Anfrage ist gespeichert. Team-Aufträge sind noch in Entwicklung — wir schreiben dir, sobald die Zusammenstellung startet."
            : "Your team request is saved. Team jobs are still in development — we'll email you as soon as team assembly starts."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 flex max-w-xl flex-col gap-2.5">
      {isClient && (
        <>
          <textarea
            value={project}
            onChange={(e) => setProject(e.target.value)}
            required
            rows={4}
            placeholder={
              de
                ? "Was soll entstehen? Ein Satz oder zwei genügen — z. B. „Kundenportal neu bauen, Launch im Frühjahr.“"
                : "What needs to be built? A sentence or two is enough — e.g. “Rebuild our customer portal, launch in spring.”"
            }
            className="field resize-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1.5">
              <span className="px-1 text-[13px] font-medium text-fog">
                {de ? "Team-Größe" : "Team size"}
              </span>
              <select
                value={teamSize}
                onChange={(e) => setTeamSize(Number(e.target.value))}
                className="field h-[48px] appearance-none [&>option]:bg-panel"
              >
                {[2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n} {de ? "Personen" : "people"}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="px-1 text-[13px] font-medium text-fog">
                {de ? "Start" : "Start"}
              </span>
              <input
                value={start}
                onChange={(e) => setStart(e.target.value)}
                placeholder={de ? "z. B. ab Januar" : "e.g. from January"}
                className={inputClass}
              />
            </label>
          </div>
        </>
      )}
      <input
        value={roles}
        onChange={(e) => setRoles(e.target.value)}
        required={!isClient}
        placeholder={
          isClient
            ? de
              ? "Wunsch-Rollen (optional) — z. B. Frontend, Backend, Design"
              : "Roles you'd like (optional) — e.g. frontend, backend, design"
            : de
              ? "Deine Rollen / Skills — z. B. Frontend, React, TypeScript"
              : "Your roles / skills — e.g. frontend, React, TypeScript"
        }
        className={inputClass}
      />
      {!isClient && (
        <input
          value={start}
          onChange={(e) => setStart(e.target.value)}
          placeholder={de ? "Verfügbar ab (optional) — z. B. ab sofort" : "Available from (optional) — e.g. right away"}
          className={inputClass}
        />
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 inline-flex h-[52px] w-full items-center justify-center rounded-full bg-ink px-5 text-base font-medium text-night transition hover:bg-ink/85 disabled:opacity-60"
      >
        {status === "sending"
          ? de
            ? "Wird gespeichert …"
            : "Saving …"
          : de
            ? "Team-Anfrage vormerken"
            : "Save team request"}
      </button>
      {error && (
        <p className="pt-1 text-sm text-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
