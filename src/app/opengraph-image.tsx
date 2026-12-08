import { socialImage } from "@/lib/icon-image";
import { OG_IMAGE_ALT } from "@/lib/seo";

export const runtime = "nodejs";
export const alt = OG_IMAGE_ALT;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return socialImage();
}
