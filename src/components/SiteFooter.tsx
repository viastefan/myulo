import Link from "next/link";
import SupportChat from "@/components/SupportChat";
import { LogoLockup } from "@/components/LogoMark";
import { ThemeSwitch } from "@/components/ThemeToggle";

const columns = [
  {
    title: "Produkt",
    links: [
      { href: "/plattformen", label: "Plattformen" },
      { href: "/preise", label: "Preise" },
      { href: "/faq", label: "FAQ" },
      { href: "/login", label: "Anmelden" },
    ],
    external: false,
  },
  {
    title: "Social",
    links: [
      { href: "https://www.instagram.com/myulo.de", label: "Instagram @myulo.de" },
      { href: "https://www.instagram.com/howclaudeai/", label: "Instagram @howclaudeai" },
      { href: "https://forma-si.de", label: "forma-si.de" },
    ],
    external: true,
  },
  {
    title: "Rechtliches",
    links: [
      { href: "/impressum", label: "Impressum" },
      { href: "/datenschutz", label: "Datenschutz" },
    ],
    external: false,
  },
];

export default function SiteFooter() {
  return (
    <>
      <footer className="border-t border-ink/[0.06]">
        <div className="shell grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-14 lg:gap-20">
          <div>
            <p className="flex items-center">
              <LogoLockup />
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-fog">
              Clients &amp; developers. Matched. Properly organized. Ein
              Projekt von forma.si.
            </p>
          </div>
          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="text-xs font-semibold tracking-wider text-fog uppercase">
                {col.title}
              </p>
              <ul className="mt-3 flex flex-col gap-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    {col.external ? (
                      <a
                        href={link.href}
                        className="inline-block py-1 text-sm font-medium text-mist transition hover:text-ink"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="inline-block py-1 text-sm font-medium text-mist transition hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="border-t border-ink/[0.06]">
          <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5">
            <p className="text-sm text-fog">© 2026 Myulo</p>
            {/* Abstand nach rechts: Die fixe Support-Pille (unten rechts) darf den Umschalter nie überdecken */}
            <div className="mr-28 sm:mr-32">
              <ThemeSwitch />
            </div>
          </div>
        </div>
      </footer>
      <SupportChat />
    </>
  );
}
