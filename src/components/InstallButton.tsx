"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/Lang";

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
 * the Apple glyph small on the left of the label, in the text's own colour.
 */
export default function InstallButton({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const de = lang === "de";
  const promptRef = useRef<InstallPromptEvent | null>(null);
  const [showHelp, setShowHelp] = useState(false);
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
    // Bereits installiert (Standalone): direkt in die App.
    if (window.matchMedia("(display-mode: standalone)").matches) {
      router.push("/app");
      return;
    }
    // iOS kennt keinen Install-Prompt — dort die echte Anleitung zeigen.
    const isIos =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIos) {
      setShowHelp((v) => !v);
      return;
    }
    router.push("/login");
  }

  return (
    <span className="relative inline-flex">
      <button
        type="button"
        onClick={onClick}
        aria-expanded={showHelp}
        className={`inline-flex min-h-9 items-center gap-2 rounded-full bg-ink/5 px-4 py-2 text-sm font-medium text-ink/65 transition hover:bg-ink/10 hover:text-ink ${className}`}
      >
        <AppleGlyph className="h-[14px] w-[14px] shrink-0" />
        {de ? "Web-App installieren" : "Install web app"}
      </button>
      {showHelp && (
        <span className="absolute top-full left-0 z-30 mt-2 block w-72 rounded-2xl bg-panel p-4 text-left shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)] ring-1 ring-ink/10">
          <span className="block text-sm leading-relaxed text-mist">
            {de ? (
              <>
                Tippe auf dem iPhone in Safari auf{" "}
                <span className="font-medium text-ink">Teilen</span>, dann auf{" "}
                <span className="font-medium text-ink">
                  „Zum Home-Bildschirm“
                </span>{" "}
                — Myulo liegt dann auf deinem Home-Bildschirm und öffnet sich
                wie eine App.
              </>
            ) : (
              <>
                On iPhone, tap{" "}
                <span className="font-medium text-ink">Share</span> in Safari,
                then{" "}
                <span className="font-medium text-ink">
                  “Add to Home Screen”
                </span>{" "}
                — Myulo then sits on your home screen and opens like an app.
              </>
            )}
          </span>
        </span>
      )}
    </span>
  );
}
