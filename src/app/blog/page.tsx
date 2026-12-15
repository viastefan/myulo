import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import { pageMeta, SITE_URL } from "@/lib/seo";
import { getLang } from "@/lib/i18n";
import { blogPosts, blogCategories, formatBlogDate } from "@/lib/blog";

export const metadata: Metadata = pageMeta({
  title: "Blog",
  description:
    "Der Myulo-Blog: warum Freelancer ihre Jobsuche neu denken, wie der Match-Score entsteht und warum der Agent mit Leitplanken arbeitet statt mit Massenversand.",
  path: "/blog",
});

const fmtShort = (d: string, lang: "de" | "en") =>
  new Date(d).toLocaleDateString(lang === "de" ? "de-DE" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/**
 * Blog-Übersicht (Start 9. Dez. 2026): Struktur wie der forma-si-Ratgeber —
 * ruhiger Seitenkopf, eine Empfehlungs-Karte, darunter die Chronik mit
 * Datums-Spalte links und Beitrag rechts, Haarlinien statt Kartenraster.
 * Die Beiträge selbst sind deutsch; die Oberfläche folgt der Seitensprache.
 */
export default async function BlogPage() {
  const lang = await getLang();
  const de = lang === "de";
  const list = blogPosts();
  const cats = blogCategories();
  const [featured, ...rest] = list;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/blog`,
    url: `${SITE_URL}/blog`,
    name: "Myulo Blog",
    inLanguage: "de-DE",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: list.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/blog/${p.slug}`,
        name: p.title,
      })),
    },
  };

  return (
    <main id="main-content" className="min-h-screen bg-night">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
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
            Blog
          </p>
          <h1 className="font-display t-page mt-5 font-medium text-ink">Blog</h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-mist">
            {de
              ? "Wie Myulo arbeitet — und warum: alle Plattformen in einer Ansicht, ein Score mit offener Rechnung und ein Agent, der sich an Regeln hält statt an Volumen."
              : "How Myulo works — and why: every platform in one view, a score with an open calculation, and an agent that follows rules instead of volume. Our articles are published in German."}
          </p>
          {cats.length > 1 && (
            <nav aria-label={de ? "Kategorien" : "Categories"} className="mt-8">
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
                {cats.map((c) => (
                  <li key={c}>
                    <a
                      href={`#${c.toLowerCase()}`}
                      className="text-mist transition-colors hover:text-ink"
                    >
                      {c}&nbsp;
                      <span className="text-fog tabular-nums">
                        {list.filter((p) => p.category === c).length}
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        {featured && (
          <div className="mt-14">
            <Link
              href={`/blog/${featured.slug}`}
              className="card group flex flex-col gap-4 p-6 transition-transform sm:flex-row sm:items-center sm:justify-between sm:p-8"
            >
              <span className="min-w-0">
                <span className="block text-[13px] text-fog">
                  {de ? "Neuester Beitrag" : "Latest article"} · {featured.category} ·{" "}
                  {fmtShort(featured.date, lang)}
                </span>
                <span className="font-display mt-2 block text-[clamp(1.25rem,1.1rem+0.6vw,1.6rem)] leading-snug font-medium text-ink">
                  {featured.title}
                </span>
                <span className="mt-2 block max-w-2xl text-[15.5px] leading-relaxed text-mist">
                  {featured.description}
                </span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 text-[15px] font-medium text-ink">
                {de ? "Weiterlesen" : "Read more"}
                <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                  →
                </span>
              </span>
            </Link>
          </div>
        )}

        <div className="mt-16">
          <ol className="border-t border-ink/10">
            {rest.map((p) => (
              <li
                key={p.slug}
                className="grid gap-3 border-b border-ink/10 py-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-12 md:py-12"
              >
                <div className="md:sticky md:top-24 md:self-start">
                  <time dateTime={p.date} className="text-[15px] text-ink">
                    {fmtShort(p.date, lang)}
                  </time>
                  <p className="mt-1 flex items-center gap-2 text-[13px] text-fog">
                    <a
                      href={`#${p.category.toLowerCase()}`}
                      className="-my-3 py-3 transition-colors hover:text-ink"
                    >
                      {p.category}
                    </a>
                    <span aria-hidden>·</span>
                    {p.minutes} {de ? "Min." : "min"}
                  </p>
                </div>
                  <div className="min-w-0 max-w-[44rem]">
                    <h2 className="font-display t-h2 font-medium text-balance text-ink">
                      <Link
                        href={`/blog/${p.slug}`}
                        className="underline-offset-8 decoration-fog/50 hover:underline"
                      >
                        {p.title}
                      </Link>
                    </h2>
                    <p className="mt-4 text-[16.5px] leading-[1.6] text-pretty text-mist">
                      {p.description}
                    </p>
                  <Link
                    href={`/blog/${p.slug}`}
                    className="group mt-4 inline-flex items-center gap-2 text-[15px] font-medium text-ink"
                  >
                    {de ? "Weiterlesen" : "Read more"}
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">
                      →
                    </span>
                  </Link>
                </div>
              </li>
            ))}
          </ol>
          {cats.map((c) => (
            <span key={c} id={c.toLowerCase()} className="sr-only">
              {c}
            </span>
          ))}
        </div>

        <p className="tx-inset mt-14 max-w-2xl text-[15px] leading-relaxed text-fog">
          {de
            ? `Alle Beiträge erscheinen auf Deutsch. Der neueste steht oben — aktuell: „${featured?.title}" vom ${featured ? formatBlogDate(featured.date) : ""}.`
            : "All articles are published in German. The newest one is at the top."}
        </p>
      </section>

      <SiteEnd />
    </main>
  );
}
