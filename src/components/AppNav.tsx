"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { demoMatches } from "@/lib/data";

const navItems = [
  { href: "/app", label: "Übersicht", badge: null as string | null },
  {
    href: "/app/matches",
    label: "Matches",
    badge: String(demoMatches.length),
  },
  { href: "/app/bewerbungen", label: "Bewerbungen", badge: null },
  { href: "/app/einnahmen", label: "Einnahmen", badge: null },
  { href: "/app/profil", label: "Profil", badge: null },
  { href: "/app/plattformen", label: "Plattformen", badge: null },
  { href: "/app/alerts", label: "Alerts", badge: null },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="mt-10 flex flex-col gap-1" aria-label="App-Navigation">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              active
                ? "bg-ink/10 text-ink"
                : "text-mist hover:bg-ink/5 hover:text-ink"
            }`}
          >
            {item.label}
            {item.badge && (
              <span className="rounded-full bg-ink text-night px-2 py-0.5 text-xs font-medium">
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

export function AppMobileNav() {
  const pathname = usePathname();
  return (
    <nav
      className="flex gap-1 overflow-x-auto px-4 pb-3 text-sm font-medium [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="App-Navigation"
    >
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-full px-3 py-1.5 whitespace-nowrap transition ${
              active ? "bg-ink/10 text-ink" : "text-mist hover:text-ink"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
