import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Manifest-Icon 512×512 — weiße App-Kachel, Herz-M in Royal-Blau (#2451E6). */
export function GET() {
  return bareIcon(512);
}
