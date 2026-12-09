import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import { blogPosts } from "@/lib/blog";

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
    page("/docs", 0.7, "monthly"),
    page("/docs/erste-schritte", 0.6, "monthly"),
    page("/docs/freelancer", 0.6, "monthly"),
    page("/docs/clients", 0.6, "monthly"),
    page("/docs/agent", 0.6, "monthly"),
    page("/docs/trust-record", 0.6, "monthly"),
    page("/docs/score", 0.6, "monthly"),
    page("/docs/claude", 0.6, "monthly"),
    page("/docs/plattformen", 0.6, "monthly"),
    page("/roadmap", 0.5, "monthly"),
    page("/blog", 0.7, "weekly"),
    ...blogPosts().map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: new Date(p.updated),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    page("/ueber-myulo", 0.5, "monthly"),
    page("/support", 0.5, "monthly"),
    /* /login ist per Layout-Metadaten noindex — noindex-Seiten gehören
       nicht in die Sitemap (SEO-Fix 10. Dez. 2026). */
    page("/impressum", 0.3, "yearly"),
    page("/datenschutz", 0.3, "yearly"),
    page("/agb", 0.3, "yearly"),
  ];
}
