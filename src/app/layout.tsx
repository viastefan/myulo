import type { Metadata, Viewport } from "next";
import { Inter_Tight } from "next/font/google";
import {
  SITE_DESCRIPTION,
  SITE_TITLE,
  SITE_URL,
  organizationJsonLd,
  websiteJsonLd,
} from "@/lib/seo";
import { Analytics } from "@vercel/analytics/next";
import SwRegister from "@/components/SwRegister";
import CookieBanner from "@/components/CookieBanner";
import { LangProvider } from "@/components/Lang";
import { getLang } from "@/lib/i18n";
import "./globals.css";

/* Eine Schrift für alles: Inter Tight – wie in den Instagram-Posts.
   Ein Weight-System: Headlines und Betonungen 500, dazu 700 nur für die
   Wortmarke im Logo. Keine weiteren Stärken. */
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s – Myulo",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Myulo",
  keywords: [
    "freelancer projects",
    "freelance matching",
    "freelancermap",
    "GULP",
    "Malt",
    "freelance platforms",
    "project alerts",
    "IT freelancer",
    "DACH",
    "Myulo",
  ],
  authors: [{ name: "Stefan Dirnberger" }],
  creator: "Myulo",
  publisher: "Myulo",
  category: "business",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    siteName: "Myulo",
    locale: "en_US",
    url: "/",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Myulo",
  },
  /* Icons kommen aus den Datei-Konventionen (icon.svg theme-aware,
     icon.tsx, apple-icon.tsx, favicon.ico-Route) — hier nichts setzen,
     sonst überstimmt die Metadata-API die Konventionen. */
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f3ee" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      className={interTight.variable}
      suppressHydrationWarning
    >
      <head>
        {/* Theme vor dem ersten Paint setzen (gespeicherte Wahl, sonst LIGHT – Dark nur per Toggle) – verhindert Flackern */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("myulo-theme");if(t!=="light"&&t!=="dark"){t="light";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`,
          }}
        />
        {/* Strukturdaten: Organisation + Website (GEO/SEO) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteJsonLd),
          }}
        />
      </head>
      <body>
        {/* Sprung-Link: nur per Tastatur sichtbar, erstes fokussierbares Element */}
        <a href="#main-content" className="skip-link">
          {lang === "de" ? "Zum Inhalt springen" : "Skip to content"}
        </a>
        <LangProvider initial={lang}>
          {children}
          <CookieBanner />
        </LangProvider>
        <SwRegister />
        {/* Vercel Web Analytics: cookieless, keine personenbezogenen Daten —
            Aktivierung zusätzlich im Vercel-Dashboard (Projekt → Analytics). */}
        <Analytics />
      </body>
    </html>
  );
}
