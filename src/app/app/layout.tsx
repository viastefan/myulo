import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken, isAdminEmail } from "@/lib/auth";

/** Der eingeloggte Bereich gehört nicht in den Index. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};
import { AppMobileNav, AppSidebarNav } from "@/components/AppNav";
import { LogoLockup } from "@/components/LogoMark";
import ThemeToggle from "@/components/ThemeToggle";

export default async function AppLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    redirect("/login");
  }
  const admin = isAdminEmail(user.email);

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/8 bg-panel px-4 py-6 md:flex">
        <div className="flex items-center justify-between px-2">
          <Link href="/app" className="flex items-center" aria-label="Myulo – to the overview">
            <LogoLockup />
          </Link>
          <ThemeToggle />
        </div>
        <AppSidebarNav admin={admin} />
        <div className="mt-auto border-t border-ink/8 pt-4">
          <p className="truncate px-2 text-sm font-medium text-ink">{user.name}</p>
          <p className="truncate px-2 text-xs text-fog">{user.email}</p>
          <form action="/api/auth/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="w-full rounded-full px-3 py-2 text-left text-sm font-medium text-mist transition hover:bg-ink/5 hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main area */}
      <div className="min-w-0 flex-1">
        {/* Mobile header: logo + theme as a glass bar, below it the nav as quiet, scrollable glass pills */}
        <header className="bg-panel/70 backdrop-blur-xl md:hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-2.5">
            <Link href="/app" className="flex shrink-0 items-center" aria-label="Myulo – to the overview">
              <LogoLockup />
            </Link>
            <ThemeToggle />
          </div>
          <AppMobileNav admin={admin} />
        </header>
        <main className="mx-auto w-full max-w-[60rem] px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
