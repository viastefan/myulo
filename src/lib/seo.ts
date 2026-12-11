import type { Metadata } from "next";

/**
 * Zentrale SEO-/GEO-Konstanten. Kanonische URL ist die live erreichbare
 * Produktions-URL; sobald myulo.de per DNS auf Vercel zeigt, hier umstellen.
 */
export const SITE_URL = "https://myulo-r48e.vercel.app";
export const SITE_NAME = "Myulo";
export const SITE_TITLE = "Myulo – Every platform. One view.";
export const SITE_DESCRIPTION =
  "Myulo collects freelance projects from 48 platforms, scores each one against your profile with a reason you can read, and its agent applies for you inside guardrails you set — minimum score, daily limit, guaranteed matches.";
export const OG_IMAGE_ALT = "Myulo – We match freelancers with projects.";

/** Vollständiges Metadaten-Set für eine öffentliche Seite (Titel läuft über
 *  das Root-Template „%s – Myulo"). */
export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = `${opts.title} – Myulo`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: opts.path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      url: opts.path,
      title: fullTitle,
      description: opts.description,
      /* Explizit gesetzt (SEO-Fix 10. Dez. 2026): Sobald eine Seite ihr
         eigenes openGraph-Objekt definiert, fällt das OG-Bild aus der
         Datei-Konvention (src/app/opengraph-image.tsx) weg — ohne diese
         Angabe hatten alle Unterseiten live kein og:image. */
      images: [
        { url: "/opengraph-image", width: 1200, height: 630, alt: OG_IMAGE_ALT },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: opts.description,
      images: ["/opengraph-image"],
    },
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Myulo",
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/icons/icon-512.png`,
  description: SITE_DESCRIPTION,
  areaServed: "European Union",
  contactPoint: {
    "@type": "ContactPoint",
    email: "stefandirnberger@viawen.com",
    contactType: "customer support",
    url: `${SITE_URL}/support`,
  },
  sameAs: [
    "https://www.instagram.com/myuloai/",
    "https://www.youtube.com/@myuloapp",
  ],
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Myulo",
  url: `${SITE_URL}/`,
  inLanguage: "en",
};

export const softwareApplicationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Myulo",
  url: `${SITE_URL}/`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description:
    "Myulo is a web app for experienced IT and design freelancers in the DACH region. It collects projects from 48 freelancer platforms into one view, scores every project against the freelancer's profile with a readable reason, and its agent applies directly in the freelancer's own session, inside guardrails the freelancer sets (minimum score, daily limit). Paid plans carry a match guarantee: a minimum number of matches above the personal threshold per month, or the month is free.",
  offers: [
    {
      "@type": "Offer",
      name: "Free",
      price: "0",
      priceCurrency: "EUR",
      description: "Free forever: projects from 1 platform in one view, matching score with a reason, 1 application per day.",
    },
    {
      "@type": "Offer",
      name: "Basic",
      price: "29",
      priceCurrency: "EUR",
      description: "€29 per month: all 48 platforms in one view, scored matches and application drafts.",
    },
    {
      "@type": "Offer",
      name: "Pro",
      price: "59",
      priceCurrency: "EUR",
      description: "€59 per month: everything in Basic, new matches first, follow-up automation, reply-rate analytics, priority support.",
    },
  ],
};
