"use client";

import dynamic from "next/dynamic";

/**
 * Support-Chat verzögert laden (UX-/Performance-Fix, 9. Dez. 2026):
 * Die Chat-Komponente (eigene FAQ-Daten, Nachrichten-State, externe
 * Avatar-Bilder) lag bisher im First-Load-Bundle JEDER Seite — auch
 * auf der Anmeldeseite, wo sie den eigentlichen Fluss nur beschwert.
 * Jetzt wird sie als eigener Chunk erst nach dem ersten Rendern
 * nachgeladen; Funktion und Aussehen bleiben unverändert, die Pille
 * erscheint einen Moment später statt das Seiten-JS zu blockieren.
 */
const SupportChat = dynamic(() => import("@/components/SupportChat"), {
  ssr: false,
});

export default function LazySupportChat() {
  return <SupportChat />;
}
