import { tileIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Manifest-Icon 512×512 — zur Laufzeit generiert (kein Binär-Asset im Repo). */
export function GET() {
  return tileIcon(512);
}
