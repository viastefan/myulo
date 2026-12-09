"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoGlyph } from "@/components/LogoMark";

type State = "working" | "done" | "error";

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
    <main className="flex min-h-screen items-center justify-center bg-night px-6">
      <div className="w-full max-w-[400px]">
        <p aria-hidden="true">
          <LogoGlyph tone="petrol" className="h-[38px] w-auto" />
        </p>
        {state === "working" && (
          <>
            <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
              Confirming your email …
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
              One moment — we are finishing your account setup.
            </p>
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
      </div>
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={null}>
      <VerifyInner />
    </Suspense>
  );
}
