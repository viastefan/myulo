"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { LangToggle, useLang } from "@/components/Lang";
import type { Bi } from "@/lib/i18n";

const navLinks: { href: string; label: Bi }[] = [
  { href: "/plattformen", label: { de: "Plattformen", en: "Platforms" } },
  { href: "/preise", label: { de: "Preise", en: "Pricing" } },
  { href: "/docs", label: { de: "Doku", en: "Docs" } },
  { href: "/faq", label: { de: "FAQ", en: "FAQ" } },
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
        {/* Logo links, daneben die Desktop-Navigation (Cursor-Muster:
            ruhige Text-Links in der Kopfzeile statt Burger auf Desktop) */}
        <div className="flex items-center gap-10">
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
          <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-mist transition hover:text-ink/60"
              >
                {link.label[lang]}
              </Link>
            ))}
          </nav>
        </div>

        {/* Rechts: Sprache, Anmelden + Primär-CTA (Desktop), Burger nur mobil */}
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

          {/* Burger: feine, dünne Striche, kleines Ziel — nur mobil */}
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition hover:bg-ink/5 md:hidden"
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

          {/* Menü-Panel: fährt weich unter dem Header aus und wieder ein */}
          <nav
            className={`absolute inset-x-0 top-full z-40 bg-night shadow-[0_32px_56px_-20px_rgba(0,0,0,0.55)] transition-all duration-300 ease-out ${
              open
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0"
            }`}
            aria-label="Main navigation"
          >
            <div className="w-full px-5 pt-2 pb-6 sm:px-8">
              <div>
                {navLinks.map((link) => (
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
              <div className="pt-5">
                <Link
                  href="/#warteliste"
                  onClick={closeMenu}
                  className="flex min-h-9 items-center justify-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                >
                  {de ? "Auf die Warteliste" : "Join the waitlist"}
                </Link>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
