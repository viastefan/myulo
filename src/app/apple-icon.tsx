import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple-Touch-Icon: weiße Vollfläche (iOS maskiert selbst), darauf die
 *  Herz-M-Glyphe in Royal-Blau (#2451E6), groß, ohne Rand. */
export default function AppleIcon() {
  return bareIcon(180, { square: true });
}
