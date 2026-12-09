"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LangToggle, useLang } from "@/components/Lang";
import { ThemeSwitch } from "@/components/ThemeToggle";
import type { Bi } from "@/lib/i18n";

/**
 * Kopfzeile OHNE eigene Navigations-Leiste (Masterbrand-Umbau):
 * Links der Schriftzug, rechts Sprache, Anmelden, Wartelisten-CTA und
 * der Menü-Knopf — die GESAMTE Navigation steht im Menü oben rechts,
 * auf jeder Bildschirmgröße. Ins Menü sind auch die Links gewandert,
 * die früher in der Fußzeile standen (Produkt, Doku, Rechtliches,
 * Social) — die Website hat keinen Footer mehr.
 */
const mainLinks: { href: string; label: Bi }[] = [
  { href: "/plattformen", label: { de: "Plattformen", en: "Platforms" } },
  { href: "/preise", label: { de: "Preise", en: "Pricing" } },
  { href: "/faq", label: { de: "FAQ", en: "FAQ" } },
  { href: "/roadmap", label: { de: "Roadmap", en: "Roadmap" } },
];

const groups: {
  title: Bi;
  links: { href: string; label: Bi; external?: boolean }[];
}[] = [
  {
    title: { de: "Doku", en: "Docs" },
    links: [
      { href: "/docs", label: { de: "Dokumentation", en: "Documentation" } },
      { href: "/docs/erste-schritte", label: { de: "Erste Schritte", en: "Getting started" } },
      { href: "/docs/clients", label: { de: "Für Clients", en: "For clients" } },
      { href: "/docs/trust-record", label: { de: "Trust Record", en: "Trust Record" } },
      { href: "/docs/score", label: { de: "Score & Flow", en: "Score & flow" } },
      { href: "/support", label: { de: "Support", en: "Support" } },
      { href: "/ueber-myulo", label: { de: "Über Myulo", en: "About Myulo" } },
    ],
  },
  {
    title: { de: "Rechtliches", en: "Legal" },
    links: [
      { href: "/impressum", label: { de: "Impressum", en: "Imprint" } },
      { href: "/datenschutz", label: { de: "Datenschutz", en: "Privacy Policy" } },
      { href: "/agb", label: { de: "AGB", en: "Terms" } },
    ],
  },
  {
    title: { de: "Social", en: "Social" },
    links: [
      { href: "https://www.instagram.com/myuloai", label: { de: "Instagram @myuloai", en: "Instagram @myuloai" }, external: true },
      { href: "https://www.instagram.com/howclaudeai/", label: { de: "Instagram @howclaudeai", en: "Instagram @howclaudeai" }, external: true },
      { href: "https://forma-si.de", label: { de: "forma-si.de", en: "forma-si.de" }, external: true },
    ],
  },
];

export default function SiteHeader() {
  const { lang } = useLang();
  const de = lang === "de";
  /* open = Zielzustand der Animation, mounted = Panel ist im DOM.
     Beim Schließen läuft erst die Ausfahr-Animation, dann wird ausgehängt. */
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const timer = useRef<number | null>(null);

  function openMenu() {
    if (timer.current) window.clearTimeout(timer.current);
    setMounted(true);
    /* Erst im übernächsten Frame die Ziel-Klassen setzen, damit die Transition läuft */
    requestAnimationFrame(() =>
      requestAnimationFrame(() => setOpen(true)),
    );
  }

  function closeMenu() {
    if (timer.current) window.clearTimeout(timer.current);
    setOpen(false);
    timer.current = window.setTimeout(() => setMounted(false), 320);
  }

  function toggleMenu() {
    if (open) closeMenu();
    else openMenu();
  }

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  useEffect(() => {
    if (!mounted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  return (
    <header className="sticky top-0 z-40 bg-night/75 backdrop-blur-md">
      <div className="relative z-40 mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-5 sm:h-16 sm:px-8 lg:px-10">
        {/* Schriftzug links — keine Inline-Navigation mehr */}
        <Link
          href="/"
          className="font-display shrink-0 text-[19px] font-semibold tracking-[-0.01em] text-ink"
          aria-label="Myulo – back to the homepage"
          onClick={() => {
            if (mounted) closeMenu();
          }}
        >
          Myulo
        </Link>

        {/* Rechts: Sprache, Anmelden, Primär-CTA und der Menü-Knopf
            (auf jeder Größe — das Menü trägt die ganze Navigation) */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LangToggle />
          <Link
            href="/login"
            className="px-2 py-1.5 text-sm font-medium text-ink transition hover:opacity-60"
          >
            {de ? "Anmelden" : "Sign in"}
          </Link>
          <Link
            href="/#warteliste"
            className="ml-1 hidden min-h-9 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night transition hover:bg-ink/85 md:inline-flex"
          >
            {de ? "Auf die Warteliste" : "Join the waitlist"}
          </Link>

          {/* Menü-Knopf: feine, dünne Striche, kleines Ziel — immer sichtbar */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={toggleMenu}
          >
            <span className="relative block h-[8px] w-4" aria-hidden="true">
              <span
                className={`absolute left-0 block h-px w-full rounded bg-current transition-all duration-300 ease-out ${
                  open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 block h-px w-full rounded bg-current transition-all duration-300 ease-out ${
                  open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {mounted && (
        <>
          {/* Backdrop: dunkelt die Seite hinter dem Menü ab, Klick schließt */}
          <div
            aria-hidden="true"
            onClick={closeMenu}
            className={`absolute inset-x-0 top-full z-30 h-screen bg-black/60 transition-opacity duration-300 ease-out ${
              open ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Menü-Panel: mobil volle Breite unter dem Header, ab sm eine
              ruhige Karte oben rechts. Fährt weich aus und wieder ein. */}
          <nav
            className={`absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4.5rem)] overflow-y-auto bg-night shadow-[0_32px_56px_-20px_rgba(0,0,0,0.55)] transition-all duration-300 ease-out sm:inset-x-auto sm:top-[calc(100%+8px)] sm:right-5 sm:w-[min(430px,calc(100vw-2.5rem))] sm:rounded-[24px] sm:ring-1 sm:ring-ink/10 lg:right-[max(1.25rem,calc((100vw-1200px)/2+2.5rem))] ${
              open
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            }`}
            aria-label="Main navigation"
          >
            <div className="w-full px-5 pt-2 pb-6 sm:px-6">
              {/* Haupt-Navigation */}
              <div>
                {mainLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="font-display flex min-h-[52px] items-center text-base font-medium text-ink"
                  >
                    {link.label[lang]}
                  </Link>
                ))}
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="font-display flex min-h-[52px] items-center text-base font-medium text-ink"
                >
                  {de ? "Anmelden" : "Sign in"}
                </Link>
              </div>

              {/* Gruppen: Doku, Rechtliches, Social — früher Fußzeile,
                  jetzt hier im Menü auffindbar */}
              {groups.map((group) => (
                <div key={group.title.en} className="pt-6">
                  <p className="text-xs font-medium tracking-wider text-fog uppercase">
                    {group.title[lang]}
                  </p>
                  <ul className="mt-2 grid grid-cols-2 gap-x-4">
                    {group.links.map((link) => (
                      <li key={link.href}>
                        {link.external ? (
                          <a
                            href={link.href}
                            onClick={closeMenu}
                            className="inline-block py-2 text-sm font-medium text-mist transition hover:text-ink"
                          >
                            {link.label[lang]}
                          </a>
                        ) : (
                          <Link
                            href={link.href}
                            onClick={closeMenu}
                            className="inline-block py-2 text-sm font-medium text-mist transition hover:text-ink"
                          >
                            {link.label[lang]}
                          </Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="pt-5">
                <Link
                  href="/#warteliste"
                  onClick={closeMenu}
                  className="flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                >
                  {de ? "Auf die Warteliste" : "Join the waitlist"}
                </Link>
              </div>

              {/* Fuß des Menüs: Erscheinungsbild + Copyright */}
              <div className="flex items-center justify-between pt-6">
                <p className="text-sm text-fog">© 2026 Myulo</p>
                <ThemeSwitch />
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
