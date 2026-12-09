import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken, isAdminEmail } from "@/lib/auth";

/** Der eingeloggte Bereich gehört nicht in den Index. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import { AppMobileTopBar, AppTabBar } from "@/components/AppNav";
import AppSidebar from "@/components/AppSidebar";
import AiCommandBar from "@/components/AiCommandBar";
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
    <div className="flex min-h-screen">
      {/* Sidebar (Desktop): einklappbar, Schriftzug + Glocke/Avatar oben */}
      <AppSidebar
        name={user.name}
        email={user.email}
        admin={admin}
        role={role}
      />

      {/* Main area */}
      <div className="min-w-0 flex-1">
        {/* Mobile Kopfzeile (iOS): Titel links, Glocke + Avatar rechts —
            keine Wortmarke, kein Menü, kein Theme-Schalter. Sticky mit
            Blur + Haarlinie; die Navigation sitzt unten (Tab-Bar). */}
        <header className="sticky top-0 z-40 bg-panel/80 backdrop-blur-xl md:hidden">
          <AppMobileTopBar name={user.name} role={role} />
        </header>
        <main className="mx-auto w-full max-w-[60rem] px-5 pt-6 pb-48 sm:px-8 md:pt-10 md:pb-32">
          <PageTransition>{children}</PageTransition>
        </main>
        <AiCommandBar />
        <AppTabBar role={role} />
      </div>
    </div>
  );
}
