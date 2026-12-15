"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LogoGlyph } from "@/components/LogoMark";
import { useLang } from "@/components/Lang";

type State = "working" | "done" | "error";

/** Ruhiger Lade-Ring in der Akzentfarbe (CSS-Animation, kein Bild). */
function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="mt-6 block h-8 w-8 animate-spin rounded-full border-[3px] border-berry/25 border-t-berry"
    />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const { lang } = useLang();
  const de = lang === "de";
  return (
    <main id="main-content" className="flex min-h-screen items-center justify-center bg-night px-6">
      <div className="w-full max-w-[400px]">
        <p aria-hidden="true">
          <LogoGlyph tone="brand" className="h-[38px] w-auto" />
        </p>
        {children}
        <p className="mt-10 text-sm text-fog">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center font-medium text-mist underline decoration-ink/25 underline-offset-4 transition hover:text-ink hover:decoration-ink"
          >
            {de ? "Zurück zur Startseite" : "Back to the homepage"}
          </Link>
        </p>
      </div>
    </main>
  );
}

/** Ziel des Bestätigungs-Links aus der Registrierungs-Mail.
 *  Zweisprachig wie der Rest des Funnels (UX-Fix 9. Dez. 2026):
 *  Die Seite war bisher komplett englisch — auch für deutsche Nutzer,
 *  die aus einer deutschen Mail hierher kommen. */
function VerifyInner() {
  const { lang } = useLang();
  const de = lang === "de";
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<State>("working");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setState("error");
      setError(
        de
          ? "Dieser Bestätigungs-Link ist unvollständig."
          : "This confirmation link is incomplete.",
      );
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
        setError(
          err instanceof Error
            ? err.message
            : de
              ? "Das hat nicht geklappt."
              : "That didn't work.",
        );
      });
  }, [token, de]);

  return (
    <Shell>
      {state === "working" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            {de ? "E-Mail wird bestätigt …" : "Confirming your email …"}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            {de
              ? "Einen Moment — wir schließen die Einrichtung deines Kontos ab."
              : "One moment — we are finishing your account setup."}
          </p>
          <Spinner />
        </>
      )}
      {state === "done" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            {de ? "E-Mail bestätigt." : "Email confirmed."}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
            {de
              ? "Dein Konto ist vollständig eingerichtet. Willkommen bei Myulo."
              : "Your account is fully set up. Welcome to Myulo."}
          </p>
          <Link
            href="/app"
            className="btn btn-primary mt-7 inline-flex h-[46px] items-center px-5 text-[15px]"
          >
            {de ? "App öffnen" : "Open the app"}
          </Link>
        </>
      )}
      {state === "error" && (
        <>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
            {de
              ? "Dieser Link funktioniert nicht mehr."
              : "This link no longer works."}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-mist" role="alert">
            {error}
          </p>
          {/* Rückweg ohne Sackgasse (UX-Fix 9. Dez. 2026): Der alte
              Button führte ins eingeloggte Profil — für Nutzer ohne
              Session eine Login-Mauer. Die Anmeldung per Code ist der
              Weg, der für alle offensteht. */}
          <Link
            href="/login"
            className="btn btn-primary mt-7 inline-flex h-[46px] items-center px-5 text-[15px]"
          >
            {de
              ? "Zur Anmeldung — per Code einloggen"
              : "Go to sign in — log in with a code"}
          </Link>
        </>
      )}
    </Shell>
  );
}

function VerifyFallback() {
  const { lang } = useLang();
  return (
    <Shell>
      <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium text-ink">
        {lang === "de" ? "E-Mail wird bestätigt …" : "Confirming your email …"}
      </h1>
      <Spinner />
    </Shell>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<VerifyFallback />}>
      <VerifyInner />
    </Suspense>
  );
}
