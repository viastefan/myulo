import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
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

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-ink/8 bg-panel px-4 py-6 md:flex">
        <div className="flex items-center justify-between px-2">
          <Link href="/app" className="flex items-center" aria-label="Myulo – zur Übersicht">
            <LogoLockup />
          </Link>
          <ThemeToggle />
        </div>
        <AppSidebarNav />
        <div className="mt-auto border-t border-ink/8 pt-4">
          <p className="truncate px-2 text-sm font-medium text-ink">{user.name}</p>
          <p className="truncate px-2 text-xs text-fog">{user.email}</p>
          <form action="/api/auth/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-mist transition hover:bg-ink/5 hover:text-ink"
            >
              Ausloggen
            </button>
          </form>
        </div>
      </aside>

      {/* Hauptbereich */}
      <div className="min-w-0 flex-1">
        {/* Mobile Kopfzeile: Logo + Theme, darunter die Nav als ruhige, scrollbare Leiste */}
        <header className="border-b border-ink/8 bg-panel md:hidden">
          <div className="flex items-center justify-between gap-3 px-5 py-3">
            <Link href="/app" className="flex shrink-0 items-center" aria-label="Myulo – zur Übersicht">
              <LogoLockup />
            </Link>
            <ThemeToggle />
          </div>
          <AppMobileNav />
        </header>
        <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
