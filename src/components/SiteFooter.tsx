import Link from "next/link";
import SupportChat from "@/components/SupportChat";
import { LogoLockup } from "@/components/LogoMark";
import { ThemeSwitch } from "@/components/ThemeToggle";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/plattformen", label: "Platforms" },
      { href: "/preise", label: "Pricing" },
      { href: "/faq", label: "FAQ" },
      { href: "/login", label: "Sign in" },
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
    title: "Legal",
    links: [
      { href: "/impressum", label: "Imprint" },
      { href: "/datenschutz", label: "Privacy Policy" },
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
              Clients &amp; developers. Matched. Properly organized. A
              forma.si project.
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
            <ThemeSwitch />
          </div>
        </div>
        {/* Dock space at the very end of the page: the fixed support pill
            stays floating while scrolling, but once the page end is reached
            it rests inside this empty strip — below the last footer text,
            never covering footer content. */}
        <div aria-hidden="true" className="h-24" />
      </footer>
      <SupportChat />
    </>
  );
}
