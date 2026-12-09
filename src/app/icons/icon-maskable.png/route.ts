import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Maskable-Icon 512×512 — weiße Vollfläche, darauf die Herz-M-Glyphe in
 *  Royal-Blau (#2451E6) in der Safe-Zone, ohne Rand/Kachel-Linie. */
export function GET() {
  return bareIcon(512, { square: true, glyphScale: 0.44 });
}
