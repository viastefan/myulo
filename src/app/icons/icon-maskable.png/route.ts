import { tileIcon } from "@/lib/icon-image";

export const runtime = "nodejs";

/** Maskable-Icon 512×512 — vollflächige Kachel, Zeichen in der Safe-Zone. */
export function GET() {
  return tileIcon(512, { maskable: true });
}
