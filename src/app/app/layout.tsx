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
import AiCommandBar from "@/components/AiCommandBar";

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
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/8 bg-panel px-4 py-6 md:flex">
        <div className="flex items-center justify-between px-2">
          <Link href="/app" className="flex items-center" aria-label="Myulo – to the overview">
            <LogoLockup />
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/app/profil"
              aria-label="Settings and account"
              className="flex h-9 w-9 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
                <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </Link>
            <ThemeToggle />
          </div>
        </div>
        <AppSidebarNav admin={admin} role={role} />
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
          <AppMobileNav admin={admin} role={role} />
        </header>
        <main className="mx-auto w-full max-w-[60rem] px-5 pt-8 pb-32 sm:px-8 sm:pt-10">
          {children}
        </main>
        <AiCommandBar />
      </div>
    </div>
  );
}
