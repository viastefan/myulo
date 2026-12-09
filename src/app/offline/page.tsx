import type { Metadata } from "next";
import { LogoLockup } from "@/components/LogoMark";

export const metadata: Metadata = {
  title: "Offline",
  robots: { index: false, follow: false },
};

/** Offline-Shell der PWA: ruhig, ein Satz, ein Weg zurück. */
export default function OfflinePage() {
  return (
    <main className="flex min-h-screen flex-col bg-night">
      <header className="shell flex h-[52px] items-center">
        <LogoLockup />
      </header>
      <section className="flex flex-1 items-center justify-center px-6 pb-20">
        <div className="w-full max-w-[400px] text-center">
          <h1 className="font-display text-[29px] leading-[36px] font-medium tracking-[-0.01em] text-ink">
            You&apos;re offline.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            Myulo needs a connection for fresh projects. Your app is
            installed and ready — as soon as you&apos;re back online,
            everything continues where you left off.
          </p>
          <a
            href="/app"
            className="mt-7 inline-flex h-[46px] items-center justify-center rounded-full bg-ink px-6 text-[15px] font-medium text-night transition hover:bg-ink/85"
          >
            Try again
          </a>
        </div>
      </section>
    </main>
  );
}
