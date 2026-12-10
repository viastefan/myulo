import { ImageResponse } from "next/og";
import { BRAND_BLUE, M_PATH } from "@/components/LogoMark";

/**
 * Alle Marken-Bilder (Social-Bild, Favicons, App-Icons) werden zur Laufzeit
 * aus dem Herz-M-Pfad generiert — kein einziges Binär-Asset im Repo nötig,
 * und Logo-Änderungen wirken sofort überall.
 *
 * Das Icon der aktuellen Linie (Nutzer-Vorgabe 9. Dez. 2026, 21:44 Uhr):
 * Herz-M in modernem Royal-Blau (BRAND_BLUE, #2451E6) auf WEISSEM Grund —
 * hell und modern, weg von der schwarzen Fassung und vom Petrol.
 */

const GLYPH_RATIO = 724 / 574; // Breite/Höhe des Herz-M-ViewBox-Ausschnitts

export function glyphDataUri(color: string, width: number, height: number): string {
  // Explizite width/height-Attribute sind Pflicht: Ohne sie rastert der
  // OG-Renderer (resvg) die Glyphe in einer kleinen Standardgröße und
  // skaliert sie danach hoch — die Kanten werden weich/unscharf
  // (Icon-Schärfe-Fix, 10. Dez. 2026). Mit Zielgröße im SVG rendert sie
  // in exakt der Auflösung, in der sie im Bild steht.
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="-2 -2 724 574">` +
    `<path d="${M_PATH}" fill="${color}" fill-rule="evenodd"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

function glyphImg(color: string, height: number) {
  const width = Math.round(height * GLYPH_RATIO);
  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      src={glyphDataUri(color, width, height)}
      width={width}
      height={height}
    />
  );
}

/** Die App-Kachel im Stil einer echten iOS-App-Kachel: weiße Kachel,
 *  Herz-M in der Markenfarbe Royal-Blau (#2451E6) mit korrekter Safe-Zone
 *  (Zeichen ~54 % der Kachelhöhe, rundum Luft), dazu eine feine Ringlinie,
 *  damit die weiße Kachel auf hellen Flächen lesbar bleibt. square=true für
 *  Apple (dort maskiert das System selbst); maskable=true rendert die
 *  vollflächige Android-Fassung mit kleinerem Zeichen in der Safe-Zone.
 *  Wird nur noch für das Social-Bild-Umfeld/App-Kontexte genutzt — die
 *  Browser-Favicons laufen über bareIcon (unten). */
export function tileIcon(
  size: number,
  opts?: { square?: boolean; maskable?: boolean },
) {
  const glyphH = Math.round(size * (opts?.maskable ? 0.44 : 0.54));
  const ring = Math.max(1, Math.round(size / 256));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: "#ffffff",
          borderRadius: opts?.square || opts?.maskable ? 0 : Math.round(size * 0.24),
          ...(opts?.maskable
            ? {}
            : { boxShadow: `inset 0 0 0 ${ring}px rgba(10,10,10,0.10)` }),
        }}
      >
        {glyphImg(BRAND_BLUE, glyphH)}
      </div>
    ),
    { width: size, height: size },
  );
}

export async function tileIconPngBuffer(size: number): Promise<Buffer> {
  const res = tileIcon(size);
  return Buffer.from(await res.arrayBuffer());
}

/** Das Icon der aktuellen Linie (Nutzer-Vorgabe 9. Dez. 2026, 21:44 Uhr):
 *  Herz-M in Royal-Blau (#2451E6) auf WEISSEM Grund — als abgerundete
 *  App-Kachel (Standard, für Browser-Favicon und PWA „any") oder als
 *  weiße Vollfläche (square=true für Apple-Touch und Maskable, dort
 *  maskiert das System selbst bzw. braucht die Safe-Zone: glyphScale
 *  0.44 statt 0.54). Kein Schwarz, kein Petrol mehr. */
export function bareIcon(
  size: number,
  opts?: { square?: boolean; glyphScale?: number },
) {
  const glyphH = Math.round(size * (opts?.glyphScale ?? 0.54));
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          borderRadius: opts?.square ? 0 : Math.round(size * 0.24),
        }}
      >
        {glyphImg(BRAND_BLUE, glyphH)}
      </div>
    ),
    { width: size, height: size },
  );
}

/** Das Social-Bild (1200×630): helle Fassung — Herz-M in Royal-Blau auf
 *  Weiß, Wortmarke „Myulo" in Fast-Schwarz + eine Zeile. Keine
 *  Plattform-Logos, kein Ballast. */
export function socialImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          color: "#0a0a0a",
        }}
      >
        {glyphImg(BRAND_BLUE, 168)}
        <div
          style={{
            marginTop: 40,
            fontSize: 92,
            fontWeight: 800,
            letterSpacing: -3,
            lineHeight: 1,
          }}
        >
          Myulo
        </div>
        <div
          style={{
            marginTop: 20,
            fontSize: 34,
            fontWeight: 500,
            color: "rgba(10,10,10,0.6)",
          }}
        >
          We match freelancers with projects.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
