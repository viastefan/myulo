"use client";

import { useState } from "react";

const faqs = [
  {
    q: "Was ist Myulo?",
    a: "Myulo sammelt die Projekte aller großen Freelancer-Plattformen in einer Ansicht, bewertet sie gegen dein Profil und schreibt die Bewerbung gleich mit. Du prüfst nur noch und gibst mit einem Klick frei.",
  },
  {
    q: "Was kostet es?",
    a: "Free ist für immer kostenlos (1 Plattform). Basis kostet 29 € im Monat für alle Plattformen inklusive Bewerbungsentwürfen, Pro 59 € mit priorisierten Matches. Monatlich kündbar.",
  },
  {
    q: "Wie funktioniert die Anbindung?",
    a: "Du richtest bei deinen Plattformen (z. B. GULP, freelancermap, Malt) deine normalen Projekt-Alerts ein und leitest sie an deine persönliche Myulo-Adresse weiter. Kein Scraping, kein Passwort bei uns – deine Accounts bleiben sicher.",
  },
  {
    q: "Wann startet es?",
    a: "Myulo startet als geschlossene Beta mit wenigen Plätzen. Trag dich auf der Warteliste ein – wir melden uns per E-Mail, sobald dein Platz frei wird.",
  },
];

export default function SupportChat() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="fixed right-5 bottom-5 z-50 flex flex-col items-end gap-3 sm:right-6 sm:bottom-6">
      {open && (
        <div className="animate-pop-in w-[min(92vw,360px)] overflow-hidden rounded-3xl bg-panel-2 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.75)] ring-1 ring-white/12">
          <div className="flex items-center justify-between border-b border-white/8 px-5 py-4">
            <div>
              <p className="font-display text-base font-semibold text-white">
                Fragen? Wir helfen gern.
              </p>
              <p className="mt-0.5 text-xs text-fog">
                Die häufigsten Antworten – sofort, ohne Warten.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Support-Chat schließen"
              className="rounded-full p-1.5 text-mist transition hover:bg-white/8 hover:text-white"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
              >
                <path d="M5 5 L 19 19 M19 5 L 5 19" />
              </svg>
            </button>
          </div>

          <div className="max-h-[46vh] divide-y divide-white/6 overflow-y-auto px-5">
            {faqs.map((f, i) => (
              <div key={f.q} className="py-1.5">
                <button
                  type="button"
                  onClick={() => setActive(active === i ? null : i)}
                  className="flex w-full items-center justify-between gap-3 py-2 text-left"
                >
                  <span
                    className={`text-sm font-medium transition ${
                      active === i ? "text-white" : "text-mist hover:text-white"
                    }`}
                  >
                    {f.q}
                  </span>
                  <span
                    className={`text-fog transition-transform duration-300 ${
                      active === i ? "rotate-45" : ""
                    }`}
                  >
                    +
                  </span>
                </button>
                {active === i && (
                  <p className="animate-fade-in pr-4 pb-3 text-sm leading-relaxed text-mist">
                    {f.a}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="border-t border-white/8 px-5 py-4">
            <p className="text-sm leading-relaxed text-mist">
              Nicht dabei? Schreib uns einfach:
            </p>
            <a
              href="mailto:stefandirnberger@viawen.com"
              className="mt-1 inline-block text-sm font-medium text-steel underline decoration-steel/40 underline-offset-4 transition hover:decoration-steel"
            >
              stefandirnberger@viawen.com
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label={open ? "Support-Chat schließen" : "Support-Chat öffnen"}
        className="flex items-center gap-2.5 rounded-full bg-white py-3 pr-5 pl-4 text-sm font-medium text-night shadow-[0_16px_35px_-10px_rgba(0,0,0,0.7)] transition hover:bg-white/85"
      >
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
        </svg>
        Support
      </button>
    </div>
  );
}
