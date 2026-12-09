"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/**
 * Docs-Navigation: alle neun Kapitel (inkl. Score und Works with
 * Claude, die in der alten statischen Liste fehlten), mit sichtbarem
 * Aktiv-Zustand — Desktop als ruhige Liste, mobil als Chip-Zeile.
 */
const docNav = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/erste-schritte", label: "Getting started" },
  { href: "/docs/freelancer", label: "For freelancers" },
  { href: "/docs/clients", label: "For clients" },
  { href: "/docs/agent", label: "Agent & automation" },
  { href: "/docs/trust-record", label: "Trust Record" },
  { href: "/docs/score", label: "Score & the flow" },
  { href: "/docs/claude", label: "Works with Claude" },
  { href: "/docs/plattformen", label: "Platform connections" },
];

export default function DocsNav() {
  const pathname = usePathname();
  return (
    <nav
      className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
      aria-label="Documentation"
    >
      {docNav.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-[44px] shrink-0 items-center rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap transition lg:min-h-0 lg:px-3 ${
              active
                ? "bg-ink text-night lg:bg-ink/[0.07] lg:text-ink"
                : "bg-ink/[0.04] text-mist hover:bg-ink/[0.08] hover:text-ink lg:bg-transparent lg:hover:bg-ink/5"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
