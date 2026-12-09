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

/** Sichtbarer DE/EN-Umschalter (Header, App-Kopf, Profil). */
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
