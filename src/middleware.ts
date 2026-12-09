import { NextResponse, type NextRequest } from "next/server";
import { LANG_COOKIE, detectLang, isLang } from "@/lib/i18n";

/**
 * Zwei Aufgaben:
 * 1. /favicon.ico ist als Route nicht registrierbar (reservierter Metadata-
 *    Dateiname) und als Binärdatei nicht im Repo — deshalb hier auf das
 *    generierte PNG-Icon (/icon) umschreiben.
 * 2. Sprache beim ersten Besuch erkennen und als Cookie ablegen:
 *    Land aus der Vercel-IP-Geolocation (DACH → Deutsch, sonst Englisch),
 *    Browser-Sprache als Fallback. Ein vorhandenes Cookie (manuelle Wahl
 *    oder frühere Erkennung) wird nie überschrieben.
 */
export function middleware(req: NextRequest) {
  if (req.nextUrl.pathname === "/favicon.ico") {
    const url = req.nextUrl.clone();
    url.pathname = "/icon";
    return NextResponse.rewrite(url);
  }
  const saved = req.cookies.get(LANG_COOKIE)?.value;
  if (isLang(saved)) return NextResponse.next();
  const lang = detectLang(
    req.headers.get("x-vercel-ip-country"),
    req.headers.get("accept-language"),
  );
  const res = NextResponse.next();
  res.cookies.set(LANG_COOKIE, lang, {
    path: "/",
    maxAge: 31_536_000,
    sameSite: "lax",
  });
  return res;
}

export const config = {
  matcher: [
    "/favicon.ico",
    // Alles außer API, Next-Interna und statischen Dateien.
    "/((?!api|_next/static|_next/image|icons/|logos/|manifest.webmanifest|sw.js).*)",
  ],
};
