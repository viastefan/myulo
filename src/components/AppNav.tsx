"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { demoMatches } from "@/lib/data";

/**
 * App navigation — one logical information architecture:
 * Overview → Matches → Applications → Earnings → Platforms → Alerts → Profile.
 * The Admin entry only appears for Stefan's account.
 */
const navItems = [
  { href: "/app", label: "Overview", badge: null as string | null },
  { href: "/app/agent", label: "Agent", badge: null as string | null },
  {
    href: "/app/matches",
    label: "Matches",
    badge: String(demoMatches.length),
  },
  { href: "/app/bewerbungen", label: "Applications", badge: null },
  { href: "/app/einnahmen", label: "Earnings", badge: null },
  { href: "/app/plattformen", label: "Platforms", badge: null },
  { href: "/app/alerts", label: "Alerts", badge: null },
  { href: "/app/profil", label: "Profile", badge: null },
];

function itemsFor(admin: boolean) {
  return admin
    ? [...navItems, { href: "/app/admin", label: "Admin", badge: null as string | null }]
    : navItems;
}

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav({ admin = false }: { admin?: boolean }) {
  const pathname = usePathname();
  return (
    <nav className="mt-10 flex flex-col gap-1" aria-label="App navigation">
      {itemsFor(admin).map((item) => {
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
            {item.label}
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

export function AppMobileNav({ admin = false }: { admin?: boolean }) {
  const pathname = usePathname();
  return (
    <nav
      className="flex gap-1.5 overflow-x-auto px-4 pb-3 text-sm font-medium [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="App navigation"
    >
      {itemsFor(admin).map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-3.5 py-2 whitespace-nowrap transition ${
              active
                ? "bg-ink font-medium text-night"
                : "bg-ink/6 text-mist hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
