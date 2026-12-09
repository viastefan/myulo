"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoGlyph } from "@/components/LogoMark";

type State = "working" | "done" | "error";

/** Ruhiger Lade-Ring in der Akzentfarbe (CSS-Animation, kein Bild). */
function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="mt-6 block h-8 w-8 animate-spin rounded-full border-[3px] border-petrol/25 border-t-petrol"
    />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-night px-6">
      <div className="w-full max-w-[400px]">
        <p aria-hidden="true">
          <LogoGlyph tone="brand" className="h-[38px] w-auto" />
        </p>
        {children}
        <p className="mt-10 text-sm text-fog">
          <Link
            href="/"
            className="font-medium text-mist underline decoration-ink/25 underline-offset-4 transition hover:text-ink hover:decoration-ink"
          >
            Back to the homepage
          </Link>
        </p>
      </div>
    </main>
  );
}

/** Ziel des Bestätigungs-Links aus der Registrierungs-Mail. */
function VerifyInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>("working");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setState("error");
      setError("This confirmation link is incomplete.");
      return;
    }
    fetch("/api/auth/verify", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok) throw new Error(data.error || "That didn't work.");
        setState("done");
      })
      .catch((err) => {
        setState("error");
        setError(err instanceof Error ? err.message : "That didn't work.");
      });
  }, [token]);

  return (
    <Shell>
      {state === "working" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            Confirming your email …
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            One moment — we are finishing your account setup.
          </p>
          <Spinner />
        </>
      )}
      {state === "done" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            Email confirmed.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            Your account is fully set up. Welcome to Myulo.
          </p>
          <Link
            href="/app"
            className="btn btn-primary mt-7 inline-flex h-[46px] items-center px-5 text-[15px]"
          >
            Open the app
          </Link>
        </>
      )}
      {state === "error" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            This link no longer works.
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist" role="alert">
            {error}
          </p>
          <Link
            href="/app/profil"
            className="btn btn-primary mt-7 inline-flex h-[46px] items-center px-5 text-[15px]"
          >
            Request a new link in your profile
          </Link>
        </>
      )}
    </Shell>
  );
}

export default function VerifyPage() {
  return (
    <Suspense
      fallback={
        <Shell>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            Confirming your email …
          </h1>
          <Spinner />
        </Shell>
      }
    >
      <VerifyInner />
    </Suspense>
  );
}
