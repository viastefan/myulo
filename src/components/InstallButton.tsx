"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

/* Das vom Browser angebotene Install-Ereignis (Chrome/Edge/Android). */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};

/**
 * Button „Web App installieren" (in der Hero-Button-Reihe, gleiche Höhe
 * wie der Haupt-CTA): Löst den PWA-Install des Browsers aus, wenn er
 * angeboten wird. Sonst führt er dezent in die Web-App (Demo) – z. B.
 * auf iOS, wo es keinen Install-Prompt gibt. Ruhige Behandlung: Text
 * hellgrau, nur ein Hauch Hintergrund, kein Rahmen, Icon rechts.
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
      className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-ink/5 px-4 py-2.5 text-sm font-medium text-ink/65 transition hover:bg-ink/10 hover:text-ink ${className}`}
    >
      Web App installieren
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-4 w-4"
      >
        <path d="M12 4v11m0 0l-4-4m4 4l4-4" />
        <path d="M4 19h16" />
      </svg>
    </button>
  );
}
