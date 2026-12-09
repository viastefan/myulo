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
      { href: "/roadmap", label: "Roadmap" },
      { href: "/login", label: "Sign in" },
    ],
    external: false,
  },
  {
    title: "Docs",
    links: [
      { href: "/docs", label: "Documentation" },
      { href: "/docs/erste-schritte", label: "Getting started" },
      { href: "/docs/clients", label: "For clients" },
      { href: "/docs/trust-record", label: "Trust Record" },
      { href: "/support", label: "Support" },
      { href: "/ueber-myulo", label: "About Myulo" },
    ],
    external: false,
  },
  {
    title: "Social",
    links: [
      { href: "https://www.instagram.com/myuloai", label: "Instagram @myuloai" },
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
      { href: "/agb", label: "Terms" },
    ],
    external: false,
  },
];

export default function SiteFooter() {
  return (
    <>
      <footer className="bg-panel/60">
        <div className="shell grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-14 lg:grid-cols-[1fr_auto_auto_auto_auto] lg:gap-16">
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
              <p className="text-xs font-medium tracking-wider text-fog uppercase">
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
        <div>
          <div className="shell flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-5">
            <p className="text-sm text-fog">© 2026 Myulo</p>
            <ThemeSwitch />
          </div>
        </div>
        {/* Legal small print: full container width, left-aligned, quiet 11px text */}
        <div>
          <div className="shell py-6 text-[11px] leading-relaxed text-fog">
            <p>
              Myulo is a web application operated by Stefan Dirnberger
              (forma.si), Lindenstr. 15, 84036 Kumhausen, Germany. Myulo
              gathers freelance projects from the platforms listed on this
              website, scores each project against your profile, and
              and its agent applies inside the guardrails you set
              (minimum score, daily limit). Myulo is
              currently in a pre-launch phase: the waitlist is open, and
              the features, platform connections and prices shown on this
              website describe the planned launch state. Joining the
              waitlist concludes no contract, and no payment is taken
              before launch.
            </p>
            <p className="mt-2.5">
              GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and
              all other platform names and logos shown on this website are
              trademarks of their respective owners. Myulo is not
              affiliated with, sponsored or endorsed by any of these
              platforms. Projects reach Myulo exclusively through the
              project alerts you subscribe to yourself or through official
              interfaces provided by the platforms; Myulo does not scrape
              platform websites and accesses your platform accounts only
              in your own session, after you switch the agent on.
            </p>
            <p className="mt-2.5">
              A match score is a decision aid based on your stored
              profile. It is not a guarantee of a response, an interview
              or an engagement, and it does not replace your own assessment
              of a project. Nothing on this website constitutes legal, tax
              or financial advice. The legal notice in the{" "}
              <Link href="/impressum" className="underline decoration-ink/25 underline-offset-2 transition hover:text-ink">
                Imprint
              </Link>{" "}
              and the statements in the{" "}
              <Link href="/datenschutz" className="underline decoration-ink/25 underline-offset-2 transition hover:text-ink">
                Privacy Policy
              </Link>{" "}
              apply to the use of this website.
            </p>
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
