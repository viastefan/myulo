"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SupportChat from "@/components/SupportChat";
import { LogoLockup, LogoGlyph } from "@/components/LogoMark";
import { LangToggle, useLang } from "@/components/Lang";

type Mode = "login" | "register";
type Role = "freelancer" | "client";
type Status = "idle" | "sending" | "error";

/**
 * Login/Register in der ruhigen Festag-Komposition, auf das Myulo-System
 * übertragen: eine schmale, optisch zentrierte Spalte (400 px), Wortmarke
 * über einer ruhigen H1 (29 px), alle Controls in einer Höhe (46 px) und
 * einer Breite, Moduswechsel als ruhige Textzeile unter dem Formular.
 */
export default function LoginPage() {
  const router = useRouter();
  const { lang } = useLang();
  const de = lang === "de";
  const [mode, setMode] = useState<Mode>("login");
  const [role, setRole] = useState<Role>("freelancer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [forgotNote, setForgotNote] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch(
        mode === "login" ? "/api/auth/login" : "/api/auth/register",
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name, email, password, role }),
        },
      );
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

  function fillDemo() {
    setMode("login");
    setEmail("demo@myulo.de");
    setPassword("myulo-demo");
    setStatus("idle");
    setError("");
  }

  function fillClientDemo() {
    setMode("login");
    setEmail("client@myulo.de");
    setPassword("myulo-client");
    setStatus("idle");
    setError("");
  }

  function switchMode(m: Mode) {
    setMode(m);
    setStatus("idle");
    setError("");
    setForgotNote("");
  }

  async function forgotPassword() {
    if (!email.trim()) {
      setForgotNote(
        de
          ? "Bitte zuerst deine E-Mail-Adresse eintragen."
          : "Please enter your email address first.",
      );
      return;
    }
    setForgotNote(de ? "Einen Moment …" : "One moment …");
    try {
      await fetch("/api/auth/forgot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
    } catch {
      // Die Antwort ist bewusst immer gleich — auch hier nichts verraten.
    }
    setForgotNote(
      de
        ? "Falls ein Konto mit dieser Adresse existiert, ist ein Link zum Zurücksetzen unterwegs."
        : "If an account exists for this address, a reset link is on its way.",
    );
  }

  const inputClass =
    "h-[46px] w-full rounded-xl bg-ink/[0.04] px-4 text-base text-ink ring-1 ring-ink/10 transition placeholder:text-fog hover:ring-ink/20 focus:bg-transparent focus:ring-ink/40 focus:outline-none";

  return (
    <main className="flex min-h-screen flex-col bg-night">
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
            <LogoGlyph tone="petrol" className="h-[38px] w-auto" />
          </p>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium tracking-[-0.01em] text-ink">
            {mode === "login"
              ? de
                ? "Willkommen zurück."
                : "Welcome back."
              : de
                ? "Erstelle dein Konto."
                : "Create your account."}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            {mode === "login"
              ? de
                ? "Melde dich in der Web-App an. Sie zeigt den aktuellen Stand von Myulo, mit Demo-Daten."
                : "Sign in to the web app. It shows the current state of Myulo, with demo data."
              : de
                ? "Erstelle ein Konto, um den aktuellen Stand der Web-App zu sehen, mit Demo-Daten."
                : "Create an account to see the current state of the web app, with demo data."}
          </p>

          <form onSubmit={submit} className="mt-7 flex flex-col gap-2.5">
            {mode === "register" && (
              <>
                <div
                  className="grid grid-cols-2 gap-1 rounded-full bg-ink/[0.04] p-1 ring-1 ring-ink/10"
                  role="group"
                  aria-label="I am joining as"
                >
                  {(
                    [
                      { value: "freelancer", label: "Freelancer" },
                      { value: "client", label: de ? "Auftraggeber" : "Client" },
                    ] as { value: Role; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setRole(opt.value)}
                      aria-pressed={role === opt.value}
                      className={`inline-flex h-[38px] items-center justify-center rounded-full text-sm font-medium transition ${
                        role === opt.value
                          ? "bg-ink text-night"
                          : "text-mist hover:text-ink"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={de ? "Dein Name" : "Your name"}
                  autoComplete="name"
                  className={inputClass}
                />
              </>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={de ? "E-Mail-Adresse" : "Email address"}
              autoComplete="email"
              className={inputClass}
            />
            <input
              type="password"
              required
              minLength={mode === "register" ? 8 : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={de ? "Passwort" : "Password"}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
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
                : mode === "login"
                  ? de
                    ? "Anmelden"
                    : "Sign in"
                  : de
                    ? "Konto erstellen"
                    : "Create account"}
            </button>
            {status === "error" && (
              <p className="pt-1 text-sm text-error" role="alert">
                {error}
              </p>
            )}
            {mode === "login" && (
              <p className="pt-1 text-sm text-mist">
                <button
                  type="button"
                  onClick={forgotPassword}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                >
                  {de ? "Passwort vergessen?" : "Forgot your password?"}
                </button>
                {forgotNote && (
                  <span className="block pt-1.5 text-mist">{forgotNote}</span>
                )}
              </p>
            )}
          </form>

          <p className="mt-6 text-sm text-mist">
            {mode === "login" ? (
              <>
                {de ? "Neu bei Myulo?" : "New to Myulo?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("register")}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                >
                  {de ? "Konto erstellen" : "Create an account"}
                </button>
              </>
            ) : (
              <>
                {de ? "Hast du schon ein Konto?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                >
                  {de ? "Anmelden" : "Sign in"}
                </button>
              </>
            )}
          </p>

          {mode === "register" && (
            <p className="mt-5 rounded-2xl bg-ink/[0.04] px-4 py-3 text-sm leading-relaxed text-mist">
              {de
                ? "Danach baust du dein Profil in einem 60-Sekunden-Chat — keine Formular-Batterie, einfach antworten wie in einer Nachricht."
                : "Afterwards you build your profile in a 60-second chat — no form battery, just answer like in a message."}
            </p>
          )}

          <div className="mt-10 pt-2">
            <p className="text-xs font-medium tracking-wider text-fog uppercase">
              {de ? "Demo-Zugang" : "Demo access"}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-mist">
              {de ? "Freelancer-Demo" : "Freelancer demo"} — <span className="font-medium text-ink">demo@myulo.de</span>{" "}
              / <span className="font-medium text-ink">myulo-demo</span>.
              {de ? " Client-Demo" : " Client demo"} — <span className="font-medium text-ink">client@myulo.de</span>{" "}
              / <span className="font-medium text-ink">myulo-client</span>.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={fillDemo}
                className="inline-flex h-[38px] items-center rounded-full bg-ink/6 px-4 text-sm font-medium text-ink transition hover:bg-ink/10"
              >
                {de ? "Freelancer-Demo nutzen" : "Use the freelancer demo"}
              </button>
              <button
                type="button"
                onClick={fillClientDemo}
                className="inline-flex h-[38px] items-center rounded-full bg-ink/6 px-4 text-sm font-medium text-ink transition hover:bg-ink/10"
              >
                {de ? "Client-Demo nutzen" : "Use the client demo"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Breites Stimmungs-Band als gestaltete Fläche im Fluss der Seite:
          glückliche Kunden unter einem gelb-blauen Himmel (generiertes
          Foto, Route /login-hero) — mit Ring und weichem Schatten wie die
          übrigen Flächen, Ausschnitt leicht nach oben gewichtet. */}
      <section className="px-3 pb-16 sm:px-5 sm:pb-24">
        <div className="card-shadow mx-auto w-full max-w-[1240px] overflow-hidden rounded-[20px] ring-1 ring-ink/10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/login-hero"
            alt="Happy freelancers and clients under a yellow-and-blue sky"
            loading="lazy"
            className="h-56 w-full object-cover object-[center_30%] sm:h-[340px]"
          />
        </div>
      </section>
      <SupportChat />
    </main>
  );
}
