"use client";

import { useState } from "react";
import Link from "next/link";
import { LogoLockup } from "@/components/LogoMark";
import ThemeToggle from "@/components/ThemeToggle";

const navLinks = [
  { href: "/plattformen", label: "Plattformen" },
  { href: "/preise", label: "Preise" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-night/75 backdrop-blur-md">
      <div className="shell flex h-[52px] items-center justify-between gap-4">
        {/* Links: Logo + Navigation als eine ruhige Gruppe */}
        <div className="flex min-w-0 items-center gap-7">
          <Link
            href="/"
            className="flex shrink-0 items-center"
            aria-label="Myulo – zur Startseite"
            onClick={() => setOpen(false)}
          >
            <LogoLockup />
          </Link>

          {/* Desktop-Navigation */}
          <nav
            className="hidden items-center gap-0.5 md:flex"
            aria-label="Hauptnavigation"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-md px-2.5 py-1.5 text-sm text-mist transition hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Rechts: Theme-Schalter, Anmelden, CTA */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ThemeToggle />
          <Link
            href="/login"
            className="hidden px-2 py-1.5 text-sm text-mist transition hover:text-ink sm:block"
          >
            Anmelden
          </Link>
          <Link
            href="/#warteliste"
            className="ml-0.5 hidden rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-night transition hover:bg-ink/85 sm:block"
          >
            Auf die Warteliste
          </Link>

          {/* Burger-Button (mobil): feine Linien, animiert zum X */}
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition hover:bg-ink/5 md:hidden"
            aria-expanded={open}
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={`absolute left-0 block h-[1.5px] w-full rounded bg-current transition-all duration-300 ease-out ${
                  open ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 block h-[1.5px] w-full rounded bg-current transition-all duration-300 ease-out ${
                  open ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobiles Menü-Panel: Vercel-Stil mit Haarlinien zwischen den Einträgen */}
      {open && (
        <nav
          className="animate-menu-in border-t border-ink/[0.06] bg-night/[0.97] backdrop-blur-md md:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="shell">
            <div className="divide-y divide-ink/[0.06]">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex min-h-[52px] items-center text-[15px] text-ink"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="flex min-h-[52px] items-center text-[15px] text-ink"
              >
                Anmelden
              </Link>
            </div>
            <div className="py-4">
              <Link
                href="/#warteliste"
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center justify-center rounded-lg bg-ink text-[15px] font-medium text-night transition hover:bg-ink/85"
              >
                Auf die Warteliste
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
