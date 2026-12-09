import type { Metadata } from "next";

/**
 * SEO-Fix (10. Dez. 2026): Die Verify-Seite ist eine Client-Komponente
 * und hatte keine eigenen Metadaten — sie erbte live Titel, Canonical
 * (auf „/") und indexierbare Robots von der Startseite. Als reine
 * Funktionsseite (E-Mail-Bestätigung) gehört sie nicht in den Index
 * und bekommt ihre eigene Canonical.
 */
export const metadata: Metadata = {
  title: "Verify",
  description:
    "Confirm your email address to finish signing in to Myulo — no password needed.",
  alternates: { canonical: "/verify" },
  robots: { index: false, follow: false },
};

export default function VerifyLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
