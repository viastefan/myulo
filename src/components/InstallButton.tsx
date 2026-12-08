"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/* Das vom Browser angebotene Install-Ereignis (Chrome/Edge/Android). */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

/**
 * Kompakter Button „Web App installieren": Löst den PWA-Install des
 * Browsers aus, wenn er angeboten wird. Sonst führt er dezent in die
 * Web-App (Demo) – z. B. auf iOS, wo es keinen Install-Prompt gibt.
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
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium text-ink ring-1 ring-ink/25 transition hover:bg-ink/5 hover:ring-ink/40 ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-3.5 w-3.5"
      >
        <path d="M12 4v11m0 0l-4-4m4 4l4-4" />
        <path d="M4 19h16" />
      </svg>
      Web App installieren
    </button>
  );
}
