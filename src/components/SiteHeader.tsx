import Link from "next/link";

const navLinks = [
  { href: "/plattformen", label: "Plattformen" },
  { href: "/preise", label: "Preise" },
  { href: "/faq", label: "FAQ" },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-night/75 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href="/"
          className="font-display text-[22px] font-semibold tracking-tight text-white"
        >
          Myulo
        </Link>
        <nav className="flex items-center gap-1.5 sm:gap-2.5">
          <span className="hidden items-center gap-0.5 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2 text-sm text-mist transition hover:bg-white/5 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </span>
          <Link
            href="/login"
            className="rounded-full px-4 py-2 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/5"
          >
            Login
          </Link>
          <Link
            href="/#warteliste"
            className="rounded-full bg-white px-5 py-2 text-sm font-medium text-night transition hover:bg-sand"
          >
            Auf die Warteliste
          </Link>
        </nav>
      </div>
    </header>
  );
}
