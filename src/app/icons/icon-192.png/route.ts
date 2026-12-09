import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Manifest-Icon 192×192 — weiße Glyphe auf Transparenz, kein Kachel-Container. */
export function GET() {
  return bareIcon(192);
}
