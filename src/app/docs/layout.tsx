import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

/** Docs-Bereich: ruhige Seitenleiste (Desktop) bzw. Chip-Zeile (Mobil),
 *  gleiches Designsystem, Trennung über Abstände statt Linien. */
const docNav = [
  { href: "/docs", label: "Overview" },
  { href: "/docs/erste-schritte", label: "Getting started" },
  { href: "/docs/freelancer", label: "For freelancers" },
  { href: "/docs/clients", label: "For clients" },
  { href: "/docs/agent", label: "Agent & automation" },
  { href: "/docs/trust-record", label: "Trust Record" },
  { href: "/docs/plattformen", label: "Platform connections" },
];

export default function DocsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="min-h-screen bg-night">
      <SiteHeader />
      <div className="shell pt-16 pb-24 sm:pt-24">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
          <aside>
            <p className="font-display text-[15px] font-semibold text-ink">
              Documentation
            </p>
            <nav
              className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible"
              aria-label="Documentation"
            >
              {docNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="shrink-0 rounded-full bg-ink/[0.04] px-4 py-2 text-sm font-medium whitespace-nowrap text-mist transition hover:bg-ink/[0.08] hover:text-ink lg:bg-transparent lg:px-3 lg:py-2 lg:hover:bg-ink/5"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </aside>
          <article className="min-w-0 max-w-3xl">{children}</article>
        </div>
      </div>
      <SiteFooter />
    </main>
  );
}
