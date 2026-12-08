import type { Metadata } from "next";
import { Inter_Tight } from "next/font/google";
import "./globals.css";

/* Eine Schrift für alles: Inter Tight – wie in den Instagram-Posts.
   Headlines laufen über die Gewichte 700/800, Fließtext über 500/600. */
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Myulo – Alle Plattformen. Eine Ansicht.",
  description:
    "Myulo findet die Projekte, die wirklich zu dir passen – und schreibt die Bewerbung gleich mit. Du gibst nur noch frei.",
  manifest: "/manifest.webmanifest",
  themeColor: "#0f0e0d",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Myulo",
  },
  icons: {
    icon: "/icons/icon.svg",
    apple: "/icons/icon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      className={interTight.variable}
      suppressHydrationWarning
    >
      <head>
        {/* Theme vor dem ersten Paint setzen (gespeicherte Wahl, sonst System, sonst Dark) – verhindert Flackern */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("myulo-theme");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";}document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="dark";}})();`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
