"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoGlyph } from "@/components/LogoMark";

type State = "idle" | "sending" | "done" | "error";

const inputClass =
  "h-[46px] w-full rounded-xl bg-ink/[0.04] px-4 text-base text-ink ring-1 ring-ink/10 transition placeholder:text-fog hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none";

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
            href="/login"
            className="font-medium text-mist underline decoration-ink/25 underline-offset-4 transition hover:text-ink hover:decoration-ink"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

/** Ziel des Reset-Links aus der Passwort-Mail (60 Min., einmalig). */
function ResetInner() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  const mismatch = confirm.length > 0 && confirm !== password;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    if (password !== confirm) {
      setState("error");
      setError("The two passwords do not match.");
      return;
    }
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
    <Shell>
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
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="New password"
                autoComplete="new-password"
                className={`${inputClass} pr-16`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-pressed={show}
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full px-2 py-1 text-[13px] font-medium text-mist transition hover:text-ink"
              >
                {show ? "Hide" : "Show"}
              </button>
            </div>
            <input
              type={show ? "text" : "password"}
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Repeat the new password"
              autoComplete="new-password"
              aria-invalid={mismatch}
              className={inputClass}
            />
            {mismatch && (
              <p className="text-sm text-error" role="alert">
                The two passwords do not match.
              </p>
            )}
            <button
              type="submit"
              disabled={state === "sending" || !token || mismatch}
              className="btn btn-primary mt-1.5 h-[46px] w-full px-5 text-[15px]"
            >
              {state === "sending" ? "One moment …" : "Save new password"}
            </button>
            {!token && (
              <p className="pt-1 text-sm text-error" role="alert">
                This reset link is incomplete — please use the link from your email.
              </p>
            )}
            {state === "error" && error && (
              <p className="pt-1 text-sm text-error" role="alert">
                {error}
              </p>
            )}
          </form>
        </>
      )}
    </Shell>
  );
}

export default function ResetPage() {
  return (
    <Suspense
      fallback={
        <Shell>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            Set a new password.
          </h1>
          <span
            aria-hidden="true"
            className="mt-6 block h-8 w-8 animate-spin rounded-full border-[3px] border-petrol/25 border-t-petrol"
          />
        </Shell>
      }
    >
      <ResetInner />
    </Suspense>
  );
}
