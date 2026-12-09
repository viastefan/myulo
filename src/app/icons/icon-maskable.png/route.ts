import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Maskable-Icon 512×512 — braucht technisch eine Vollfläche: schwarz,
 *  darauf die weiße Glyphe in der Safe-Zone, ohne Rand/Kachel-Linie. */
export function GET() {
  return bareIcon(512, { bg: "#000000", glyphWidth: 0.76 });
}
