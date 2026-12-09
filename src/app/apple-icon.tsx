import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Apple-Touch-Icon: schwarze Vollfläche (iOS füllt Transparenz sonst
 *  selbst schwarz auf), darauf nur die weiße Glyphe, groß, ohne Rand. */
export default function AppleIcon() {
  return bareIcon(180, { bg: "#000000", glyphWidth: 0.8 });
}
