import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken, isAdminEmail } from "@/lib/auth";

/** Der eingeloggte Bereich gehört nicht in den Index. Die Canonical
 *  zeigt auf /app selbst statt auf die geerbte Startseite (SEO-Fix
 *  10. Dez. 2026). */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: { canonical: "/app" },
};
import { AppMobileTopBar } from "@/components/AppNav";
import AppSidebar from "@/components/AppSidebar";
import AppWelcome from "@/components/AppWelcome";
import AiCommandBar from "@/components/AiCommandBar";
import ChatProvider from "@/components/chat/ChatProvider";
import PageTransition from "@/components/PageTransition";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    redirect("/login");
  }
  const admin = isAdminEmail(user.email);
  const role = user.role === "client" ? "client" : "freelancer";

  return (
    <div className="app-scope flex min-h-screen">
      {/* Welcome Screen (Referenz-System): nur die Marke, zentriert,
          einmal pro Sitzung — blendet von selbst aus. */}
      <AppWelcome />
      <ChatProvider>
        {/* Sidebar (Desktop): einklappbar, Schriftzug + Glocke/Avatar oben */}
        <AppSidebar
          name={user.name}
          email={user.email}
          admin={admin}
          role={role}
        />

        {/* Main area */}
        <div className="min-w-0 flex-1">
          {/* Mobile Kopfzeile (iOS): Titel links, Glocke + Avatar + Menü
              rechts. Sticky mit Blur; die gesamte Navigation läuft über
              das Menü oben rechts — es gibt KEINE Bottom-Tab-Bar mehr.
              Das einzige feste Element unten ist die schlanke Chat-Eingabe. */}
          <header className="sticky top-0 z-40 bg-panel/80 backdrop-blur-xl md:hidden">
            <AppMobileTopBar name={user.name} role={role} admin={admin} />
          </header>
          <main id="main-content" className="app-main mx-auto w-full max-w-[60rem] px-5 pt-10 pb-32 sm:px-8 md:pt-14 md:pb-28">
            <PageTransition>{children}</PageTransition>
          </main>
          <AiCommandBar />
        </div>
      </ChatProvider>
    </div>
  );
}
