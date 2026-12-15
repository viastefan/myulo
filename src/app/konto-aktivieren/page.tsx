"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogoLockup, LogoGlyph } from "@/components/LogoMark";
import { LangToggle, useLang } from "@/components/Lang";

type Status = "idle" | "sending" | "error";

/**
 * Inhaber-Aktivierung: einmalige Seite für Stefan. Er setzt in
 * Vercel die Env-Var OWNER_SETUP_KEY (Wert kennt nur er), gibt sie
 * hier ein und wählt sein Passwort — danach meldet er sich auf der
 * Login-Seite mit E-Mail + Passwort an. Sobald ein Passwort gesetzt
 * ist, ist diese Seite wirkungslos (Server lehnt ab).
 */
export default function ActivatePage() {
  const router = useRouter();
  const { lang } = useLang();
  const de = lang === "de";
  const [email, setEmail] = useState("stefandirnberger@viawen.com");
  const [setupKey, setSetupKey] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function activate(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    if (password !== password2) {
      setStatus("error");
      setError(
        de
          ? "Die Passwörter stimmen nicht überein."
          : "The passwords don't match.",
      );
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, setupKey, password }),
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

  const inputClass = "field h-[46px] text-base";
  const labelClass = "mb-1.5 block text-[13px] font-medium text-mist";

  return (
    <main id="main-content" className="neutral-dark flex min-h-screen flex-col bg-night">
      <header className="shell flex h-[52px] items-center justify-between">
        <Link href="/" className="flex items-center" aria-label="Myulo – back to the homepage">
          <LogoLockup />
        </Link>
        <span className="flex items-center gap-2">
          <LangToggle />
          <Link href="/login" className="px-2 text-sm text-mist transition hover:text-ink">
            {de ? "Anmelden" : "Sign in"}
          </Link>
        </span>
      </header>

      <section className="flex flex-1 justify-center px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div className="w-full max-w-[440px]">
          <p className="flex items-center" aria-hidden="true">
            <LogoGlyph tone="brand" className="h-[38px] w-auto" />
          </p>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium tracking-[-0.01em] text-ink">
            {de ? "Inhaber-Zugang aktivieren." : "Activate owner access."}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            {de
              ? "Einmalig: Aktivierungs-Schlüssel eingeben (die Env-Var OWNER_SETUP_KEY, die du in Vercel gesetzt hast) und ein Passwort wählen. Danach meldest du dich mit E-Mail und Passwort an — dein Profil und deine Jobs warten schon."
              : "One time only: enter your activation key (the OWNER_SETUP_KEY env var you set in Vercel) and choose a password. After that you sign in with email and password — your profile and jobs are already waiting."}
          </p>

          <form onSubmit={activate} className="mt-8 flex flex-col gap-5">
            <div>
              <label className={labelClass} htmlFor="act-email">
                {de ? "E-Mail-Adresse" : "Email address"}
              </label>
              <input
                id="act-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="act-key">
                {de ? "Aktivierungs-Schlüssel" : "Activation key"}
              </label>
              <input
                id="act-key"
                type="password"
                required
                value={setupKey}
                onChange={(e) => setSetupKey(e.target.value)}
                autoComplete="off"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="act-pw">
                {de ? "Passwort wählen (mind. 12 Zeichen)" : "Choose a password (min. 12 characters)"}
              </label>
              <input
                id="act-pw"
                type="password"
                required
                minLength={12}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass} htmlFor="act-pw2">
                {de ? "Passwort wiederholen" : "Repeat password"}
              </label>
              <input
                id="act-pw2"
                type="password"
                required
                minLength={12}
                value={password2}
                onChange={(e) => setPassword2(e.target.value)}
                autoComplete="new-password"
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={status === "sending"}
              className="btn btn-primary mt-2 h-[46px] w-full px-5 text-[15px]"
            >
              {status === "sending"
                ? de
                  ? "Einen Moment …"
                  : "One moment …"
                : de
                  ? "Aktivieren und einloggen"
                  : "Activate and sign in"}
            </button>
            {status === "error" && (
              <p className="text-sm text-error" role="alert">
                {error}
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
