/**
 * Zweisprachigkeit DE/EN (Nutzer-Vorgabe 9. Dez. 2026):
 * NUR Deutsch und Englisch. Erkennung beim ersten Besuch über das Land
 * (Vercel-IP-Geolocation: DACH → Deutsch, sonst Englisch), Browser-Sprache
 * als Fallback. Die Wahl wird im Cookie `myulo-lang` gespeichert (und im
 * angemeldeten Profil gespiegelt); der manuelle DE/EN-Umschalter schlägt
 * die Erkennung immer. Keine URL-Pfade pro Sprache — Sprache läuft über
 * Cookie + Context. Rechtstexte bleiben deutsch (mit EN-Hinweis).
 */

export type Lang = "de" | "en";

/** Zweisprachiger String (Deutsch + Englisch) — die Währung aller UI-Texte. */
export type Bi = { de: string; en: string };

export const LANG_COOKIE = "myulo-lang";
export const LANG_STORAGE_KEY = "myulo-lang";

const DACH = new Set(["DE", "AT", "CH", "LI"]);

/** Erkennung: Land zuerst (DACH → de, anderes Land → en), sonst Browser-Sprache. */
export function detectLang(
  country: string | null | undefined,
  acceptLanguage: string | null | undefined,
): Lang {
  if (country) {
    return DACH.has(country.toUpperCase()) ? "de" : "en";
  }
  if (acceptLanguage) {
    const first = acceptLanguage.split(",")[0]?.trim().toLowerCase() ?? "";
    if (first.startsWith("de")) return "de";
  }
  return "en";
}

export function isLang(value: string | null | undefined): value is Lang {
  return value === "de" || value === "en";
}

/** Server-Seite: Sprache aus Cookie, sonst Erkennung (Land/Browser). */
export async function getLang(): Promise<Lang> {
  const { cookies, headers } = await import("next/headers");
  const cookieStore = await cookies();
  const saved = cookieStore.get(LANG_COOKIE)?.value;
  if (isLang(saved)) return saved;
  const headerStore = await headers();
  return detectLang(
    headerStore.get("x-vercel-ip-country"),
    headerStore.get("accept-language"),
  );
}

/** Kleine Helfer für zweisprachige Inhalts-Objekte: `pick(lang, {de, en})`. */
export function pick<T>(lang: Lang, pair: { de: T; en: T }): T {
  return pair[lang];
}
