import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { AppMobileNav, AppSidebarNav } from "@/components/AppNav";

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
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/8 bg-panel px-4 py-6 md:flex">
        <Link href="/app" className="font-display px-2 text-xl font-black tracking-tight text-white">
          Myulo
        </Link>
        <AppSidebarNav />
        <div className="mt-auto border-t border-white/8 pt-4">
          <p className="truncate px-2 text-sm font-medium text-white">{user.name}</p>
          <p className="truncate px-2 text-xs text-fog">{user.email}</p>
          <form action="/api/auth/logout" method="post" className="mt-3">
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-mist transition hover:bg-white/5 hover:text-white"
            >
              Ausloggen
            </button>
          </form>
        </div>
      </aside>

      {/* Hauptbereich */}
      <div className="min-w-0 flex-1">
        {/* Mobile Kopfzeile */}
        <header className="flex items-center justify-between gap-3 border-b border-white/8 bg-panel px-5 py-4 md:hidden">
          <Link href="/app" className="font-display shrink-0 text-lg font-black tracking-tight text-white">
            Myulo
          </Link>
          <AppMobileNav />
        </header>
        <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}
