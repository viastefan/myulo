"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoGlyph } from "@/components/LogoMark";

type State = "idle" | "sending" | "done" | "error";

/** Ziel des Reset-Links aus der Passwort-Mail (60 Min., einmalig). */
function ResetInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "That didn't work.");
      setState("done");
    } catch (err) {
      setState("error");
      setError(err instanceof Error ? err.message : "That didn't work.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-night px-6">
      <div className="w-full max-w-[400px]">
        <p aria-hidden="true">
          <LogoGlyph tone="petrol" className="h-[38px] w-auto" />
        </p>
        {state === "done" ? (
          <>
            <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
              Password updated.
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
              You can now sign in with your new password.
            </p>
            <Link
              href="/login"
              className="btn btn-primary mt-7 inline-flex h-[46px] items-center px-5 text-[15px]"
            >
              Sign in
            </Link>
          </>
        ) : (
          <>
            <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
              Set a new password.
            </h1>
            <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
              Choose a new password for your Myulo account — at least 8 characters.
            </p>
            <form onSubmit={submit} className="mt-7 flex flex-col gap-2.5">
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
                autoComplete="new-password"
                className="h-[46px] w-full rounded-xl bg-ink/[0.04] px-4 text-base text-ink ring-1 ring-ink/10 transition placeholder:text-fog hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none"
              />
              <button
                type="submit"
                disabled={state === "sending" || !token}
                className="btn btn-primary mt-1.5 h-[46px] w-full px-5 text-[15px]"
              >
                {state === "sending" ? "One moment …" : "Save new password"}
              </button>
              {!token && (
                <p className="pt-1 text-sm text-error" role="alert">
                  This reset link is incomplete — please use the link from your email.
                </p>
              )}
              {state === "error" && (
                <p className="pt-1 text-sm text-error" role="alert">
                  {error}
                </p>
              )}
            </form>
          </>
        )}
      </div>
    </main>
  );
}

export default function ResetPage() {
  return (
    <Suspense fallback={null}>
      <ResetInner />
    </Suspense>
  );
}
