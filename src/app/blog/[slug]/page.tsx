import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import BlogMarkdown from "@/components/BlogMarkdown";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { blogPost, blogPosts, blogCategories, formatBlogDate } from "@/lib/blog";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return blogPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const p = blogPost(slug);
  if (!p) return {};
  const fullTitle = `${p.title} – Myulo`;
  return {
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "de_DE",
      url: `/blog/${p.slug}`,
      title: fullTitle,
      description: p.description,
      publishedTime: p.date,
      modifiedTime: p.updated,
      section: p.category,
      tags: p.keywords,
      /* Wie in pageMeta (SEO-Fix 10. Dez. 2026): ohne explizites Bild
         kein og:image auf Artikel-Seiten. */
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: SITE_NAME }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: p.description,
      images: ["/opengraph-image"],
    },
  };
}

/**
 * Blog-Beitrag (Start 9. Dez. 2026): Aufbau wie die forma-si-Artikel —
 * Seitenkopf mit Titel, Lead und Meta-Zeile; darunter Dreispalten-Raster
 * mit Kapitel-Navigation links, Textspalte (max. 44 rem) in der Mitte und
 * Inhaltsverzeichnis rechts; Artikel-Fuß mit ehrlichem Satz + schwarzem
 * Button. Auf Mobil fallen die Seiten-Spalten weg.
 */
export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const p = blogPost(slug);
  if (!p) notFound();
  const lang = await getLang();
  const de = lang === "de";
  const all = blogPosts();
  const cats = blogCategories();

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      dateModified: p.updated,
      inLanguage: "de-DE",
      articleSection: p.category,
      keywords: p.keywords.join(", "),
      mainEntityOfPage: `${SITE_URL}/blog/${p.slug}`,
      author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
      publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Myulo", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        {
          "@type": "ListItem",
          position: 3,
          name: p.title,
          item: `${SITE_URL}/blog/${p.slug}`,
        },
      ],
    },
    ...(p.faq.length
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: p.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ]
      : []),
  ];

  return (
    <main id="main-content" className="min-h-screen bg-night">
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="tx-inset max-w-3xl">
          <p className="text-[13px] text-fog">
            <Link href="/" className="transition-colors hover:text-ink">
              Myulo
            </Link>
            <span aria-hidden className="mx-2">
              /
            </span>
            <Link href="/blog" className="transition-colors hover:text-ink">
              Blog
            </Link>
          </p>
          <h1 className="font-display t-page mt-5 font-medium text-balance text-ink">
            {p.title}
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist">{p.description}</p>
          <p className="mt-6 text-[13px] leading-6 text-fog">
            {p.category} · {formatBlogDate(p.date, lang)}
            {p.updated !== p.date &&
              ` · ${de ? "aktualisiert" : "updated"} ${formatBlogDate(p.updated, lang)}`}{" "}
            · {p.minutes} {de ? "Min. Lesezeit" : "min read"}
          </p>
        </div>

        <div className="mt-14 grid gap-10 border-t border-ink/10 pt-12 sm:pt-16 lg:grid-cols-[14rem_minmax(0,1fr)_13rem] lg:gap-12">
          {/* Kapitel-Navigation links (nur Desktop) */}
          <aside className="hidden lg:block">
            <nav aria-label="Blog" className="sticky top-24 space-y-6 text-[13.5px]">
              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-mist transition-colors hover:text-ink"
              >
                <span aria-hidden>←</span> {de ? "Alle Beiträge" : "All articles"}
              </Link>
              {cats.map((c) => (
                <div key={c}>
                  <p className="mb-2 text-[12px] text-fog">{c}</p>
                  <ul className="space-y-1">
                    {all
                      .filter((x) => x.category === c)
                      .map((x) => (
                        <li key={x.slug}>
                          <Link
                            href={`/blog/${x.slug}`}
                            aria-current={x.slug === p.slug ? "page" : undefined}
                            className={`block rounded-md px-2 py-1 leading-snug transition-colors ${
                              x.slug === p.slug
                                ? "bg-panel text-ink"
                                : "text-mist hover:text-ink"
                            }`}
                          >
                            {x.title.split(/ [–—-] /)[0]}
                          </Link>
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          <article className="mx-auto w-full min-w-0 max-w-[44rem]">
            <BlogMarkdown source={p.body} />
            <div className="mt-14 flex flex-col gap-5 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[16px] font-medium text-ink">
                  {de ? "Bereit, wenn du es bist." : "Ready when you are."}
                </p>
                <p className="mt-0.5 text-[14.5px] text-mist">
                  {de
                    ? "Dein Konto ist per E-Mail-Code in einer Minute erstellt — ganz ohne Passwort."
                    : "Your account is created by email code in a minute — no password needed."}
                </p>
              </div>
              <Link
                href="/login"
                className="btn btn-primary min-h-[44px] shrink-0 self-start px-6 text-[15px] sm:self-auto"
              >
                {de ? "Konto erstellen" : "Create account"}
              </Link>
            </div>
          </article>

          {/* Inhaltsverzeichnis rechts (nur Desktop) */}
          <aside className="hidden lg:block">
            <nav aria-label={de ? "Auf dieser Seite" : "On this page"} className="sticky top-24 text-[13px]">
              <p className="mb-3 text-[12px] text-fog">
                {de ? "Auf dieser Seite" : "On this page"}
              </p>
              <ul className="space-y-1.5 border-l border-ink/10">
                {p.headings.map((h) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      className={`-ml-px block border-l border-transparent leading-snug text-mist transition-colors hover:border-ink hover:text-ink ${
                        h.level === 3 ? "pl-6" : "pl-3"
                      }`}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </section>

      <SiteEnd />
    </main>
  );
}
