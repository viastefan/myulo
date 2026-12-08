"use client";

import { useState } from "react";
import Link from "next/link";
import { LogoLockup } from "@/components/LogoMark";

const navLinks = [
  { href: "/plattformen", label: "Plattformen" },
  { href: "/preise", label: "Preise" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-night/75 backdrop-blur-md">
      <div className="flex h-[52px] w-full items-center justify-between px-5 sm:px-8">
        {/* Logo ganz links am Rand */}
        <Link
          href="/"
          className="flex shrink-0 items-center"
          aria-label="Myulo – zur Startseite"
          onClick={() => setOpen(false)}
        >
          <LogoLockup />
        </Link>

        {/* Rechts, minimal: nur Anmelden + Burger */}
        <div className="flex shrink-0 items-center gap-1">
          <Link
            href="/login"
            className="px-2 py-1.5 text-[13px] font-medium text-ink transition hover:opacity-60"
          >
            Anmelden
          </Link>

          {/* Burger: feine, dünne Striche, kleines Ziel */}
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
            aria-expanded={open}
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="relative block h-[9px] w-[18px]" aria-hidden="true">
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

      {/* Menü-Panel: großzügige Einträge, Haarlinien dazwischen */}
      {open && (
        <nav
          className="animate-menu-in border-t border-ink/[0.06] bg-night/[0.97] backdrop-blur-md"
          aria-label="Navigation"
        >
          <div className="w-full px-5 pt-2 pb-6 sm:px-8">
            <div className="divide-y divide-ink/[0.06]">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="font-display flex min-h-[64px] items-center text-lg font-semibold text-ink"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="font-display flex min-h-[64px] items-center text-lg font-semibold text-ink"
              >
                Anmelden
              </Link>
            </div>
            <div className="pt-5">
              <Link
                href="/#warteliste"
                onClick={() => setOpen(false)}
                className="flex min-h-[54px] items-center justify-center rounded-xl bg-ink text-base font-medium text-night transition hover:bg-ink/85"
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
