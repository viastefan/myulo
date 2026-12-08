import { ImageResponse } from "next/og";
import { M_PATH } from "@/components/LogoMark";

/**
 * Alle Marken-Bilder (Social-Bild, Favicons, App-Icons) werden zur Laufzeit
 * aus dem Herz-M-Pfad generiert — kein einziges Binär-Asset im Repo nötig,
 * und Logo-Änderungen wirken sofort überall.
 */

const GLYPH_RATIO = 724 / 574; // Breite/Höhe des Herz-M-ViewBox-Ausschnitts

export function glyphDataUri(color: string): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 724 574">` +
    `<path d="${M_PATH}" fill="${color}" fill-rule="evenodd"/></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

function glyphImg(color: string, height: number) {
  return (
    // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
    <img
      src={glyphDataUri(color)}
      width={Math.round(height * GLYPH_RATIO)}
      height={height}
    />
  );
}

/** Die App-Kachel: dunkler Verlauf, weißes Herz-M — wie das gesetzte App-Icon.
 *  square=true für Apple (dort maskiert das System selbst). */
export function tileIcon(size: number, opts?: { square?: boolean }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(135deg, #404046 0%, #101013 100%)",
          borderRadius: opts?.square ? 0 : Math.round(size * 0.26),
        }}
      >
        {glyphImg("#ffffff", Math.round(size * 0.49))}
      </div>
    ),
    { width: size, height: size },
  );
}

export async function tileIconPngBuffer(size: number): Promise<Buffer> {
  const res = tileIcon(size);
  return Buffer.from(await res.arrayBuffer());
}

/** Das Social-Bild (1200×630): helle Fassung — dunkles Herz-M auf Weiß,
 *  Wortmarke „Myulo" + eine Zeile. Keine Plattform-Logos, kein Ballast. */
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
        {glyphImg("#0a0a0a", 168)}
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
