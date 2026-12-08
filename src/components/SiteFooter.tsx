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
  },
  {
    title: "Rechtliches",
    links: [
      { href: "/impressum", label: "Impressum" },
      { href: "/datenschutz", label: "Datenschutz" },
    ],
  },
];

export default function SiteFooter() {
  return (
    <>
      <footer className="border-t border-ink/[0.06]">
      <div className="shell grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-20">
        <div>
          <p className="flex items-center">
            <LogoLockup />
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-fog">
            Bauen wird bald jeder. Wir matchen und sparen Tokens. Ein
            Projekt von forma.si.
          </p>
          <div className="mt-4 flex gap-5 text-sm">
            <a
              href="https://forma-si.de"
              className="font-medium text-mist transition hover:text-ink"
            >
              forma-si.de
            </a>
            <a
              href="https://www.instagram.com/howclaudeai/"
              className="font-medium text-mist transition hover:text-ink"
            >
              Instagram @howclaudeai
            </a>
          </div>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-xs font-semibold tracking-wider text-fog uppercase">
              {col.title}
            </p>
            <ul className="mt-3 flex flex-col gap-2.5">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-block py-1 text-sm font-medium text-mist transition hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-ink/[0.06]">
        <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5">
          <p className="text-sm text-fog">© 2026 Myulo</p>
          <ThemeSwitch />
        </div>
      </div>
      </footer>
      <SupportChat />
    </>
  );
}
