"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  LANG_COOKIE,
  LANG_STORAGE_KEY,
  isLang,
  type Lang,
} from "@/lib/i18n";

const LangContext = createContext<{
  lang: Lang;
  setLang: (l: Lang) => void;
}>({ lang: "en", setLang: () => {} });

export function useLang() {
  return useContext(LangContext);
}

/**
 * Hält die Sprache im Client: Startwert kommt vom Server (Cookie/
 * Erkennung). Eine gespeicherte manuelle Wahl (localStorage) schlägt
 * ihn; Umschalten schreibt Cookie + localStorage und lädt die
 * Server-Komponenten neu, damit auch serverseitige Inhalte wechseln.
 */
export function LangProvider({
  initial,
  children,
}: {
  initial: Lang;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [lang, setLangState] = useState<Lang>(initial);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LANG_STORAGE_KEY);
      if (isLang(stored) && stored !== initial) {
        setLangState(stored);
        document.cookie = `${LANG_COOKIE}=${stored}; path=/; max-age=31536000; samesite=lax`;
        document.documentElement.lang = stored;
        router.refresh();
      }
    } catch {
      // kein Storage verfügbar — Server-Wert gilt
    }
    // Nur beim ersten Laden prüfen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      try {
        localStorage.setItem(LANG_STORAGE_KEY, next);
      } catch {
        // ignorieren — Cookie trägt die Wahl trotzdem
      }
      document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
      document.documentElement.lang = next;
      router.refresh();
    },
    [router],
  );

  return (
    <LangContext.Provider value={{ lang, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

/**
 * Sprachumschalter für den FOOTER (Paket 2, 9. Dez. 2026): kleine
 * Weltkugel + „Deutsch / English" als ruhiges Text-Element — der
 * Umschalter ist aus dem Header hierher gewandert, damit der Kopf
 * der Seite ruhig bleibt. Die aktive Sprache steht in ink, die
 * andere in fog mit Hover.
 */
export function LangFooterSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  const option = (value: Lang, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setLang(value)}
      aria-pressed={lang === value}
      className={`hit-44 transition ${
        lang === value ? "font-medium text-ink" : "text-fog hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
  return (
    <span
      className={`inline-flex items-center gap-2 text-[12.5px] text-fog ${className}`}
      role="group"
      aria-label={lang === "de" ? "Sprache" : "Language"}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-[15px] w-[15px] shrink-0"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a15 15 0 0 1 0 18" />
        <path d="M12 3a15 15 0 0 0 0 18" />
      </svg>
      {option("de", "Deutsch")}
      <span aria-hidden="true" className="text-fog/60">
        ·
      </span>
      {option("en", "English")}
    </span>
  );
}

/** Sichtbarer DE/EN-Umschalter (App-Kopf, Profil). */
export function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  const option = (value: Lang, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setLang(value)}
      aria-pressed={lang === value}
      className={`press rounded-full px-2.5 py-1 text-[13px] font-semibold tracking-wide transition ${
        lang === value ? "bg-ink text-night" : "text-mist hover:text-ink"
      }`}
    >
      {label}
    </button>
  );
  return (
    <span
      className={`inline-flex items-center gap-0.5 rounded-full bg-ink/[0.05] p-0.5 ${className}`}
      role="group"
      aria-label={lang === "de" ? "Sprache" : "Language"}
    >
      {option("de", "DE")}
      {option("en", "EN")}
    </span>
  );
}
