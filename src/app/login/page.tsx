"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import LazySupportChat from "@/components/LazySupportChat";
import AppWelcome from "@/components/AppWelcome";
import { LogoLockup, LogoGlyph } from "@/components/LogoMark";
import { LangToggle, useLang } from "@/components/Lang";

type Step = "email" | "code";
type Status = "idle" | "sending" | "error";

/**
 * Anmeldung ohne Passwort (9. Dez. 2026): E-Mail eingeben, 6-stelligen
 * Code aus der Mail eintippen, fertig — beim ersten Mal wird das Konto
 * dabei angelegt. Die Seite ist bewusst schlank: Logo, eine
 * Überschrift, ein Feld, ein Button. Der Demo-Zugang bleibt als
 * 1-Klick-Einstieg darunter (die Demo-Konten waren immer öffentlich).
 */
export default function LoginPage() {
  const router = useRouter();
  const { lang } = useLang();
  const de = lang === "de";
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [mailPending, setMailPending] = useState(false);
  const [resendIn, setResendIn] = useState(0);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const code = digits.join("");

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  async function requestCode(e?: React.FormEvent) {
    e?.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/code/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      setMailPending(data.mailStatus === "pending");
      setStep("code");
      setResendIn(60);
      setStatus("idle");
      setTimeout(() => inputRefs.current[0]?.focus(), 60);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "That didn't work.");
    }
  }

  async function verifyCode(e?: React.FormEvent) {
    e?.preventDefault();
    if (status === "sending" || code.length !== 6) return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/code/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      router.push("/app");
      router.refresh();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "That didn't work.");
    }
  }

  async function startDemo(account: "freelancer" | "client") {
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ account }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "That didn't work.");
      router.push("/app");
      router.refresh();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "That didn't work.");
    }
  }

  function setDigit(i: number, value: string) {
    const clean = value.replace(/\D/g, "");
    setDigits((prev) => {
      const next = [...prev];
      if (clean.length > 1) {
        // Einfügen eines ganzen Codes: Ziffern verteilen.
        clean
          .slice(0, 6)
          .split("")
          .forEach((d, j) => {
            if (i + j < 6) next[i + j] = d;
          });
        const target = Math.min(i + clean.length, 5);
        setTimeout(() => inputRefs.current[target]?.focus(), 0);
      } else {
        next[i] = clean;
        if (clean && i < 5) {
          setTimeout(() => inputRefs.current[i + 1]?.focus(), 0);
        }
      }
      return next;
    });
    setError("");
    if (status === "error") setStatus("idle");
  }

  function onDigitKey(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputRefs.current[i - 1]?.focus();
    }
  }

  const inputClass = "field h-[46px] text-base";

  return (
    <main className="neutral-dark flex min-h-screen flex-col bg-night">
      {/* Welcome Screen vor dem Login (Referenz-Reihenfolge 02 → 03);
          dieselbe Sitzungs-Logik wie in der App — er erscheint nur
          beim ersten Kontaktpunkt der Sitzung. */}
      <AppWelcome />
      <header className="shell flex h-[52px] items-center justify-between">
        <Link href="/" className="flex items-center" aria-label="Myulo – back to the homepage">
          <LogoLockup />
        </Link>
        <span className="flex items-center gap-2">
          <LangToggle />
          <Link href="/" className="px-2 text-sm text-mist transition hover:text-ink">
            {de ? "Zur Startseite" : "Back to the homepage"}
          </Link>
        </span>
      </header>

      <section className="flex flex-1 items-center justify-center px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="w-full max-w-[400px]">
          <p className="flex items-center" aria-hidden="true">
            <LogoGlyph tone="brand" className="h-[38px] w-auto" />
          </p>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium tracking-[-0.01em] text-ink">
            {de ? "Willkommen bei Myulo." : "Welcome to Myulo."}
          </h1>

          {step === "email" && (
            <form onSubmit={requestCode} className="mt-7 flex flex-col gap-2.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={de ? "E-Mail-Adresse" : "Email address"}
                autoComplete="email"
                autoFocus
                className={inputClass}
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="btn btn-primary mt-1.5 h-[46px] w-full px-5 text-[15px]"
              >
                {status === "sending"
                  ? de
                    ? "Einen Moment …"
                    : "One moment …"
                  : de
                    ? "Code senden"
                    : "Send code"}
              </button>
              {status === "error" && (
                <p className="pt-1 text-sm text-error" role="alert">
                  {error}
                </p>
              )}
            </form>
          )}

          {step === "code" && (
            <>
              <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
                {de
                  ? `Code an ${email} gesendet.`
                  : `Code sent to ${email}.`}
              </p>
              <form onSubmit={verifyCode} className="mt-6 flex flex-col gap-2.5">
                <div className="flex gap-2" role="group" aria-label={de ? "6-stelliger Code" : "6-digit code"}>
                  {digits.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => {
                        inputRefs.current[i] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      autoComplete={i === 0 ? "one-time-code" : "off"}
                      maxLength={i === 0 ? 6 : 1}
                      value={d}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => onDigitKey(i, e)}
                      onPaste={(e) => {
                        e.preventDefault();
                        setDigit(i, e.clipboardData.getData("text"));
                      }}
                      aria-label={`${de ? "Ziffer" : "Digit"} ${i + 1}`}
                      className="field h-[52px] w-full min-w-0 flex-1 text-center text-xl font-semibold"
                    />
                  ))}
                </div>
                <button
                  type="submit"
                  disabled={status === "sending" || code.length !== 6}
                  className="btn btn-primary mt-1.5 h-[46px] w-full px-5 text-[15px]"
                >
                  {status === "sending"
                    ? de
                      ? "Einen Moment …"
                      : "One moment …"
                    : de
                      ? "Anmelden"
                      : "Sign in"}
                </button>
                {status === "error" && (
                  <p className="pt-1 text-sm text-error" role="alert">
                    {error}
                  </p>
                )}
                {mailPending && (
                  <p className="pt-1 text-sm text-mist">
                    {de
                      ? "Hinweis: Der E-Mail-Versand ist auf dem Server noch nicht aktiv — der Code kann noch nicht ankommen."
                      : "Note: email delivery is not active on the server yet — the code can't arrive until it is set up."}
                  </p>
                )}
              </form>
              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-mist">
                <button
                  type="button"
                  onClick={() => requestCode()}
                  disabled={resendIn > 0 || status === "sending"}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink disabled:font-normal disabled:text-mist disabled:no-underline"
                >
                  {resendIn > 0
                    ? de
                      ? `Code erneut senden (${resendIn})`
                      : `Resend code (${resendIn})`
                    : de
                      ? "Code erneut senden"
                      : "Resend code"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setDigits(["", "", "", "", "", ""]);
                    setStatus("idle");
                    setError("");
                  }}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                >
                  {de ? "E-Mail korrigieren" : "Use a different email"}
                </button>
              </p>
            </>
          )}

          <div className="mt-12">
            <p className="text-xs font-medium tracking-wider text-fog uppercase">
              {de ? "Demo-Zugang" : "Demo access"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => startDemo("freelancer")}
                disabled={status === "sending"}
                className="inline-flex min-h-[44px] items-center rounded-full bg-ink/6 px-4 text-sm font-medium text-ink transition hover:bg-ink/10"
              >
                {de ? "Freelancer-Demo öffnen" : "Open the freelancer demo"}
              </button>
              <button
                type="button"
                onClick={() => startDemo("client")}
                disabled={status === "sending"}
                className="inline-flex min-h-[44px] items-center rounded-full bg-ink/6 px-4 text-sm font-medium text-ink transition hover:bg-ink/10"
              >
                {de ? "Client-Demo öffnen" : "Open the client demo"}
              </button>
            </div>
          </div>
        </div>
      </section>
      <LazySupportChat />
    </main>
  );
}
