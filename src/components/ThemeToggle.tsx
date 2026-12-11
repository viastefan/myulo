"use client";

import { useEffect, useState } from "react";

type Theme = "dark" | "light";

function useTheme() {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => {
    setTheme(
      document.documentElement.dataset.theme === "light" ? "light" : "dark",
    );
  }, []);

  function apply(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("myulo-theme", next);
    } catch {
      // Speichern optional – Umschalten funktioniert trotzdem
    }
    setTheme(next);
  }

  return { theme, apply };
}

/**
 * Dezenter Light-/Darkmode-Schalter (Sonne/Mond) für kompakte Stellen (App-Shell).
 * Die initiale Theme setzt das Inline-Script im Head (kein Flackern);
 * hier wird nur umgeschaltet und die Wahl in localStorage gespeichert.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, apply } = useTheme();

  return (
    <button
      type="button"
      onClick={() => apply(theme === "dark" ? "light" : "dark")}
      aria-label={
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      }
      title={theme === "dark" ? "Light mode" : "Dark mode"}
      className={`hit-44 flex h-9 w-9 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink ${className}`}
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

/**
 * Ruhiger Theme-Schalter für den Footer: zwei Text-Optionen „Hell / Dunkel",
 * die aktive ist gesetzt, die andere dezent. Kein Icon, keine Kachel.
 */
export function ThemeSwitch() {
  const { theme, apply } = useTheme();

  const optionClass = (active: boolean) =>
    `py-1 text-sm transition ${
      active ? "font-medium text-ink" : "text-fog hover:text-mist"
    }`;

  return (
    <div
      className="flex items-center gap-3"
      role="group"
      aria-label="Appearance: light or dark"
    >
      <button
        type="button"
        onClick={() => apply("light")}
        aria-pressed={theme === "light"}
        className={optionClass(theme === "light")}
      >
        Light
      </button>
      <span className="h-3.5 w-px bg-ink/15" aria-hidden="true" />
      <button
        type="button"
        onClick={() => apply("dark")}
        aria-pressed={theme === "dark"}
        className={optionClass(theme === "dark")}
      >
        Dark
      </button>
    </div>
  );
}
