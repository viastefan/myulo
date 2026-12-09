"use client";

import { usePathname } from "next/navigation";

/** Ruhiger iOS-artiger Seitenwechsel: Inhalt blendet bei jedem
 *  Routenwechsel kurz ein (Fade + 6 px von unten), sonst nichts. */
export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-page-in">
      {children}
    </div>
  );
}
