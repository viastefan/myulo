import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** Favicon: weiße App-Kachel mit der Herz-M-Glyphe in Royal-Blau (#2451E6). */
export default function Icon() {
  return bareIcon(512);
}
