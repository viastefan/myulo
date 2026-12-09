import fs from "node:fs";
import path from "node:path";

/**
 * Blog-Daten (Start 9. Dez. 2026): Aufbau wie der forma-si-Ratgeber —
 * ein Markdown-File pro Beitrag in `content/blog/`, Dateiname = Slug,
 * Frontmatter als einfaches `key: value`. Kein CMS, keine Datenbank;
 * neue Beiträge sind neue Dateien. Die drei Start-Beiträge sind deutsch;
 * die Blog-Oberfläche selbst läuft zweisprachig wie der Rest der Seite.
 */

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated: string;
  category: string;
  keywords: string[];
  body: string;
  minutes: number;
  /** Redaktionelle Reihenfolge bei gleichem Datum (kleiner = weiter oben). */
  order: number;
  headings: Array<{ id: string; text: string; level: 2 | 3 }>;
  faq: Array<{ q: string; a: string }>;
};

const DIR = path.join(process.cwd(), "content", "blog");

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function parse(file: string): BlogPost {
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error(`Frontmatter fehlt: ${file}`);
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  const body = m[2].trim();
  const headings = [...body.matchAll(/^(##|###) (.+)$/gm)].map((h) => ({
    id: slugify(h[2]),
    text: h[2],
    level: h[1].length as 2 | 3,
  }));
  const words = body.split(/\s+/).length;
  return {
    slug: file.replace(/\.md$/, ""),
    title: meta.title ?? file,
    description: meta.description ?? "",
    date: meta.date ?? "2026-12-09",
    updated: meta.updated ?? meta.date ?? "2026-12-09",
    category: meta.category ?? "Produkt",
    keywords: (meta.keywords ?? "")
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean),
    body,
    minutes: Math.max(2, Math.round(words / 200)),
    order: Number(meta.order ?? 99),
    headings,
    faq: parseFaq(body),
  };
}

const plain = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

/** Liest „### Frage" + Absätze aus dem Abschnitt „## Häufige Fragen" (für FAQPage-Daten). */
function parseFaq(body: string) {
  const m = /^## Häufige Fragen\s*\n([\s\S]*?)(?=^## |(?![\s\S]))/m.exec(body);
  if (!m) return [];
  return m[1]
    .split(/^### /m)
    .slice(1)
    .map((chunk) => {
      const [q, ...rest] = chunk.split("\n");
      return { q: plain(q), a: plain(rest.join("\n")) };
    })
    .filter((f) => f.q && f.a);
}

let cache: BlogPost[] | null = null;

/** Alle Beiträge: neuestes Datum zuerst, bei Gleichstand redaktionelle Reihenfolge. */
export function blogPosts(): BlogPost[] {
  if (cache) return cache;
  if (!fs.existsSync(DIR)) return (cache = []);
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map(parse)
    .sort((a, b) => (a.date === b.date ? a.order - b.order : a.date < b.date ? 1 : -1));
  return cache;
}

export const blogPost = (slug: string) => blogPosts().find((p) => p.slug === slug);
export const blogCategories = () => Array.from(new Set(blogPosts().map((p) => p.category)));
export const formatBlogDate = (d: string, lang: "de" | "en" = "de") =>
  new Date(d).toLocaleDateString(lang === "de" ? "de-DE" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
