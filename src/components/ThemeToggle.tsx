"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

/**
 * Dezenter Light-/Darkmode-Schalter (Sonne/Mond).
 * Die initiale Theme setzt das Inline-Script im Head (kein Flackern);
 * hier wird nur umgeschaltet und die Wahl in localStorage gespeichert.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    setTheme(
      document.documentElement.dataset.theme === "light" ? "light" : "dark",
    );
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("myulo-theme", next);
    } catch {
      // Speichern optional – Umschalten funktioniert trotzdem
    }
    setTheme(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        theme === "dark" ? "Zum Lightmode wechseln" : "Zum Darkmode wechseln"
      }
      title={theme === "dark" ? "Lightmode" : "Darkmode"}
      className={`flex h-9 w-9 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink ${className}`}
    >
      {theme === "dark" ? (
        /* Sonne (im Darkmode: Wechsel zu hell) */
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5 5l1.6 1.6M17.4 17.4L19 19M19 5l-1.6 1.6M6.6 17.4L5 19" />
        </svg>
      ) : (
        /* Mond (im Lightmode: Wechsel zu dunkel) */
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[18px] w-[18px]"
          aria-hidden="true"
        >
          <path d="M20.4 14.2A8.5 8.5 0 0 1 9.8 3.6a8.5 8.5 0 1 0 10.6 10.6Z" />
        </svg>
      )}
    </button>
  );
}
