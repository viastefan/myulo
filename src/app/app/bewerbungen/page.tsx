"use client";

import { useState } from "react";
import { demoApplications } from "@/lib/data";

const statusClass: Record<string, string> = {
  "Entwurf bereit": "bg-ink text-night",
  Gesendet: "bg-ink/12 text-ink",
  "Antwort erhalten": "bg-ink/20 text-ink",
  Abgelehnt: "bg-transparent text-fog ring-1 ring-ink/15",
};

export default function BewerbungenPage() {
  const [openId, setOpenId] = useState<string | null>(
    demoApplications.find((a) => a.draft)?.id ?? null,
  );

  return (
    <>
      <h1 className="font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
        Deine Bewerbungen
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Demo-Daten: Jede Bewerbung an einem Ort – egal, von welcher Plattform
        das Projekt kam. Nichts geht ohne deine Freigabe raus. Der erste
        Entwurf ist aufgeklappt, damit du siehst, wie ein Myulo-Entwurf
        aussieht.
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl bg-panel ring-1 ring-ink/8">
        <div className="hidden grid-cols-[1fr_140px_150px_170px] gap-4 border-b border-ink/8 px-6 py-4 text-xs font-semibold tracking-wider text-fog uppercase sm:grid">
          <span>Projekt</span>
          <span>Plattform</span>
          <span>Gesendet</span>
          <span>Status</span>
        </div>
        <div className="divide-y divide-ink/6">
          {demoApplications.map((a) => {
            const isOpen = openId === a.id;
            return (
              <div key={a.id} className="px-6 py-5">
                <div className="grid gap-2 sm:grid-cols-[1fr_140px_150px_170px] sm:gap-4">
                  <p className="font-display font-bold text-ink">{a.project}</p>
                  <p className="text-sm text-mist">{a.platform}</p>
                  <p className="text-sm text-mist">{a.sentAt}</p>
                  <p>
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${statusClass[a.status]}`}
                    >
                      {a.status}
                    </span>
                  </p>
                </div>
                <p className="mt-2 text-sm text-fog">{a.note}</p>

                {a.draft && (
                  <>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : a.id)}
                      aria-expanded={isOpen}
                      className="mt-3 rounded-lg bg-ink/8 px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/12 transition hover:bg-ink/12"
                    >
                      {isOpen ? "Entwurf zuklappen" : "Entwurf lesen"}
                    </button>
                    {isOpen && (
                      <div className="mt-4 rounded-2xl bg-night/70 p-5 ring-1 ring-ink/8 sm:p-6">
                        <p className="text-xs font-semibold tracking-wider text-fog uppercase">
                          Bewerbungsentwurf – Beispiel
                        </p>
                        <div className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-mist">
                          {a.draft}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-3">
                          <span className="rounded-full bg-ink text-night px-4 py-2 text-sm font-semibold">
                            Freigeben &amp; senden
                          </span>
                          <span className="rounded-full px-4 py-2 text-sm font-semibold text-mist ring-1 ring-ink/20">
                            Entwurf anpassen
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
