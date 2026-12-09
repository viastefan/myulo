"use client";

import { useLang } from "@/components/Lang";

/**
 * Rechtstexte (Impressum, Datenschutz, AGB) bleiben deutsch — bei
 * aktiver englischer Sprache steht dieser kurze Hinweis darüber,
 * dass die deutsche Fassung die verbindliche ist.
 */
export default function LegalNotice() {
  const { lang } = useLang();
  if (lang !== "en") return null;
  return (
    <div className="mb-8 rounded-[20px] bg-[#0a5c63]/8 px-5 py-4 text-sm leading-relaxed text-mist">
      This legal text is provided in German — the German version is the
      legally binding one. Everything else on Myulo is available in
      English via the language switch in the header.
    </div>
  );
}
