"use client";

import { useState } from "react";
import Link from "next/link";
import LogoMark from "@/components/LogoMark";

const navLinks = [
  { href: "/plattformen", label: "Plattformen" },
  { href: "/preise", label: "Preise" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-night/80 backdrop-blur-md">
      <div className="shell flex items-center justify-between py-2.5">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="Myulo – zur Startseite"
          onClick={() => setOpen(false)}
        >
          <LogoMark className="h-7 w-7" />
          <span className="font-display text-[17px] font-semibold tracking-tight text-white">
            Myulo
          </span>
        </Link>

        {/* Desktop-Navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Hauptnavigation">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-sm text-mist transition hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
          <span className="mx-1.5 h-4 w-px bg-white/10" aria-hidden="true" />
          <Link
            href="/login"
            className="rounded-full px-3.5 py-2 text-sm font-medium text-white transition hover:bg-white/5"
          >
            Login
          </Link>
          <Link
            href="/#warteliste"
            className="ml-1 rounded-full bg-marine px-4 py-2 text-sm font-medium text-white transition hover:bg-marine-2"
          >
            Auf die Warteliste
          </Link>
        </nav>

        {/* Burger-Button (mobil) */}
        <button
          type="button"
          className="flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/5 md:hidden"
          aria-expanded={open}
          aria-label={open ? "Menü schließen" : "Menü öffnen"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6 L18 18 M18 6 L6 18" />
            ) : (
              <path d="M4 8 H20 M4 16 H20" />
            )}
          </svg>
        </button>
      </div>

      {/* Mobiles Menü-Panel */}
      {open && (
        <nav
          className="animate-fade-in border-t border-white/[0.06] bg-night/95 backdrop-blur-md md:hidden"
          aria-label="Mobile Navigation"
        >
          <div className="shell flex flex-col py-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-xl px-3 text-base font-medium text-white transition hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-xl px-3 text-base font-medium text-white transition hover:bg-white/5"
            >
              Login
            </Link>
            <Link
              href="/#warteliste"
              onClick={() => setOpen(false)}
              className="mt-2 flex min-h-12 items-center justify-center rounded-xl bg-marine px-3 text-base font-medium text-white transition hover:bg-marine-2"
            >
              Auf die Warteliste
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
