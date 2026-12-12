"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { demoMatches } from "@/lib/data";
import { LangToggle, useLang } from "@/components/Lang";
import ThemeToggle from "@/components/ThemeToggle";
import type { Bi } from "@/lib/i18n";

/**
 * App-Navigation — eine Informationsarchitektur, zwei Oberflächen:
 * Desktop = Sidebar (alle Bereiche), Mobil = schlanke Kopfzeile
 * (Titel links; Glocke, Avatar und Menü-Knopf rechts) — KEINE
 * Bottom-Tab-Bar mehr (Masterbrand-Umbau): Die gesamte Navigation
 * läuft über das Menü oben rechts, das alle Bereiche auflistet.
 * Das einzige feste Element unten ist die Liquid-Glass-AI-Eingabe.
 */
export type NavItem = {
  href: string;
  label: Bi;
  badge: string | null;
  /** Primär = die Kern-Navigation (Chat, Plattformen, Einstellungen).
   *  Alles andere ist sekundär und wird ruhiger unter „Mehr" geführt —
   *  die Routen selbst bleiben unverändert erreichbar. */
  primary: boolean;
};

const freelancerItems: NavItem[] = [
  { href: "/app", label: { de: "Chat", en: "Chat" }, badge: null, primary: true },
  { href: "/app/plattformen", label: { de: "Plattformen", en: "Platforms" }, badge: null, primary: true },
  { href: "/app/profil", label: { de: "Einstellungen", en: "Settings" }, badge: null, primary: true },
  {
    href: "/app/matches",
    label: { de: "Matches", en: "Matches" },
    badge: String(demoMatches.length),
    primary: false,
  },
  { href: "/app/bewerbungen", label: { de: "Bewerbungen", en: "Applications" }, badge: null, primary: false },
  { href: "/app/team", label: { de: "Teams", en: "Teams" }, badge: null, primary: false },
  { href: "/app/agent", label: { de: "Agent", en: "Agent" }, badge: null, primary: false },
  { href: "/app/einnahmen", label: { de: "Einnahmen", en: "Earnings" }, badge: null, primary: false },
  { href: "/app/alerts", label: { de: "Alerts", en: "Alerts" }, badge: null, primary: false },
];

const clientItems: NavItem[] = [
  { href: "/app", label: { de: "Übersicht", en: "Overview" }, badge: null, primary: true },
  { href: "/app/posten", label: { de: "Job posten", en: "Post a job" }, badge: null, primary: true },
  { href: "/app/postings", label: { de: "Deine Postings", en: "Your postings" }, badge: null, primary: true },
  { href: "/app/team", label: { de: "Team anfragen", en: "Request a team" }, badge: null, primary: true },
  { href: "/app/profil", label: { de: "Einstellungen", en: "Settings" }, badge: null, primary: false },
];

export function itemsFor(admin: boolean, role: "freelancer" | "client" = "freelancer") {
  const base = role === "client" ? clientItems : freelancerItems;
  return admin
    ? [...base, { href: "/app/admin", label: { de: "Admin", en: "Admin" } as Bi, badge: null as string | null, primary: false }]
    : base;
}

/** Kern-Navigation und der Rest — für die gruppierte Darstellung. */
export function groupedItemsFor(
  admin: boolean,
  role: "freelancer" | "client" = "freelancer",
): { primary: NavItem[]; secondary: NavItem[] } {
  const all = itemsFor(admin, role);
  return {
    primary: all.filter((i) => i.primary),
    secondary: all.filter((i) => !i.primary),
  };
}

export function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav({
  admin = false,
  role = "freelancer",
  grouped = false,
}: {
  admin?: boolean;
  role?: "freelancer" | "client";
  grouped?: boolean;
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  const renderItem = (item: NavItem) => {
    const active = isActive(pathname, item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition ${
          active
            ? "bg-ink font-medium text-night"
            : "text-mist hover:bg-panel-2 hover:text-ink"
        }`}
      >
        {item.label[lang]}
        {item.badge && (
          <span className="rounded-full bg-ink px-2 py-0.5 text-xs font-medium text-night">
            {item.badge}
          </span>
        )}
      </Link>
    );
  };
  if (!grouped) {
    return (
      <nav className="mt-10 flex flex-col gap-1" aria-label="App navigation">
        {itemsFor(admin, role).map(renderItem)}
      </nav>
    );
  }
  const { primary, secondary } = groupedItemsFor(admin, role);
  return (
    <nav className="mt-10 flex flex-col gap-1" aria-label="App navigation">
      {primary.map(renderItem)}
      {secondary.length > 0 && (
        <>
          <p className="t-kicker px-3.5 pt-5 pb-1 text-fog">
            {lang === "de" ? "Mehr" : "More"}
          </p>
          {secondary.map(renderItem)}
        </>
      )}
    </nav>
  );
}

/* ---------- Icons (SF-Symbols-Stil, Outline; aktiv gefüllt) ---------- */

type IconProps = { filled: boolean; className?: string };

function ChatIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.8-.3-4-.9L3.5 20l1-4.9A8.5 8.5 0 1 1 21 11.5z" />
      {!filled && <path d="M8 10.8h8M8 13.8h5" />}
    </svg>
  );
}

function HomeIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3.5 10.8 12 3.5l8.5 7.3" />
      <path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" />
      {!filled && <path d="M9.5 21v-6h5v6" />}
    </svg>
  );
}

function TargetIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.8" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" opacity={filled ? 1 : 0.55} />
    </svg>
  );
}

function PlaneIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M21 3.5 10.2 14.3" />
      <path d="M21 3.5 14.5 21l-4.3-6.7L3.5 10z" />
    </svg>
  );
}

function AgentIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3.5 13.8 10l6.7 1.8-6.7 1.8L12 20.5l-1.8-6.9L3.5 11.8 10.2 10z" />
    </svg>
  );
}

function PersonIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5" />
    </svg>
  );
}

function PlusIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8.5v7M8.5 12h7" stroke={filled ? "var(--color-panel)" : "currentColor"} />
    </svg>
  );
}

function ListIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M8.5 6h11M8.5 12h11M8.5 18h11" />
      <circle cx="4.8" cy="6" r="1.3" fill={filled ? "currentColor" : "none"} />
      <circle cx="4.8" cy="12" r="1.3" fill={filled ? "currentColor" : "none"} />
      <circle cx="4.8" cy="18" r="1.3" fill={filled ? "currentColor" : "none"} />
    </svg>
  );
}

export function BellIcon({ className = "h-[21px] w-[21px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5h-15S6 13.5 6 9.5" />
      <path d="M10 19a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}

export function EarningsIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={className} aria-hidden="true">
      <rect x="3" y="6" width="18" height="12" rx="2.5" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M6.5 9.2h.01M17.5 14.8h.01" strokeWidth={2.4} />
    </svg>
  );
}

export function PlatformsIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} className={className} aria-hidden="true">
      <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
    </svg>
  );
}

export function AdminIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M12 3.5 5 6v5c0 4.6 3 7.9 7 9.5 4-1.6 7-4.9 7-9.5V6z" />
      {!filled && <path d="m9.3 11.8 2 2 3.4-3.8" />}
    </svg>
  );
}

function TeamIcon({ filled, className = "h-[22px] w-[22px]" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" className={className} aria-hidden="true">
      <circle cx="9" cy="8.2" r="3.4" />
      <path d="M2.8 20c1.1-3 3.4-4.4 6.2-4.4s5.1 1.4 6.2 4.4" />
      <path d="M15.8 5.4a3.4 3.4 0 0 1 0 6" />
      <path d="M17.6 15.9c1.9.5 3.1 1.8 3.7 4.1" />
    </svg>
  );
}

export const navIcons: Record<string, (p: IconProps) => React.ReactNode> = {
  "/app": ChatIcon,
  "/app/team": TeamIcon,
  "/app/agent": AgentIcon,
  "/app/matches": TargetIcon,
  "/app/bewerbungen": PlaneIcon,
  "/app/einnahmen": EarningsIcon,
  "/app/plattformen": PlatformsIcon,
  "/app/alerts": BellIcon as (p: IconProps) => React.ReactNode,
  "/app/profil": PersonIcon,
  "/app/posten": PlusIcon,
  "/app/postings": ListIcon,
  "/app/admin": AdminIcon,
};

export { initialsOf };

/* ---------- Mobile Kopfzeile: Titel links, Glocke + Avatar + Menü rechts ---------- */

const titleByPath: { prefix: string; title: Bi }[] = [
  { prefix: "/app/matches", title: { de: "Matches", en: "Matches" } },
  { prefix: "/app/bewerbungen", title: { de: "Bewerbungen", en: "Applications" } },
  { prefix: "/app/agent", title: { de: "Agent", en: "Agent" } },
  { prefix: "/app/alerts", title: { de: "Alerts", en: "Alerts" } },
  { prefix: "/app/einnahmen", title: { de: "Einnahmen", en: "Earnings" } },
  { prefix: "/app/plattformen", title: { de: "Plattformen", en: "Platforms" } },
  { prefix: "/app/posten", title: { de: "Job posten", en: "Post a job" } },
  { prefix: "/app/postings", title: { de: "Deine Postings", en: "Your postings" } },
  { prefix: "/app/team", title: { de: "Team", en: "Team" } },
  { prefix: "/app/profil", title: { de: "Profil", en: "Profile" } },
  { prefix: "/app/admin", title: { de: "Admin", en: "Admin" } },
  { prefix: "/app", title: { de: "Chat", en: "Chat" } },
];

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "M";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function AppMobileTopBar({
  name,
  role = "freelancer",
  admin = false,
}: {
  name: string;
  role?: "freelancer" | "client";
  admin?: boolean;
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  const de = lang === "de";
  const [menuOpen, setMenuOpen] = useState(false);
  const title =
    pathname === "/app" && role === "client"
      ? de
        ? "Übersicht"
        : "Overview"
      : (titleByPath.find((t) => isActive(pathname, t.prefix))?.title[lang] ??
        "Myulo");
  const newMatches = demoMatches.filter((m) => m.status === "New").length;

  const renderMenuItem = (item: NavItem) => {
    const active = isActive(pathname, item.href);
    const Icon = navIcons[item.href];
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`press flex items-center justify-between rounded-full px-4 py-3 text-base font-medium transition ${
          active
            ? "bg-ink text-night"
            : "text-mist hover:bg-panel-2 hover:text-ink"
        }`}
      >
        <span className="flex items-center gap-3">
          {Icon && (
            <Icon filled={active} className="h-[21px] w-[21px] shrink-0" />
          )}
          <span className="whitespace-nowrap">{item.label[lang]}</span>
        </span>
        {item.badge && (
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              active ? "bg-night/15 text-night" : "bg-ink text-night"
            }`}
          >
            {item.badge}
          </span>
        )}
      </Link>
    );
  };

  /* Menü bei Navigation und Escape schließen */
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <div className="relative flex h-[52px] items-center justify-between gap-3 px-5">
      <p className="font-display text-lg font-semibold tracking-[-0.01em] text-ink">
        {title}
      </p>
      <div className="flex items-center gap-1.5">
        {role === "freelancer" && (
          <Link
            href="/app/alerts"
            aria-label={
              newMatches > 0
                ? `Alerts — ${newMatches} new matches`
                : "Alerts"
            }
            className="press relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
          >
            <BellIcon />
            {newMatches > 0 && (
              <span className="absolute top-1 right-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-berry px-1 text-[10px] font-semibold text-white">
                {newMatches}
              </span>
            )}
          </Link>
        )}
        <Link
          href="/app/profil"
          aria-label="Your profile"
          className="press flex h-9 w-9 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-night transition"
        >
          {initialsOf(name)}
        </Link>

        {/* Menü-Knopf oben rechts: trägt die gesamte App-Navigation */}
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          className="press flex h-10 w-10 items-center justify-center rounded-full text-ink transition hover:bg-ink/5"
        >
          <span className="relative block h-[9px] w-[18px]" aria-hidden="true">
            <span
              className={`absolute left-0 block h-[1.5px] w-full rounded bg-current transition-all duration-300 ease-out ${
                menuOpen ? "top-1/2 -translate-y-1/2 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 block h-[1.5px] w-full rounded bg-current transition-all duration-300 ease-out ${
                menuOpen ? "top-1/2 -translate-y-1/2 -rotate-45" : "bottom-0"
              }`}
            />
          </span>
        </button>
      </div>

      {menuOpen && (
        <>
          {/* Backdrop: Tipp irgendwohin schließt das Menü */}
          <div
            aria-hidden="true"
            onClick={() => setMenuOpen(false)}
            className="animate-fade-in fixed inset-0 z-40 bg-black/25"
          />
          {/* Menü-Karte oben rechts: alle Bereiche, dann Theme/Sprache/Abmelden */}
          <nav
            aria-label="App navigation"
            className="animate-pop-in absolute top-[calc(100%+8px)] right-4 z-50 max-h-[calc(100dvh-84px)] w-[min(320px,calc(100vw-2rem))] overflow-y-auto rounded-[24px] bg-panel p-2 shadow-lift ring-1 ring-ink/10"
          >
            {groupedItemsFor(admin, role).primary.map(renderMenuItem)}
            {groupedItemsFor(admin, role).secondary.length > 0 && (
              <>
                <p className="t-kicker px-4 pt-4 pb-1 text-fog">
                  {de ? "Mehr" : "More"}
                </p>
                {groupedItemsFor(admin, role).secondary.map(renderMenuItem)}
              </>
            )}
            <div className="mt-1 flex items-center gap-1 px-2 pt-2 pb-1">
              <ThemeToggle />
              <LangToggle />
              <form action="/api/auth/logout" method="post" className="ml-auto">
                <button
                  type="submit"
                  className="press flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-mist transition hover:bg-ink/5 hover:text-ink"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-[17px] w-[17px]" aria-hidden="true">
                    <path d="M9 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3H9" />
                    <path d="M16 16.5 20.5 12 16 7.5" />
                    <path d="M20.5 12H9.5" />
                  </svg>
                  {de ? "Abmelden" : "Sign out"}
                </button>
              </form>
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
