import Link from "next/link";

const navLinks = [
  { href: "/plattformen", label: "Plattformen" },
  { href: "/preise", label: "Preise" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
      <Link
        href="/"
        className="font-display text-2xl font-black tracking-tight text-white"
      >
        Myulo
      </Link>
      <nav className="flex items-center gap-2 sm:gap-3">
        <span className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2.5 text-sm font-medium text-mist transition hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </span>
        <Link
          href="/login"
          className="rounded-full px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/5"
        >
          Login
        </Link>
        <Link
          href="/#warteliste"
          className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-night transition hover:bg-white/85"
        >
          Auf die Warteliste
        </Link>
      </nav>
    </header>
  );
}
