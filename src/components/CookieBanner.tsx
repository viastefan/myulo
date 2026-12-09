"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/Lang";

/**
 * Cookie-Banner (Paket 2, Nutzer-Vorgabe 9. Dez. 2026): ganz klein,
 * exakt im Website-Stil — ultra seriös, ultra modern. KEIN Cookie-
 * Icon, keine bunte Fläche: eine schmale, ruhige Karte unten links
 * mit einem kurzen Satz und zwei Buttons („Verstanden" / „Ablehnen",
 * Buttons schwarz nach der Button-Regel). Die Wahl wird im
 * localStorage gespeichert; danach kommt der Banner nicht wieder.
 * Myulo setzt ohnehin nur technisch notwendige Cookies (Session,
 * Sprache, Theme) — der Text sagt genau das, ehrlich und kurz.
 */

const CONSENT_KEY = "myulo-cookie-consent";

export default function CookieBanner() {
  const { lang } = useLang();
  const de = lang === "de";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(CONSENT_KEY)) {
        /* Kurz verzögert einblenden, damit der Banner nicht mit dem
           ersten Paint konkurriert. */
        const t = window.setTimeout(() => setVisible(true), 900);
        return () => window.clearTimeout(t);
      }
    } catch {
      // Ohne Storage kein Banner (kein Dauerzustand möglich).
    }
  }, []);

  function choose(value: "accepted" | "declined") {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // ignorieren — Banner schließt trotzdem
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="region"
      aria-label={de ? "Cookie-Hinweis" : "Cookie notice"}
      className="animate-pop-in fixed bottom-4 left-4 z-[60] w-[min(92vw,340px)] rounded-[18px] bg-panel p-4 shadow-[0_20px_44px_-18px_rgba(0,0,0,0.4)] ring-1 ring-ink/10 sm:bottom-5 sm:left-5"
    >
      <p className="text-[13px] leading-relaxed text-mist">
        {de
          ? "Myulo nutzt nur technisch notwendige Cookies — für Anmeldung, Sprache und Darstellung. Kein Tracking."
          : "Myulo only uses technically necessary cookies — for sign-in, language and display. No tracking."}
      </p>
      <div className="mt-3.5 flex items-center gap-2">
        <button
          type="button"
          onClick={() => choose("accepted")}
          className="inline-flex min-h-9 items-center rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-night transition hover:bg-ink/85"
        >
          {de ? "Verstanden" : "Got it"}
        </button>
        <button
          type="button"
          onClick={() => choose("declined")}
          className="inline-flex min-h-9 items-center rounded-full px-3.5 py-2 text-[13px] font-medium text-mist transition hover:text-ink"
        >
          {de ? "Ablehnen" : "Decline"}
        </button>
      </div>
    </div>
  );
}
