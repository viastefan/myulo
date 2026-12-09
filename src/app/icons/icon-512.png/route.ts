import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Manifest-Icon 512×512 — weiße Glyphe auf Transparenz, kein Kachel-Container. */
export function GET() {
  return bareIcon(512);
}
