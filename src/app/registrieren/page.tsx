"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AppWelcome from "@/components/AppWelcome";
import { LogoLockup, LogoGlyph } from "@/components/LogoMark";
import { LangToggle, useLang } from "@/components/Lang";

type Step = "form" | "code";
type Status = "idle" | "sending" | "error";

/**
 * Konto erstellen (10. Dez. 2026) — der Anfang, der bisher fehlte:
 * Bevor irgendetwas anderes kommt, steht diese kurze Form. Name,
 * Geburtsdatum und vier Sätze in eigenen Worten („Wer ich bin",
 * „Was ich mache", „Was ich kann", „Was ich will") — Freitext statt
 * starrer Kategorien, weil heute jeder für jeden etwas bauen kann.
 * Danach der bekannte Code-Login; aus den Sätzen entsteht serverseitig
 * das Master-Profil (lib/profiles.ts), dann geht es ins Heute-Dashboard.
 */
export default function RegisterPage() {
  const router = useRouter();
  const { lang } = useLang();
  const de = lang === "de";
  const [step, setStep] = useState<Step>("form");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [whoAmI, setWhoAmI] = useState("");
  const [whatIDo, setWhatIDo] = useState("");
  const [whatICan, setWhatICan] = useState("");
  const [whatIWant, setWhatIWant] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [mailPending, setMailPending] = useState(false);
  const [profileNote, setProfileNote] = useState("");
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
      // Konto steht — jetzt das Master-Profil aus den Sätzen bauen.
      try {
        const pRes = await fetch("/api/profile", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name,
            birthDate,
            whoAmI,
            whatIDo,
            whatICan,
            whatIWant,
          }),
        });
        const pData = await pRes.json().catch(() => ({}));
        if (pRes.ok && pData.ok && pData.chatProfile) {
          try {
            localStorage.setItem(
              "myulo-profile",
              JSON.stringify(pData.chatProfile),
            );
          } catch {
            // Lokales Speichern ist optional — das Master-Profil liegt
            // serverseitig und trägt Score + Entwürfe.
          }
        } else {
          setProfileNote(
            de
              ? "Dein Konto steht. Das Profil konnte gerade nicht gespeichert werden — du kannst es in der App unter „Profil“ nachtragen."
              : "Your account is ready. Your profile couldn't be saved just now — you can add it later in the app under “Profile”.",
          );
          setStatus("idle");
          return;
        }
      } catch {
        setProfileNote(
          de
            ? "Dein Konto steht. Das Profil konnte gerade nicht gespeichert werden — du kannst es in der App unter „Profil“ nachtragen."
            : "Your account is ready. Your profile couldn't be saved just now — you can add it later in the app under “Profile”.",
        );
        setStatus("idle");
        return;
      }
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
  const labelClass = "mb-1.5 block text-[13px] font-medium text-mist";
  const hintClass = "mt-1 text-[13px] text-fog";

  const sentenceField = (
    label: string,
    hint: string,
    placeholder: string,
    value: string,
    set: (v: string) => void,
    required = false,
  ) => (
    <div>
      <label className={labelClass}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        required={required}
        maxLength={300}
        className={inputClass}
      />
      <p className={hintClass}>{hint}</p>
    </div>
  );

  return (
    <main id="main-content" className="flex min-h-screen flex-col bg-night">
      <AppWelcome />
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
        <div className="card w-full max-w-[520px] p-6 sm:p-8">
          <p aria-hidden="true">
            <span className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-white ring-1 ring-ink/10">
              <LogoGlyph tone="brand" className="h-7 w-auto" />
            </span>
          </p>
          <h1 className="font-display mt-5 text-[29px] leading-[36px] font-medium tracking-[-0.01em] text-ink">
            {de ? "Konto erstellen." : "Create your account."}
          </h1>
          <p className="mt-2.5 max-w-[44ch] text-[15px] leading-relaxed text-mist">
            {de
              ? "Vier kurze Sätze in deinen Worten — daraus baut Myulo dein Profil und bewertet jeden Job für dich. Keine Kategorien, keine Formulare aus der Hölle."
              : "Four short sentences in your own words — Myulo builds your profile from them and scores every job for you. No categories, no forms from hell."}
          </p>

          {step === "form" && (
            <form onSubmit={requestCode} className="mt-8 flex flex-col gap-5">
              <div>
                <label className={labelClass} htmlFor="reg-email">
                  {de ? "E-Mail-Adresse" : "Email address"}
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={de ? "Für deinen Login-Code" : "For your sign-in code"}
                  autoComplete="email"
                  autoFocus
                  className={inputClass}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={labelClass} htmlFor="reg-name">
                    {de ? "Name" : "Name"}
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={de ? "Vor- und Nachname" : "First and last name"}
                    autoComplete="name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor="reg-birth">
                    {de ? "Geburtsdatum" : "Date of birth"}
                  </label>
                  <input
                    id="reg-birth"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    autoComplete="bday"
                    className={inputClass}
                  />
                </div>
              </div>

              {sentenceField(
                de ? "Wer ich bin" : "Who I am",
                de ? "Ein Satz genügt." : "One sentence is enough.",
                de
                  ? "Z. B. „Freier Webentwickler aus Bayern, seit 2023 selbstständig.“"
                  : "E.g. “Freelance web developer from Bavaria, self-employed since 2023.”",
                whoAmI,
                setWhoAmI,
              )}
              {sentenceField(
                de ? "Was ich mache" : "What I do",
                de ? "Ein Satz genügt." : "One sentence is enough.",
                de
                  ? "Z. B. „Ich baue Websites und Web-Apps für kleine Unternehmen.“"
                  : "E.g. “I build websites and web apps for small businesses.”",
                whatIDo,
                setWhatIDo,
              )}
              {sentenceField(
                de ? "Was ich kann" : "What I can do",
                de ? "Skills und Erfahrung — ein Satz." : "Skills and experience — one sentence.",
                de
                  ? "Z. B. „Ich kann React, TypeScript und Node.js, mit 7 Jahren Erfahrung.“"
                  : "E.g. “I can React, TypeScript and Node.js, with 7 years of experience.”",
                whatICan,
                setWhatICan,
                true,
              )}
              {sentenceField(
                de ? "Was ich will" : "What I want",
                de
                  ? "Projekte, Satz, Start — ein Satz."
                  : "Projects, rate, start — one sentence.",
                de
                  ? "Z. B. „Remote-Projekte ab Januar 2027, Tagessatz 160 €.“"
                  : "E.g. “Remote projects from January 2027, day rate €160.”",
                whatIWant,
                setWhatIWant,
              )}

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
                    ? "Weiter — Code anfordern"
                    : "Continue — request code"}
              </button>
              {status === "error" && (
                <p className="text-sm text-error" role="alert">
                  {error}
                </p>
              )}
              <p className="text-[13px] leading-relaxed text-fog">
                {de
                  ? "Für Freelancer. Als Client postest du deine Jobs nach dem Login direkt in der App."
                  : "For freelancers. As a client, you post your jobs right in the app after signing in."}
              </p>
            </form>
          )}

          {step === "code" && (
            <>
              <p className="mt-2.5 text-[15px] leading-relaxed text-mist">
                {de
                  ? `Fast geschafft — Code an ${email} gesendet. Danach steht dein Profil, und du landest direkt in deiner Heute-Übersicht.`
                  : `Almost done — code sent to ${email}. After that your profile is ready and you land right in your Today overview.`}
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
                      ? "Konto erstellen"
                      : "Create account"}
                </button>
                {status === "error" && (
                  <p className="pt-1 text-sm text-error" role="alert">
                    {error}
                  </p>
                )}
                {profileNote && (
                  <p className="pt-1 text-sm text-mist">{profileNote}</p>
                )}
                {profileNote && (
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/app");
                      router.refresh();
                    }}
                    className="btn mt-1.5 h-[46px] w-full px-5 text-[15px]"
                  >
                    {de ? "Weiter zur App" : "Continue to the app"}
                  </button>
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
                    setStep("form");
                    setDigits(["", "", "", "", "", ""]);
                    setStatus("idle");
                    setError("");
                    setProfileNote("");
                  }}
                  className="font-medium text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
                >
                  {de ? "Angaben korrigieren" : "Edit your details"}
                </button>
              </p>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
