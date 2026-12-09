import type { Match } from "./data";

/**
 * Die Match-Garantie hinter „Guaranteed best match":
 * In einem bezahlten Monat garantiert Myulo eine Mindestzahl an
 * Matches OBERHALB der persönlichen Score-Schwelle des Nutzers
 * (seine Agent-Einstellung). Wird die Zahl nicht erreicht, ist der
 * Monat kostenlos — er wird nicht berechnet bzw. verlängert sich
 * gratis, bis die Matches da sind. Die Garantie gilt für Matches,
 * niemals für Antworten, Interviews oder Zuschläge.
 */
export const GUARANTEE_TARGETS = { basic: 3, pro: 5 } as const;

export function matchesAboveThreshold(
  matches: Match[],
  threshold: number,
): number {
  return matches.filter((m) => m.score >= threshold).length;
}
