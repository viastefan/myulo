import Link from "next/link";
import SupportChat from "@/components/SupportChat";
import { LogoLockup } from "@/components/LogoMark";
import { ThemeSwitch } from "@/components/ThemeToggle";
import { getLang, type Bi, type Lang } from "@/lib/i18n";

function columnsFor(lang: Lang) {
  const de = lang === "de";
  const L = (bi: Bi) => bi[lang];
  return [
    {
      title: de ? "Produkt" : "Product",
      links: [
        { href: "/plattformen", label: L({ de: "Plattformen", en: "Platforms" }) },
        { href: "/preise", label: L({ de: "Preise", en: "Pricing" }) },
        { href: "/faq", label: "FAQ" },
        { href: "/roadmap", label: "Roadmap" },
        { href: "/login", label: L({ de: "Anmelden", en: "Sign in" }) },
      ],
      external: false,
    },
    {
      title: de ? "Doku" : "Docs",
      links: [
        { href: "/docs", label: L({ de: "Dokumentation", en: "Documentation" }) },
        { href: "/docs/erste-schritte", label: L({ de: "Erste Schritte", en: "Getting started" }) },
        { href: "/docs/clients", label: L({ de: "Für Clients", en: "For clients" }) },
        { href: "/docs/trust-record", label: "Trust Record" },
        { href: "/docs/score", label: L({ de: "Score & Flow", en: "Score & flow" }) },
        { href: "/support", label: "Support" },
        { href: "/ueber-myulo", label: L({ de: "Über Myulo", en: "About Myulo" }) },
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
      title: de ? "Rechtliches" : "Legal",
      links: [
        { href: "/impressum", label: L({ de: "Impressum", en: "Imprint" }) },
        { href: "/datenschutz", label: L({ de: "Datenschutz", en: "Privacy Policy" }) },
        { href: "/agb", label: L({ de: "AGB", en: "Terms" }) },
      ],
      external: false,
    },
  ];
}

export default async function SiteFooter() {
  const lang = await getLang();
  const de = lang === "de";
  const columns = columnsFor(lang);
  return (
    <>
      <footer className="bg-panel/60">
        <div className="shell grid gap-10 py-12 sm:grid-cols-[1fr_auto_auto] sm:gap-14 lg:grid-cols-[1fr_auto_auto_auto_auto] lg:gap-16">
          <div>
            <p className="flex items-center">
              <LogoLockup />
            </p>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-fog">
              {de
                ? "Clients & Entwickler. Gematcht. Richtig organisiert. Ein forma.si-Projekt."
                : "Clients & developers. Matched. Properly organized. A forma.si project."}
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
              {de
                ? "Myulo ist eine Web-Anwendung, betrieben von Stefan Dirnberger (forma.si), Lindenstr. 15, 84036 Kumhausen, Deutschland. Myulo sammelt Freelancer-Projekte von den auf dieser Website gelisteten Plattformen, bewertet jedes Projekt gegen dein Profil, und sein Agent bewirbt sich innerhalb der Leitplanken, die du setzt (Mindest-Score, Tageslimit). Myulo befindet sich derzeit in der Vor-Launch-Phase: Die Warteliste ist offen, und die auf dieser Website gezeigten Funktionen, Plattform-Anbindungen und Preise beschreiben den geplanten Launch-Stand. Der Eintrag in die Warteliste begründet keinen Vertrag, und vor dem Launch wird keine Zahlung eingezogen."
                : "Myulo is a web application operated by Stefan Dirnberger (forma.si), Lindenstr. 15, 84036 Kumhausen, Germany. Myulo gathers freelance projects from the platforms listed on this website, scores each project against your profile, and its agent applies inside the guardrails you set (minimum score, daily limit). Myulo is currently in a pre-launch phase: the waitlist is open, and the features, platform connections and prices shown on this website describe the planned launch state. Joining the waitlist concludes no contract, and no payment is taken before launch."}
            </p>
            <p className="mt-2.5">
              {de
                ? "GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr und alle weiteren auf dieser Website gezeigten Plattform-Namen und -Logos sind Marken ihrer jeweiligen Inhaber. Myulo ist mit keiner dieser Plattformen verbunden und wird von keiner gesponsert oder empfohlen. Projekte erreichen Myulo ausschließlich über die Projekt-Alerts, die du selbst abonnierst, oder über offizielle Schnittstellen der Plattformen; Myulo scrapet keine Plattform-Websites und greift nur in deiner eigenen Sitzung auf deine Plattform-Konten zu, nachdem du den Agenten eingeschaltet hast."
                : "GULP, freelancermap, Malt, freelance.de, Upwork, Fiverr and all other platform names and logos shown on this website are trademarks of their respective owners. Myulo is not affiliated with, sponsored or endorsed by any of these platforms. Projects reach Myulo exclusively through the project alerts you subscribe to yourself or through official interfaces provided by the platforms; Myulo does not scrape platform websites and accesses your platform accounts only in your own session, after you switch the agent on."}
            </p>
            <p className="mt-2.5">
              {de
                ? "Ein Match-Score ist eine Entscheidungshilfe auf Basis deines hinterlegten Profils. Er ist keine Garantie für eine Antwort, ein Gespräch oder einen Auftrag und ersetzt nicht deine eigene Einschätzung eines Projekts. Nichts auf dieser Website ist Rechts-, Steuer- oder Finanzberatung. Es gelten die Angaben im "
                : "A match score is a decision aid based on your stored profile. It is not a guarantee of a response, an interview or an engagement, and it does not replace your own assessment of a project. Nothing on this website constitutes legal, tax or financial advice. The legal notice in the "}
              <Link href="/impressum" className="underline decoration-ink/25 underline-offset-2 transition hover:text-ink">
                {de ? "Impressum" : "Imprint"}
              </Link>{" "}
              {de ? "und die Angaben in der " : "and the statements in the "}
              <Link href="/datenschutz" className="underline decoration-ink/25 underline-offset-2 transition hover:text-ink">
                {de ? "Datenschutzerklärung" : "Privacy Policy"}
              </Link>{" "}
              {de
                ? "für die Nutzung dieser Website."
                : "apply to the use of this website."}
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
