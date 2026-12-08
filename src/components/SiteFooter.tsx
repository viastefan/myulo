import Link from "next/link";
import SupportChat from "@/components/SupportChat";

const columns = [
  {
    title: "Produkt",
    links: [
      { href: "/plattformen", label: "Plattformen" },
      { href: "/preise", label: "Preise" },
      { href: "/faq", label: "FAQ" },
      { href: "/login", label: "Login" },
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
      <footer className="border-t border-white/8">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-20">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight text-white">
            Myulo
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-fog">
            Alle Plattformen. Eine Ansicht. Ein Projekt von forma.si.
          </p>
          <div className="mt-4 flex gap-5 text-sm">
            <a
              href="https://forma-si.de"
              className="font-medium text-mist transition hover:text-white"
            >
              forma-si.de
            </a>
            <a
              href="https://www.instagram.com/howclaudeai/"
              className="font-medium text-mist transition hover:text-white"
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
                    className="text-sm font-medium text-mist transition hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      </footer>
      <SupportChat />
    </>
  );
}
