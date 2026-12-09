"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { demoMatches } from "@/lib/data";
import { useLang } from "@/components/Lang";
import type { Bi } from "@/lib/i18n";

/**
 * App-Navigation — eine Informationsarchitektur, zwei Oberflächen:
 * Desktop = Sidebar (alle Bereiche), Mobil = iOS-Muster: schlanke
 * Kopfzeile (Titel links, Glocke + Avatar rechts) und eine echte
 * Bottom-Tab-Bar mit 5 Tabs, gleitender Petrol-Pill hinter dem
 * aktiven Icon, Labels immer sichtbar, Haarlinie + Blur.
 * Freelancer-Tabs: Home, Matches, Bewerbungen, Agent, Profil —
 * Alerts hängen an der Glocke, Einnahmen/Plattformen/Admin stehen
 * als „More areas"-Liste auf der Übersicht. Client-Tabs:
 * Home, Job posten, Postings, Profil.
 */
type NavItem = { href: string; label: Bi; badge: string | null };

const freelancerItems: NavItem[] = [
  { href: "/app", label: { de: "Übersicht", en: "Overview" }, badge: null },
  { href: "/app/agent", label: { de: "Agent", en: "Agent" }, badge: null },
  {
    href: "/app/matches",
    label: { de: "Matches", en: "Matches" },
    badge: String(demoMatches.length),
  },
  { href: "/app/bewerbungen", label: { de: "Bewerbungen", en: "Applications" }, badge: null },
  { href: "/app/einnahmen", label: { de: "Einnahmen", en: "Earnings" }, badge: null },
  { href: "/app/plattformen", label: { de: "Plattformen", en: "Platforms" }, badge: null },
  { href: "/app/alerts", label: { de: "Alerts", en: "Alerts" }, badge: null },
  { href: "/app/profil", label: { de: "Profil", en: "Profile" }, badge: null },
];

const clientItems: NavItem[] = [
  { href: "/app", label: { de: "Übersicht", en: "Overview" }, badge: null },
  { href: "/app/posten", label: { de: "Job posten", en: "Post a job" }, badge: null },
  { href: "/app/postings", label: { de: "Deine Postings", en: "Your postings" }, badge: null },
  { href: "/app/profil", label: { de: "Profil", en: "Profile" }, badge: null },
];

export function itemsFor(admin: boolean, role: "freelancer" | "client" = "freelancer") {
  const base = role === "client" ? clientItems : freelancerItems;
  return admin
    ? [...base, { href: "/app/admin", label: { de: "Admin", en: "Admin" } as Bi, badge: null as string | null }]
    : base;
}

export function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav({
  admin = false,
  role = "freelancer",
}: {
  admin?: boolean;
  role?: "freelancer" | "client";
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  return (
    <nav className="mt-10 flex flex-col gap-1" aria-label="App navigation">
      {itemsFor(admin, role).map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-ink font-medium text-night"
                : "text-mist hover:bg-ink/5 hover:text-ink"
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
      })}
    </nav>
  );
}

/* ---------- Icons (SF-Symbols-Stil, Outline; aktiv gefüllt) ---------- */

type IconProps = { filled: boolean; className?: string };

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

export const navIcons: Record<string, (p: IconProps) => React.ReactNode> = {
  "/app": HomeIcon,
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

/* ---------- Mobile Kopfzeile: Titel links, Glocke + Avatar rechts ---------- */

const titleByPath: { prefix: string; title: Bi }[] = [
  { prefix: "/app/matches", title: { de: "Matches", en: "Matches" } },
  { prefix: "/app/bewerbungen", title: { de: "Bewerbungen", en: "Applications" } },
  { prefix: "/app/agent", title: { de: "Agent", en: "Agent" } },
  { prefix: "/app/alerts", title: { de: "Alerts", en: "Alerts" } },
  { prefix: "/app/einnahmen", title: { de: "Einnahmen", en: "Earnings" } },
  { prefix: "/app/plattformen", title: { de: "Plattformen", en: "Platforms" } },
  { prefix: "/app/posten", title: { de: "Job posten", en: "Post a job" } },
  { prefix: "/app/postings", title: { de: "Deine Postings", en: "Your postings" } },
  { prefix: "/app/profil", title: { de: "Profil", en: "Profile" } },
  { prefix: "/app/admin", title: { de: "Admin", en: "Admin" } },
  { prefix: "/app", title: { de: "Übersicht", en: "Overview" } },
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
}: {
  name: string;
  role?: "freelancer" | "client";
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  const title =
    titleByPath.find((t) => isActive(pathname, t.prefix))?.title[lang] ??
    "Myulo";
  const newMatches = demoMatches.filter((m) => m.status === "New").length;
  return (
    <div className="flex h-[52px] items-center justify-between gap-3 px-5">
      <p className="font-display text-[17px] font-semibold tracking-[-0.01em] text-ink">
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
              <span className="absolute top-1 right-1 flex h-[16px] min-w-[16px] items-center justify-center rounded-full bg-[#0a5c63] px-1 text-[10px] font-semibold text-white">
                {newMatches}
              </span>
            )}
          </Link>
        )}
        <Link
          href="/app/profil"
          aria-label="Your profile"
          className="press flex h-9 w-9 items-center justify-center rounded-full bg-[#0a5c63] text-[13px] font-semibold text-white transition"
        >
          {initialsOf(name)}
        </Link>
      </div>
    </div>
  );
}

/* ---------- Mobile Bottom-Tab-Bar (iOS) ---------- */

type Tab = {
  href: string;
  label: Bi;
  Icon: (p: IconProps) => React.ReactNode;
  badge?: number;
};

const freelancerTabs: Tab[] = [
  { href: "/app", label: { de: "Start", en: "Home" }, Icon: HomeIcon },
  { href: "/app/matches", label: { de: "Matches", en: "Matches" }, Icon: TargetIcon, badge: demoMatches.length },
  { href: "/app/bewerbungen", label: { de: "Bewerbungen", en: "Applications" }, Icon: PlaneIcon },
  { href: "/app/agent", label: { de: "Agent", en: "Agent" }, Icon: AgentIcon },
  { href: "/app/profil", label: { de: "Profil", en: "Profile" }, Icon: PersonIcon },
];

const clientTabs: Tab[] = [
  { href: "/app", label: { de: "Start", en: "Home" }, Icon: HomeIcon },
  { href: "/app/posten", label: { de: "Job posten", en: "Post a job" }, Icon: PlusIcon },
  { href: "/app/postings", label: { de: "Postings", en: "Postings" }, Icon: ListIcon },
  { href: "/app/profil", label: { de: "Profil", en: "Profile" }, Icon: PersonIcon },
];

export function AppTabBar({
  role = "freelancer",
}: {
  role?: "freelancer" | "client";
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  const tabs = role === "client" ? clientTabs : freelancerTabs;
  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => isActive(pathname, t.href)),
  );
  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);

  // Die Petrol-Pill gleitet sichtbar zum aktiven Tab (250 ms).
  useEffect(() => {
    const measure = () => {
      const nav = navRef.current;
      const link = linkRefs.current[activeIndex];
      if (!nav || !link) return;
      const navBox = nav.getBoundingClientRect();
      const box = link.getBoundingClientRect();
      const width = 56;
      setPill({ left: box.left - navBox.left + box.width / 2 - width / 2, width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeIndex, tabs.length]);

  return (
    <nav
      ref={navRef}
      aria-label="App navigation"
      className="fixed inset-x-0 bottom-0 z-40 bg-panel/85 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_34px_-14px_rgba(0,0,0,0.18)] backdrop-blur-xl md:hidden"
    >
      {pill && (
        <span
          aria-hidden="true"
          className="absolute top-[5px] h-[30px] rounded-full bg-[#0a5c63]/12 shadow-[0_6px_16px_-8px_rgba(10,92,99,0.45)] transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
          style={{ left: pill.left, width: pill.width }}
        />
      )}
      <div
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}
      >
        {tabs.map((tab, i) => {
          const active = i === activeIndex;
          const { Icon } = tab;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              ref={(el) => {
                linkRefs.current[i] = el;
              }}
              aria-current={active ? "page" : undefined}
              className={`press flex flex-col items-center gap-[3px] px-1 pt-[7px] pb-[6px] ${
                active ? "text-[#0a5c63]" : "text-fog"
              }`}
            >
              <span className="relative flex h-[26px] items-center justify-center">
                <Icon filled={active} />
                {tab.badge != null && tab.badge > 0 && (
                  <span className="absolute -top-[3px] -right-[13px] flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-[#0a5c63] px-[4px] text-[9.5px] font-semibold text-white">
                    {tab.badge}
                  </span>
                )}
              </span>
              <span
                className={`text-[11px] leading-none ${active ? "font-semibold" : "font-medium"}`}
              >
                {tab.label[lang]}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
