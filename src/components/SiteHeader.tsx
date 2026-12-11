"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/Lang";
import { ThemeSwitch } from "@/components/ThemeToggle";
import { LogoGlyph } from "@/components/LogoMark";
import type { Bi } from "@/lib/i18n";

/**
 * Kopfzeile (Neuaufbau 9. Dez. 2026): schmaler als früher, Logo OHNE
 * Container — nur Herz-M-Glyphe (in ink: Weiß auf dunklen Flächen,
 * Fast-Schwarz auf hellen) plus Schriftzug, eine Stufe größer.
 * Das Menü oben rechts ist komplett neu: ein großes Panel, das vom
 * Header nach unten aufklappt (volle Breite, ruhige Animation,
 * Backdrop dahinter). Hauptpunkte groß mit Icon und einem erklärenden
 * Satz; Doku/Rechtliches/Social klein und zurückgenommen in einer
 * Seiten-Spalte bzw. Kleinzeile. KEINE Trennlinien im Panel — nur eine
 * einzige Linie ganz unten am Panel-Ende. Hell/Dunkel als sichtbarer
 * Schalter im Panel-Fuß.
 */

type MainItem = {
  href: string;
  title: Bi;
  sentence: Bi;
  icon: React.ReactNode;
};

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  className: "h-6 w-6",
  "aria-hidden": true,
} as const;

const mainItems: MainItem[] = [
  {
    href: "/plattformen",
    title: { de: "Plattformen", en: "Platforms" },
    sentence: {
      de: "49 Plattformen in einer Ansicht — GULP, freelancermap, Malt und mehr.",
      en: "49 platforms in one view — GULP, freelancermap, Malt and more.",
    },
    icon: (
      <svg {...iconProps}>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 13 9 5 9-5" />
      </svg>
    ),
  },
  {
    href: "/preise",
    title: { de: "Preise", en: "Pricing" },
    sentence: {
      de: "Free, Basic und Pro — monatlich kündbar, mit Match-Garantie.",
      en: "Free, Basic and Pro — cancel monthly, with a match guarantee.",
    },
    icon: (
      <svg {...iconProps}>
        <path d="M12.6 3.6 21 12a2.1 2.1 0 0 1 0 3l-6 6a2.1 2.1 0 0 1-3 0L3.6 12.6A2.1 2.1 0 0 1 3 11.1V5a2 2 0 0 1 2-2h6.1c.5 0 1.1.2 1.5.6Z" />
        <circle cx="8" cy="8" r="1.4" />
      </svg>
    ),
  },
  {
    href: "/login",
    title: { de: "Web-App", en: "Web app" },
    sentence: {
      de: "Dein Dashboard: Matches, Bewerbungen und Profil an einem Ort.",
      en: "Your dashboard: matches, applications and profile in one place.",
    },
    icon: (
      <svg {...iconProps}>
        <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
        <path d="M3 9.5h18" />
        <path d="M6 7h.01M8.5 7h.01" />
      </svg>
    ),
  },
  {
    href: "/faq",
    title: { de: "FAQ", en: "FAQ" },
    sentence: {
      de: "Antworten zu Score, Agent und Datenschutz — ehrlich und kurz.",
      en: "Answers on scoring, the agent and privacy — honest and short.",
    },
    icon: (
      <svg {...iconProps}>
        <path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z" />
        <path d="M9.5 9.3A2.6 2.6 0 0 1 12 7.5c1.4 0 2.5 1 2.5 2.3 0 1.7-2.4 2-2.4 3.4" />
        <path d="M12 16.8h.01" />
      </svg>
    ),
  },
  {
    href: "/roadmap",
    title: { de: "Roadmap", en: "Roadmap" },
    sentence: {
      de: "Was schon live ist — und was als Nächstes kommt.",
      en: "What is already live — and what comes next.",
    },
    icon: (
      <svg {...iconProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </svg>
    ),
  },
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

export default function SiteHeader({
  darkStart = false,
}: {
  /** Startseite: Die Seite beginnt oben dunkel — der Header steht
   *  anfangs transparent mit weißen Inhalten über der dunklen Zone
   *  und wird beim Scrollen zum hellen Header (Nutzer-Vorgabe
   *  9. Dez. 2026, 20:31 Uhr). Alle anderen Seiten: darkStart aus. */
  darkStart?: boolean;
}) {
  const { lang } = useLang();
  const de = lang === "de";
  /* Wartelisten-CTA kontextuell (UX-Fix 9. Dez. 2026, zweite Runde):
     Der globale CTA sprang bisher von JEDER Seite auf /#warteliste und
     schickte Entscheidende zurück auf die Startseite. Jetzt führt er
     auf Seiten mit eigener Wartelisten-Sektion (Anker „warteliste")
     direkt dorthin; die Rechtstexte ohne eigene Sektion zeigen auf
     die Preise-Seite mit ihrem Formular statt auf die Startseite. */
  const pathname = usePathname() ?? "/";
  const localWaitlistPages = [
    "/preise",
    "/roadmap",
    "/faq",
    "/plattformen",
    "/support",
    "/ueber-myulo",
  ];
  const hasLocalWaitlist =
    localWaitlistPages.includes(pathname) || pathname.startsWith("/docs");
  const ctaHref =
    pathname === "/"
      ? "/#warteliste"
      : hasLocalWaitlist
        ? "#warteliste"
        : "/preise#warteliste";
  /* Dunkel-Anfangszustand: aktiv, solange die dunkle Startzone der
     Startseite unter dem Header liegt (Schwelle ~ Ende der Zone). */
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!darkStart) return;
    const onScroll = () => setScrolled(window.scrollY > 430);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [darkStart]);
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
    timer.current = window.setTimeout(() => setMounted(false), 340);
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

  /* Über der dunklen Startzone (und nur dort) steht der Header
     transparent mit weißen Inhalten; geöffnetes Menü und Scrollen
     schalten auf den normalen, hellen Zustand um. */
  const onDark = darkStart && !scrolled && !mounted;

  return (
    <header
      className={`sticky top-0 z-40 bg-night/75 backdrop-blur-md transition-colors duration-500 ${
        onDark ? "header-on-dark" : ""
      } ${mounted ? "header-menu-open" : ""}`}
    >
      <div className="relative z-40 flex h-12 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo OHNE Container: nur Glyphe (Marken-Blau) + Schriftzug.
            Kopfzeile schlanker und weiter außen (Nutzer-Korrektur
            9. Dez. 2026): keine 1440er-Klammer mehr — Logo und
            Aktionen sitzen an den Viewport-Rändern. */}
        <Link
          href="/"
          className="flex min-h-[44px] shrink-0 items-center gap-2 text-ink"
          aria-label="Myulo – back to the homepage"
          onClick={() => {
            if (mounted) closeMenu();
          }}
        >
          <LogoGlyph tone="brand" className="h-[19px] w-auto shrink-0" />
          <span className="font-display text-[18px] leading-none font-bold tracking-[-0.015em]">
            Myulo
          </span>
        </Link>

        {/* Rechts: Anmelden, Primär-CTA und der Menü-Knopf.
            Der Sprachumschalter sitzt seit Paket 2 (9. Dez. 2026)
            im Footer (mit Weltkugel) — oben bleibt der Header ruhig. */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center px-1.5 py-1.5 text-[13px] font-medium text-ink transition hover:opacity-60"
          >
            {de ? "Anmelden" : "Sign in"}
          </Link>
          <Link
            href={ctaHref}
            className="ml-1 hidden min-h-[44px] items-center rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-medium text-night transition hover:bg-ink/85 md:inline-flex"
          >
            {de ? "Auf die Warteliste" : "Join the waitlist"}
          </Link>

          {/* Menü-Knopf: Mobil eine ruhige Text-Pill („Menü"/„Schließen")
              — KEIN loses Symbol oben rechts (Nutzer-Korrektur
              10. Dez. 2026, 01:03 Uhr); ab sm die feinen Striche wie bisher. */}
          <button
            type="button"
            className="flex h-11 items-center justify-center rounded-full px-3 text-ink transition hover:bg-ink/5 sm:w-11 sm:px-0"
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={toggleMenu}
          >
            <span className="text-[13px] leading-none font-medium sm:hidden">
              {open ? (de ? "Schließen" : "Close") : de ? "Menü" : "Menu"}
            </span>
            <span
              className="relative hidden h-[8px] w-4 sm:block"
              aria-hidden="true"
            >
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

          {/* Menü-Panel NEU: großflächig in voller Breite unter dem Header,
              fährt ruhig nach unten auf. Keine Trennlinien — nur eine
              einzige Linie ganz unten am Panel-Ende. */}
          <nav
            className={`menu-glass absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-3.5rem)] overflow-y-auto transition-all duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open
                ? "translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-3 opacity-0"
            }`}
            aria-label="Main navigation"
          >
            <div className="w-full px-4 pt-8 pb-0 sm:px-6 sm:pt-10 lg:px-8">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_230px] lg:gap-16">
                {/* Hauptpunkte: groß, mit Grafik und einem erklärenden Satz */}
                <div>
                  {mainItems.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      className="group flex items-start gap-4 py-3.5 sm:gap-5 sm:py-4"
                    >
                      <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-ink/[0.05] text-ink transition group-hover:bg-ink/[0.09] sm:h-12 sm:w-12">
                        {item.icon}
                      </span>
                      <span className="min-w-0">
                        <span className="font-display block text-[21px] leading-tight font-medium text-ink sm:text-[27px]">
                          {item.title[lang]}
                        </span>
                        <span className="mt-1 block max-w-md text-[14.5px] leading-relaxed text-fog">
                          {item.sentence[lang]}
                        </span>
                      </span>
                    </Link>
                  ))}
                </div>

                {/* Sekundäres: klein und zurückgenommen — Spalte rechts,
                    mobil als ruhige Kleinspalten unter den Hauptpunkten */}
                <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-1 lg:gap-9 lg:pt-4">
                  {groups.map((group) => (
                    <div key={group.title.en}>
                      <p className="text-[11px] font-medium tracking-[0.14em] text-fog uppercase">
                        {group.title[lang]}
                      </p>
                      <ul className="mt-2.5">
                        {group.links.map((link) => (
                          <li key={link.href}>
                            {link.external ? (
                              <a
                                href={link.href}
                                onClick={closeMenu}
                                className="link-sweep hit-44 inline-block py-[5px] text-[13px] font-medium text-mist transition hover:text-ink"
                              >
                                {link.label[lang]}
                              </a>
                            ) : (
                              <Link
                                href={link.href}
                                onClick={closeMenu}
                                className="link-sweep hit-44 inline-block py-[5px] text-[13px] font-medium text-mist transition hover:text-ink"
                              >
                                {link.label[lang]}
                              </Link>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              {/* Panel-Fuß: Wartelisten-CTA, Hell/Dunkel-Schalter, Copyright */}
              <div className="flex flex-wrap items-center gap-x-8 gap-y-4 pt-9 pb-7">
                <Link
                  href={ctaHref}
                  onClick={closeMenu}
                  className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                >
                  {de ? "Auf die Warteliste" : "Join the waitlist"}
                </Link>
                <ThemeSwitch />
                <p className="ml-auto text-[13px] text-fog">© 2026 Myulo</p>
              </div>

              {/* Die EINZIGE Linie des Panels: ganz unten am Ende */}
              <div aria-hidden="true" className="h-px w-full bg-ink/10" />
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
