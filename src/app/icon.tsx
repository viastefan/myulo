import { bareIcon } from "@/lib/icon-image";

export const runtime = "nodejs";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

/** Favicon: nur die weiße Herz-M-Glyphe, groß, auf Transparenz. */
export default function Icon() {
  return bareIcon(512);
}
