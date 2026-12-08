"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/app", label: "Matches", badge: "4" },
  { href: "/app/bewerbungen", label: "Bewerbungen", badge: null as string | null },
  { href: "/app/profil", label: "Profil", badge: null as string | null },
  { href: "/app/plattformen", label: "Plattformen", badge: null as string | null },
  { href: "/app/alerts", label: "Alerts", badge: null as string | null },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppSidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="mt-10 flex flex-col gap-1">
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
    <nav className="flex gap-1 text-sm font-medium">
      {navItems.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-2.5 py-1.5 transition ${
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
