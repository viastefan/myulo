import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  ) => ({
    url: `${SITE_URL}${path}`,
    lastModified: now,
    changeFrequency,
    priority,
  });
  return [
    page("/", 1.0, "weekly"),
    page("/plattformen", 0.8, "weekly"),
    page("/preise", 0.8, "monthly"),
    page("/faq", 0.7, "monthly"),
    page("/login", 0.5, "monthly"),
    page("/impressum", 0.3, "yearly"),
    page("/datenschutz", 0.3, "yearly"),
  ];
}
