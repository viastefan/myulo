import Link from "next/link";
import { getLang } from "@/lib/i18n";
import { LangFooterSwitch } from "@/components/Lang";

/**
 * Großer Footer im Apple-Stil (Nutzer-Vorgabe 9. Dez. 2026 — der am
 * selben Tag entfernte Footer kommt in dieser ausgearbeiteten Form
 * zurück): oben die feinen Kleingedruckten-Absätze (ehrliche Produkt-/
 * Rechts-Hinweise im Apple-Ton), darunter Link-Spalten (Produkt, Doku,
 * Unternehmen, Rechtliches), unten die Abschlusszeile mit ©,
 * Rechts-Links und Region. Ruhige Grau-Hierarchie: Fußnoten und
 * Spalten-Links in fog/mist, nur die Spalten-Titel in ink.
 * Das Menü oben rechts behält seine Links unverändert.
 */

const columns: {
  title: { de: string; en: string };
  links: { href: string; label: { de: string; en: string }; external?: boolean }[];
}[] = [
  {
    title: { de: "Produkt", en: "Product" },
    links: [
      { href: "/plattformen", label: { de: "Plattformen", en: "Platforms" } },
      { href: "/preise", label: { de: "Preise", en: "Pricing" } },
      { href: "/faq", label: { de: "FAQ", en: "FAQ" } },
      { href: "/roadmap", label: { de: "Roadmap", en: "Roadmap" } },
      { href: "/blog", label: { de: "Blog", en: "Blog" } },
      { href: "/login", label: { de: "Web-App", en: "Web app" } },
    ],
  },
  {
    title: { de: "Doku", en: "Docs" },
    links: [
      { href: "/docs", label: { de: "Dokumentation", en: "Documentation" } },
      { href: "/docs/erste-schritte", label: { de: "Erste Schritte", en: "Getting started" } },
      { href: "/docs/freelancer", label: { de: "Für Freelancer", en: "For freelancers" } },
      { href: "/docs/clients", label: { de: "Für Clients", en: "For clients" } },
      { href: "/docs/agent", label: { de: "Agent & Automatik", en: "Agent & automation" } },
      { href: "/docs/trust-record", label: { de: "Trust Record", en: "Trust Record" } },
      { href: "/docs/score", label: { de: "Score & Flow", en: "Score & flow" } },
      { href: "/docs/claude", label: { de: "Works with Claude", en: "Works with Claude" } },
      { href: "/docs/plattformen", label: { de: "Plattform-Anbindung", en: "Platform connections" } },
    ],
  },
  {
    title: { de: "Unternehmen", en: "Company" },
    links: [
      { href: "/ueber-myulo", label: { de: "Über Myulo", en: "About Myulo" } },
      { href: "/support", label: { de: "Support", en: "Support" } },
      { href: "https://www.instagram.com/myuloai", label: { de: "Instagram", en: "Instagram" }, external: true },
      { href: "https://forma-si.de", label: { de: "forma-si.de", en: "forma-si.de" }, external: true },
    ],
  },
  {
    title: { de: "Rechtliches", en: "Legal" },
    links: [
      { href: "/impressum", label: { de: "Impressum", en: "Imprint" } },
      { href: "/datenschutz", label: { de: "Datenschutz", en: "Privacy Policy" } },
      { href: "/agb", label: { de: "AGB", en: "Terms" } },
    ],
  },
];

const legalLinks = [
  { href: "/impressum", label: { de: "Impressum", en: "Imprint" } },
  { href: "/datenschutz", label: { de: "Datenschutz", en: "Privacy Policy" } },
  { href: "/agb", label: { de: "AGB", en: "Terms" } },
  { href: "/support", label: { de: "Support", en: "Support" } },
];

export default async function SiteFooter() {
  const lang = await getLang();
  const de = lang === "de";

  const notes: string[] = de
    ? [
        "Myulo befindet sich in der Beta-Phase. Die Anmeldung zur Warteliste ist kostenlos und unverbindlich; die gezeigten Preise sind Startpreise, monatlich kündbar, ohne Einrichtungsgebühr. Verfügbarkeit und Funktionsumfang können sich bis zum Start noch ändern.",
        "Alle genannten Plattformen und ihre Logos — darunter GULP, freelancermap, Malt, freelance.de, Upwork und Fiverr — sind Marken ihrer jeweiligen Inhaber. Myulo steht mit keiner dieser Plattformen in Verbindung und wird von ihnen weder betrieben noch empfohlen; der Myulo-Agent arbeitet ausschließlich in deiner eigenen, von dir angemeldeten Sitzung.",
        "Der Match-Score ist eine Entscheidungshilfe mit offengelegter Begründung, kein Versprechen. Die Match-Garantie der bezahlten Pläne gilt für Matches über deiner persönlichen Schwelle — nicht für Antworten, Interviews oder Aufträge. Es gelten die AGB.",
        "Datenschutz in Kürze: Dein Profil liegt in einem privaten, nicht öffentlichen Speicher; es gibt keine Passwörter — die Anmeldung läuft über einen Einmal-Code per E-Mail. Wir verkaufen keine Daten und geben sie nicht an Dritte weiter. Die vollständige Fassung steht in der Datenschutzerklärung.",
      ]
    : [
        "Myulo is currently in beta. Joining the waitlist is free and non-binding; the prices shown are launch prices, cancellable monthly, with no setup fee. Availability and features may still change before launch.",
        "All platforms named and their logos — including GULP, freelancermap, Malt, freelance.de, Upwork and Fiverr — are trademarks of their respective owners. Myulo is not affiliated with, operated by or endorsed by any of these platforms; the Myulo agent works exclusively inside your own signed-in session.",
        "The match score is a decision aid with its reasoning shown, not a promise. The match guarantee on paid plans covers matches above your personal threshold — not replies, interviews or contracts. The Terms apply.",
        "Privacy in short: your profile lives in a private, non-public store, and there are no passwords — you sign in with a one-time code sent to your email. We do not sell data and do not pass it to third parties. The full version is in the Privacy Policy.",
      ];

  return (
    <footer className="mt-24 sm:mt-32">
      <div className="shell">
        <div aria-hidden="true" className="h-px w-full bg-ink/10" />

        {/* Kleingedrucktes: ehrliche Hinweise, fein und grau wie bei
            Apple — seit Paket 2 (9. Dez. 2026) über die VOLLE Shell-
            Breite bis an den rechten Rand (Nutzer-Foto: der Block
            endete vorher zu früh links). */}
        <div className="pt-12">
          {notes.map((note, i) => (
            <p
              key={i}
              className="text-[12.5px] leading-relaxed text-fog [&+&]:mt-3.5"
            >
              <span className="mr-1.5 text-mist">{i + 1}.</span>
              {note}
            </p>
          ))}
        </div>

        <div aria-hidden="true" className="mt-10 h-px w-full bg-ink/10" />

        {/* Link-Spalten */}
        <nav
          className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:grid-cols-4"
          aria-label="Footer"
        >
          {columns.map((col) => (
            <div key={col.title.en}>
              <p className="text-[13px] font-medium text-ink">
                {col.title[lang]}
              </p>
              <ul className="mt-3.5 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <a
                        href={link.href}
                        className="link-sweep hit-44 text-[13px] text-fog transition hover:text-ink"
                      >
                        {link.label[lang]}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="link-sweep hit-44 text-[13px] text-fog transition hover:text-ink"
                      >
                        {link.label[lang]}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div aria-hidden="true" className="h-px w-full bg-ink/10" />

        {/* Abschlusszeile */}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-7 pb-11">
          <p className="text-[12.5px] text-fog">
            © 2026 Myulo. {de ? "Alle Rechte vorbehalten." : "All rights reserved."}
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {legalLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="link-sweep hit-44 text-[12.5px] text-fog transition hover:text-ink"
              >
                {link.label[lang]}
              </Link>
            ))}
          </div>
          {/* Sprachumschalter mit Weltkugel (Paket 2): aus dem Header
              in den Footer gewandert — hier sitzt er ruhig am Rand. */}
          <LangFooterSwitch className="sm:ml-auto" />
        </div>
      </div>
    </footer>
  );
}
