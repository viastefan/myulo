"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/Lang";

/**
 * Mobile Aktionsleiste (Nutzer-Vorgabe 10. Dez. 2026, 01:03 Uhr):
 * Statt der schwebenden Support-Pille (mobil entfernt) und statt
 * einer Floating Bar im App-Muster bekommt die mobile WEBSITE eine
 * schlanke, feste Leiste unten — deckend in der Theme-Fläche (kein
 * Liquid Glass), mit Safe-Area-Abstand. Links der Primär-Button
 * (Warteliste, auf der Login-Seite: zur App), rechts der dezente
 * „App öffnen"-Einstieg (Web-App/PWA). Nur mobil (md:hidden);
 * Desktop unverändert. Solange die Leiste gemountet ist, trägt der
 * body die Klasse .mobile-bar-pad, damit kein Inhalt verdeckt wird
 * (Regel in globals.css). In der Web-App (/app) wird sie nicht
 * eingebunden (dort gibt es kein SiteEnd).
 */
export default function MobileActionBar() {
  const { lang } = useLang();
  const de = lang === "de";
  const pathname = usePathname() ?? "/";
  const onLogin = pathname === "/login";

  useEffect(() => {
    document.body.classList.add("mobile-bar-pad");
    return () => {
      document.body.classList.remove("mobile-bar-pad");
    };
  }, []);

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-night md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-2.5">
        {onLogin ? (
          <Link
            href="/app"
            className="btn btn-primary min-h-[40px] px-5 text-sm"
          >
            {de ? "Zur App" : "Open the app"}
          </Link>
        ) : (
          <Link
            href="/#warteliste"
            className="btn btn-primary min-h-[40px] px-5 text-sm"
          >
            {de ? "Auf die Warteliste" : "Join the waitlist"}
          </Link>
        )}
        {!onLogin && (
          <Link
            href="/login"
            className="px-2 py-2 text-sm font-medium text-mist transition hover:text-ink"
          >
            {de ? "App öffnen" : "Open app"}
          </Link>
        )}
      </div>
    </div>
  );
}
