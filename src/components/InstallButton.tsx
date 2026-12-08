"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/* The browser's install event (Chrome/Edge/Android). */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

/** The Apple logo as a clean vector glyph (same path as the App Store button). */
export function AppleGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.39 2.1 2.94 3.6 2.88 1.45-.06 2-.93 3.74-.93s2.24.93 3.77.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.61 1.56-3.17 1.58-3.25-.03-.02-3.04-1.17-3.07-4.6ZM14.17 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.73-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.63Z" />
    </svg>
  );
}

/**
 * “Install web app” button (in the hero button row, same compact height as
 * every other button): triggers the browser's PWA install when offered.
 * Otherwise it quietly leads into the web app (demo) — e.g. on iOS, where
 * there is no install prompt. Quiet treatment: light tint, no border,
 * the Apple glyph on the right of the label, optically centred with the text.
 */
export default function InstallButton({ className = "" }: { className?: string }) {
  const promptRef = useRef<InstallPromptEvent | null>(null);
  const router = useRouter();

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      promptRef.current = e as InstallPromptEvent;
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  async function onClick() {
    const deferred = promptRef.current;
    if (deferred) {
      promptRef.current = null;
      await deferred.prompt();
      return;
    }
    router.push("/login");
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-9 items-center gap-2 rounded-full bg-ink/5 px-4 py-2 text-sm font-medium text-ink/65 transition hover:bg-ink/10 hover:text-ink ${className}`}
    >
      Install web app
      <AppleGlyph className="h-[17px] w-[17px] shrink-0 -translate-y-px" />
    </button>
  );
}
