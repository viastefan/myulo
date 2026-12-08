"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import SupportChat from "@/components/SupportChat";
import { LogoLockup } from "@/components/LogoMark";
import ThemeToggle from "@/components/ThemeToggle";

type Mode = "login" | "register";
type Status = "idle" | "sending" | "error";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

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
          body: JSON.stringify({ name, email, password }),
        },
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Das hat nicht geklappt.");
      }
      router.push("/app");
      router.refresh();
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Das hat nicht geklappt.");
    }
  }

  function fillDemo() {
    setMode("login");
    setEmail("demo@myulo.de");
    setPassword("myulo-demo");
  }

  const inputClass =
    "w-full rounded-xl border border-ink/12 bg-ink/5 px-4 py-3 text-base text-ink placeholder:text-ink/35 focus:border-ink/40 focus:outline-none";

  return (
    <main className="flex min-h-screen flex-col">
      <header className="shell flex h-[52px] items-center justify-between">
        <Link href="/" className="flex items-center" aria-label="Myulo – zur Startseite">
          <LogoLockup />
        </Link>
        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <Link href="/" className="px-2 text-sm text-mist transition hover:text-ink">
            Zur Startseite
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 pb-24">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">
          {mode === "login" ? "Willkommen zurück." : "Konto erstellen."}
        </h1>
        <p className="mt-3 leading-relaxed text-mist">
          {mode === "login"
            ? "Melde dich an. Die Web-App zeigt dir den aktuellen Stand von Myulo – mit Demo-Daten."
            : "Konto erstellen und den aktuellen Stand der Web-App ansehen – mit Demo-Daten."}
        </p>

        <div className="mt-8 grid grid-cols-2 rounded-xl bg-panel p-1 ring-1 ring-ink/8">
          {(["login", "register"] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                mode === m ? "bg-ink text-night" : "text-mist hover:text-ink"
              }`}
            >
              {m === "login" ? "Einloggen" : "Registrieren"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
          {mode === "register" && (
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Dein Name"
              autoComplete="name"
              className={inputClass}
            />
          )}
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-Mail-Adresse"
            autoComplete="email"
            className={inputClass}
          />
          <input
            type="password"
            required
            minLength={mode === "register" ? 8 : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Passwort"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={status === "sending"}
            className="mt-1 rounded-xl bg-ink text-night hover:bg-ink/85 px-6 py-3 text-base font-semibold transition disabled:opacity-60"
          >
            {status === "sending"
              ? "Einen Moment …"
              : mode === "login"
                ? "Einloggen"
                : "Konto erstellen"}
          </button>
          {status === "error" && <p className="text-sm text-error">{error}</p>}
        </form>

        <div className="mt-8 rounded-2xl bg-panel p-5 ring-1 ring-ink/8">
          <p className="font-display text-sm font-medium tracking-wide text-ink uppercase">
            Demo-Zugang
          </p>
          <p className="mt-2 text-sm leading-relaxed text-mist">
            Erster Webapp-Stand: Schau dich mit dem Demo-Konto um – E-Mail{" "}
            <span className="font-semibold text-ink">demo@myulo.de</span>,
            Passwort <span className="font-semibold text-ink">myulo-demo</span>.
          </p>
          <button
            type="button"
            onClick={fillDemo}
            className="mt-4 rounded-lg bg-ink/10 px-4 py-2 text-sm font-semibold text-ink ring-1 ring-ink/15 transition hover:bg-ink/15"
          >
            Demo-Zugang übernehmen
          </button>
        </div>
      </section>
      <SupportChat />
    </main>
  );
}
