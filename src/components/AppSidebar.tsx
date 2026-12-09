"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BellIcon,
  groupedItemsFor,
  initialsOf,
  isActive,
  navIcons,
  type NavItem,
} from "@/components/AppNav";
import { demoMatches } from "@/lib/data";
import { LogoGlyphAnimated } from "@/components/LogoMark";
import ThemeToggle from "@/components/ThemeToggle";
import { LangToggle, useLang } from "@/components/Lang";

/**
 * Desktop-Sidebar — hochwertig und einklappbar:
 * - Oben: Schriftzug „Myulo" (nur Text, keine Glyphe), rechts Glocke + Avatar.
 * - Navigation mit Icons + Labels, aktiver Zustand als ruhige schwarze Pill.
 * - Einklappen auf eine Icon-Rail (76 px) mit ruhiger Breiten-Animation;
 *   der Zustand bleibt im Browser gespeichert.
 * - Trennung zur Fläche über den Panel-Ton + weichen Schatten, keine Linien.
 */
export default function AppSidebar({
  name,
  email,
  admin = false,
  role = "freelancer",
}: {
  name: string;
  email: string;
  admin?: boolean;
  role?: "freelancer" | "client";
}) {
  const pathname = usePathname();
  const { lang } = useLang();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem("myulo-sidebar") === "collapsed");
    } catch {
      // Standard: ausgeklappt.
    }
  }, []);

  function toggle() {
    setCollapsed((c) => {
      try {
        localStorage.setItem("myulo-sidebar", c ? "expanded" : "collapsed");
      } catch {
        // Speichern ist optional.
      }
      return !c;
    });
  }

  const newMatches = demoMatches.filter((m) => m.status === "New").length;

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col bg-panel px-4 py-6 shadow-[16px_0_40px_-32px_rgba(0,0,0,0.25)] transition-[width] duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] md:flex ${
        collapsed ? "w-[84px]" : "w-60"
      }`}
    >
      {/* Kopf: Schriftzug links, Glocke + Avatar rechts */}
      <div
        className={`flex items-center gap-1 px-2 ${collapsed ? "flex-col gap-3" : "justify-between"}`}
      >
        <Link
          href="/app"
          aria-label="Myulo – to the chat"
          className="flex items-center gap-2 font-display text-[19px] font-semibold tracking-[-0.01em] text-ink"
        >
          <LogoGlyphAnimated className="h-[18px] w-auto shrink-0" />
          {!collapsed && "Myulo"}
        </Link>
        <div className={`flex items-center gap-1 ${collapsed ? "flex-col" : ""}`}>
          {role === "freelancer" && (
            <Link
              href="/app/alerts"
              aria-label={newMatches > 0 ? `Alerts — ${newMatches} new matches` : "Alerts"}
              className="press relative flex h-9 w-9 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink"
            >
              <BellIcon className="h-[19px] w-[19px]" />
              {newMatches > 0 && (
                <span className="absolute top-0.5 right-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-petrol px-0.5 text-[9.5px] font-semibold text-white">
                  {newMatches}
                </span>
              )}
            </Link>
          )}
          <Link
            href="/app/profil"
            aria-label="Your profile"
            title={name}
            className="press flex h-9 w-9 items-center justify-center rounded-full bg-petrol text-[12.5px] font-semibold text-white"
          >
            {initialsOf(name)}
          </Link>
        </div>
      </div>

      {/* Navigation: Kern (Chat, Plattformen, Einstellungen) groß,
          der Rest ruhiger unter „Mehr" — Routen bleiben alle gleich. */}
      <nav className="mt-10 flex flex-col gap-1" aria-label="App navigation">
        {(() => {
          const { primary, secondary } = groupedItemsFor(admin, role);
          const renderItem = (item: NavItem) => {
            const active = isActive(pathname, item.href);
            const Icon = navIcons[item.href];
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                title={collapsed ? item.label[lang] : undefined}
                className={`press flex items-center rounded-full py-2.5 text-[15px] font-medium transition ${
                  collapsed ? "justify-center px-0" : "justify-between px-3.5"
                } ${
                  active
                    ? "bg-ink text-night"
                    : "text-mist hover:bg-ink/5 hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-3">
                  {Icon && (
                    <Icon
                      filled={active}
                      className="h-[20px] w-[20px] shrink-0"
                    />
                  )}
                  {!collapsed && <span className="whitespace-nowrap">{item.label[lang]}</span>}
                </span>
                {!collapsed && item.badge && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      active ? "bg-night/15 text-night" : "bg-ink text-night"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          };
          return (
            <>
              {primary.map(renderItem)}
              {secondary.length > 0 && (
                <>
                  {collapsed ? (
                    <div className="mx-auto my-2 h-px w-8 bg-ink/10" aria-hidden="true" />
                  ) : (
                    <p className="px-3.5 pt-5 pb-1 text-[11px] font-semibold tracking-[0.08em] text-fog uppercase">
                      {lang === "de" ? "Mehr" : "More"}
                    </p>
                  )}
                  {secondary.map(renderItem)}
                </>
              )}
            </>
          );
        })()}
      </nav>

      {/* Fuß: Nutzer, Theme, Sign-out, Einklappen */}
      <div className="mt-auto flex flex-col gap-1 pt-4">
        {!collapsed && (
          <div className="px-2 pb-2">
            <p className="truncate text-sm font-medium text-ink">{name}</p>
            <p className="truncate text-xs text-fog">{email}</p>
          </div>
        )}
        <div className={`flex items-center gap-1 ${collapsed ? "flex-col" : ""}`}>
          <ThemeToggle />
          {!collapsed && <LangToggle />}
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-expanded={!collapsed}
            className="press flex h-9 w-9 items-center justify-center rounded-full text-mist transition hover:bg-ink/5 hover:text-ink"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.7}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-[18px] w-[18px] transition-transform duration-300 ${collapsed ? "rotate-180" : ""}`}
              aria-hidden="true"
            >
              <path d="m13.5 6-6 6 6 6" />
            </svg>
          </button>
        </div>
        <form action="/api/auth/logout" method="post">
          <button
            type="submit"
            title={collapsed ? (lang === "de" ? "Abmelden" : "Sign out") : undefined}
            className={`press flex w-full items-center rounded-full py-2 text-sm font-medium text-mist transition hover:bg-ink/5 hover:text-ink ${
              collapsed ? "justify-center px-0" : "px-3"
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
              <path d="M9 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3H9" />
              <path d="M16 16.5 20.5 12 16 7.5" />
              <path d="M20.5 12H9.5" />
            </svg>
            {!collapsed && <span className="ml-2.5">{lang === "de" ? "Abmelden" : "Sign out"}</span>}
          </button>
        </form>
      </div>
    </aside>
  );
}
