"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { demoMatches } from "@/lib/data";

/**
 * App navigation — one logical information architecture:
 * Overview → Matches → Applications → Earnings → Platforms → Alerts → Profile.
 * Clients (Phase 2 marketplace) get the posting side instead:
 * Overview → Post a job → Your postings → Profile.
 * The Admin entry only appears for Stefan's account.
 */
type NavItem = { href: string; label: string; badge: string | null };

const freelancerItems: NavItem[] = [
  { href: "/app", label: "Overview", badge: null },
  { href: "/app/agent", label: "Agent", badge: null },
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

const clientItems: NavItem[] = [
  { href: "/app", label: "Overview", badge: null },
  { href: "/app/posten", label: "Post a job", badge: null },
  { href: "/app/postings", label: "Your postings", badge: null },
  { href: "/app/profil", label: "Profile", badge: null },
];

function itemsFor(admin: boolean, role: "freelancer" | "client" = "freelancer") {
  const base = role === "client" ? clientItems : freelancerItems;
  return admin
    ? [...base, { href: "/app/admin", label: "Admin", badge: null as string | null }]
    : base;
}

function isActive(pathname: string, href: string): boolean {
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

export function AppMobileNav({
  admin = false,
  role = "freelancer",
}: {
  admin?: boolean;
  role?: "freelancer" | "client";
}) {
  const pathname = usePathname();
  return (
    <nav
      className="flex gap-1.5 overflow-x-auto px-4 pb-3 text-sm font-medium [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      aria-label="App navigation"
    >
      {itemsFor(admin, role).map((item) => {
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
