"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/Lang";

/**
 * Abschluss jeder Doku-Seite (UX-Fix 9. Dez. 2026): Die Kapitel endeten
 * bisher kommentarlos im Footer — eine Sackgasse. Jetzt führt jedes
 * Kapitel unten weiter: zum nächsten Kapitel und, wer genug gelesen
 * hat, direkt in die App. Gleiche Kapitelliste wie die DocsNav.
 */
const chapters = [
  { href: "/docs", de: "Überblick", en: "Overview" },
  { href: "/docs/erste-schritte", de: "Erste Schritte", en: "Getting started" },
  { href: "/docs/freelancer", de: "Für Freelancer", en: "For freelancers" },
  { href: "/docs/clients", de: "Für Clients", en: "For clients" },
  { href: "/docs/agent", de: "Agent & Automatisierung", en: "Agent & automation" },
  { href: "/docs/trust-record", de: "Trust Record", en: "Trust Record" },
  { href: "/docs/score", de: "Score & der Flow", en: "Score & the flow" },
  { href: "/docs/claude", de: "Works with Claude", en: "Works with Claude" },
  { href: "/docs/plattformen", de: "Plattform-Verbindungen", en: "Platform connections" },
];

export default function DocsEndCta() {
  const pathname = usePathname();
  const { lang } = useLang();
  const de = lang === "de";
  const idx = chapters.findIndex((c) => c.href === pathname);
  const next = idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;

  return (
    <div className="card mt-14 flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
      <p className="font-display max-w-md text-lg leading-snug font-medium text-ink">
        {de
          ? "Bereit, wenn du es bist — dein Konto ist per E-Mail-Code in einer Minute erstellt."
          : "Ready when you are — your account is created by email code in a minute."}
      </p>
      <div className="flex shrink-0 flex-wrap gap-2">
        {next && (
          <Link
            href={next.href}
            className="btn btn-soft inline-flex min-h-[44px] items-center px-5 text-[15px]"
          >
            {de ? "Weiter: " : "Next: "}
            {de ? next.de : next.en}
          </Link>
        )}
        <Link
          href="/login"
          className="btn btn-primary inline-flex min-h-[44px] items-center px-5 text-[15px]"
        >
          {de ? "Konto erstellen" : "Create your account"}
        </Link>
      </div>
    </div>
  );
}
