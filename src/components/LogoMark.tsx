/**
 * Das Myulo-Zeichen (Herz-M) als SVG-Pfad, aus der Logo-Maske getract –
 * bewusst kein PNG, damit es in jeder Größe scharf bleibt.
 */

/** Die Markenfarbe des Logo-Zeichens (Nutzer-Vorgabe 9. Dez. 2026,
 * 21:44 Uhr): modernes Royal-Blau auf Weiß — ersetzt Petrol (#0A5C63)
 * und die schwarze Fassung als Icon/Logo. Seit dem Farbsystem-Ausbau
 * (9. Dez. 2026, 22:40 Uhr) ist sie das KERN-BLAU einer Familie
 * (docs/farbsystem.md): BRAND_BLUE auf hellen Flächen, BRAND_BLUE_BRIGHT
 * als definierte Dark-Mode-Stufe auf dem Blau-Schwarz der dunklen
 * Flächen — die Glyphe steht nie in einer undefinierten Stufe. */
export const BRAND_BLUE = "#2451E6";
/** Dark-Mode-Stufe des Marken-Blaus: gleiche Familie (Hue 226°),
 *  auf neutralem Schwarz mit 6.5:1 lesbar. */
export const BRAND_BLUE_BRIGHT = "#6F8DF1";
/** Das neutrale Schwarz der dunklen Flächen (seit der Neutral-
 *  Korrektur 10. Dez. 2026 kein Blau-Schwarz mehr). */
export const BRAND_BLACK = "#000000";
export const M_PATH =
  "M15.0 -0.2 L198.0 -0.5 L210.0 2.0 L220.0 5.9 L238.0 16.9 L251.0 28.2 L263.3 41.0 L283.2 66.0 L316.5 112.0 L332.8 131.0 L346.0 142.1 L352.0 145.3 L359.0 147.5 L366.0 145.4 L374.0 141.0 L380.0 136.3 L390.3 126.0 L404.1 109.0 L443.5 55.0 L465.0 30.5 L482.0 15.7 L491.0 9.8 L503.0 3.9 L513.0 0.7 L521.0 -0.5 L699.0 -0.5 L705.0 0.1 L712.7 4.0 L717.2 10.0 L719.3 22.0 L719.3 547.0 L718.3 556.0 L715.5 562.0 L711.0 566.4 L705.0 568.9 L408.6 569.0 L452.0 538.4 L496.0 505.3 L526.0 480.3 L550.0 457.7 L573.6 431.0 L588.2 410.0 L599.4 388.0 L604.1 375.0 L607.1 363.0 L608.9 351.0 L609.4 334.0 L608.4 320.0 L606.5 309.0 L603.4 298.0 L598.1 285.0 L592.3 275.0 L585.6 266.0 L575.0 255.4 L566.0 248.6 L554.0 241.7 L543.0 236.9 L529.0 232.5 L515.0 229.5 L485.0 226.8 L469.0 227.6 L459.0 229.7 L447.0 233.7 L438.0 237.9 L419.0 250.7 L381.9 283.0 L372.0 289.2 L363.0 292.4 L359.0 292.9 L351.0 291.3 L341.0 286.2 L329.0 277.0 L302.0 252.8 L290.0 243.8 L280.0 237.7 L263.0 230.7 L242.0 226.9 L226.0 227.0 L203.0 229.5 L182.0 234.7 L164.0 241.9 L151.0 249.6 L140.0 258.5 L128.8 271.0 L120.8 284.0 L113.7 302.0 L110.7 315.0 L109.0 334.0 L109.5 351.0 L112.6 369.0 L116.7 382.0 L122.6 396.0 L132.6 414.0 L144.7 431.0 L158.0 446.7 L175.0 464.4 L192.1 480.0 L238.0 517.4 L309.8 569.0 L16.0 569.5 L9.0 567.3 L6.0 565.3 L1.7 560.0 L-0.5 553.0 L-0.5 16.0 L0.7 11.0 L4.5 5.0 L9.0 1.7 L14.2 0.0 Z";

/** Nur das Zeichen, ohne Kachel. Standard: Weiß (für feste dunkle Flächen).
 *  Mit tone="current" erbt es die Textfarbe (currentColor) und kippt mit dem Theme.
 *  tone="blue" ist die Markenfarbe (BRAND_BLUE, Royal-Blau) — für feste helle
 *  Flächen/Kacheln (LogoMark, App-Icon), in beiden Modi Blau.
 *  tone="brand" ist die Marke auf der Seitenfläche — gelöst über die
 *  CSS-Klasse .glyph-brand in globals.css: auf hellen Flächen das
 *  Kern-Blau, auf dunklen die Dark-Mode-Stufe (Farbsystem,
 *  docs/farbsystem.md). */
export function LogoGlyph({
  className = "",
  tone = "white",
}: {
  className?: string;
  tone?: "white" | "current" | "blue" | "brand";
}) {
  return (
    <svg
      viewBox="-2 -2 724 574"
      className={`${tone === "brand" ? "glyph-brand" : ""} ${className}`}
      style={tone === "blue" ? { color: BRAND_BLUE } : undefined}
      fill={tone === "white" ? "#ffffff" : "currentColor"}
      fillRule="evenodd"
      aria-hidden="true"
    >
      <path d={M_PATH} />
    </svg>
  );
}

/**
 * Das Zeichen klein und ANIMIERT (Nutzer-Vorgabe 9. Dez. 2026): sanft
 * atmend statt groß und statisch — für den Chat-Kopf, die Sidebar und
 * als Denken-Indikator. Die Animation liegt in der Klasse
 * .logo-breathe (globals.css) und respektiert prefers-reduced-motion.
 */
export function LogoGlyphAnimated({
  className = "h-6 w-auto",
  tone = "brand",
}: {
  className?: string;
  tone?: "white" | "current" | "blue" | "brand";
}) {
  return (
    <span className="logo-breathe inline-flex" aria-hidden="true">
      <LogoGlyph tone={tone} className={className} />
    </span>
  );
}

/** Kompakte Logo-Kachel: Weiß mit Zeichen in Marken-Blau – nur noch für feste Visuals. */
export default function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[26%] bg-white ring-1 ring-ink/10 ${className}`}
      aria-hidden="true"
    >
      <LogoGlyph tone="blue" className="w-[62%]" />
    </span>
  );
}

/**
 * Logo-Lockup OHNE Hintergrund und ohne Container: nur das Herz-M plus
 * Wortmarke, eng beieinander, als eine Einheit auf gleicher Zeilenhöhe.
 * Das Zeichen läuft über tone="brand" (Marken-Blau in beiden Modi),
 * die Wortmarke bleibt in ink.
 * Eine Stufe größer als früher (Nutzer-Vorgabe 9. Dez. 2026).
 */
export function LogoLockup({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-ink ${className}`}
      aria-hidden="true"
    >
      <LogoGlyph tone="brand" className="h-[19px] w-auto shrink-0" />
      <span className="font-display text-[17px] leading-none font-bold tracking-[-0.015em]">
        Myulo
      </span>
    </span>
  );
}
