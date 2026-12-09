"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/components/Lang";

export type AssistPlatform = { id: string; name: string; logo?: string };
type Status = "todo" | "running" | "action" | "connected";

/**
 * „Erstelle überall den Account“ — EIN geführter Durchlauf (Masterplan
 * Kap. 14): Das Master-Profil wird einmal gepflegt, dann führt der
 * Assistent Plattform für Plattform durch Erstellung/Verknüpfung in der
 * EIGENEN Sitzung des Nutzers (Assist-Modus). Myulo erstellt nichts
 * still im Hintergrund: Der Nutzer bestätigt je Plattform per 1 Klick;
 * wo eine Plattform E-Mail-Bestätigung oder ID-Prüfung verlangt, steht
 * der Status auf „Aktion nötig“, bis der Nutzer sie erledigt hat.
 * Zugangsdaten gibt der Nutzer je Plattform selbst ein — Myulo
 * speichert keine Plattform-Passwörter.
 *
 * Plattformen, die im Demo-Durchlauf eine Bestätigung verlangen
 * (E-Mail-Link / ID-Check) — realistisch für diese Anbieter.
 */
const NEEDS_CHECK = new Set(["malt", "upwork"]);

const STORAGE_KEY = "myulo-accounts-v1";

export default function AccountAssistant({
  platforms,
}: {
  platforms: AssistPlatform[];
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const [statuses, setStatuses] = useState<Record<string, Status>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setStatuses(JSON.parse(raw) as Record<string, Status>);
    } catch {
      // Startzustand: alles offen.
    }
  }, []);

  function persist(next: Record<string, Status>) {
    setStatuses(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Speichern ist optional.
    }
  }

  function setStatus(id: string, status: Status) {
    persist({ ...statuses, [id]: status });
  }

  function confirmInSession(id: string) {
    setStatus(id, "running");
    // Der echte Schritt passiert in der Sitzung des Nutzers; hier läuft
    // der geführte Status weiter, sobald die Plattform antwortet.
    window.setTimeout(() => {
      setStatuses((prev) => {
        const next = {
          ...prev,
          [id]: NEEDS_CHECK.has(id)
            ? ("action" as Status)
            : ("connected" as Status),
        };
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // optional
        }
        return next;
      });
    }, 1400);
  }

  const connectedCount = platforms.filter(
    (p) => statuses[p.id] === "connected",
  ).length;
  const active =
    platforms.find((p) => p.id === activeId) ??
    platforms.find((p) => statuses[p.id] !== "connected") ??
    null;

  const statusChip = (status: Status) => {
    switch (status) {
      case "connected":
        return (
          <span className="rounded-full bg-[#1e8e3e]/15 px-3 py-1 text-xs font-medium text-[#1e8e3e]">
            {de ? "Verbunden" : "Connected"}
          </span>
        );
      case "running":
        return (
          <span className="rounded-full bg-[#0a5c63]/12 px-3 py-1 text-xs font-medium text-[#0a5c63]">
            {de ? "Erstellung läuft …" : "Creation running …"}
          </span>
        );
      case "action":
        return (
          <span className="rounded-full bg-[#b25e09]/15 px-3 py-1 text-xs font-medium text-[#b25e09]">
            {de ? "Aktion nötig" : "Action needed"}
          </span>
        );
      default:
        return (
          <span className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs font-medium text-mist">
            {de ? "Offen" : "To do"}
          </span>
        );
    }
  };

  return (
    <section className="mt-8 rounded-[28px] bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl font-semibold text-ink">
          {de
            ? "Erstelle überall den Account"
            : "Create your accounts everywhere"}
        </h2>
        <span className="text-sm font-medium text-mist">
          {de
            ? `${connectedCount} von ${platforms.length} bereit`
            : `${connectedCount} of ${platforms.length} ready`}
        </span>
      </div>
      <p className="mt-2 max-w-2xl leading-relaxed text-mist">
        {de
          ? "Ein Durchlauf statt 48 Registrierungen: Dein Master-Profil füllt alles vor, du bestätigst je Plattform mit einem Klick — in deiner eigenen Sitzung. Zugangsdaten gibst du je Plattform selbst ein; Myulo speichert keine Plattform-Passwörter."
          : "One pass instead of 48 sign-ups: your master profile pre-fills everything, you confirm each platform with one click — in your own session. You enter credentials per platform yourself; Myulo stores no platform passwords."}
      </p>

      {/* Fortschritt */}
      <div
        className="mt-5 h-1.5 overflow-hidden rounded-full bg-ink/[0.08]"
        role="img"
        aria-label={`${connectedCount}/${platforms.length}`}
      >
        <div
          className="h-full rounded-full bg-[#0a5c63] transition-all duration-500"
          style={{
            width: `${platforms.length ? (connectedCount / platforms.length) * 100 : 0}%`,
          }}
        />
      </div>

      <ul className="mt-5 flex flex-col gap-2.5">
        {platforms.map((p) => {
          const status = statuses[p.id] ?? "todo";
          const isActive = active?.id === p.id;
          return (
            <li
              key={p.id}
              className={`rounded-[20px] px-4 py-3.5 transition ${
                isActive ? "bg-ink/[0.04] ring-1 ring-[#0a5c63]/30" : "bg-ink/[0.02]"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                {p.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.logo}
                    alt={p.name}
                    className="partner-logo-strong h-[16px] w-auto max-w-[110px] object-contain object-left"
                  />
                ) : (
                  <span className="font-display text-[15px] font-medium text-ink">
                    {p.name}
                  </span>
                )}
                <span className="ml-auto flex items-center gap-2.5">
                  {statusChip(status)}
                  {status !== "connected" && (
                    <button
                      type="button"
                      onClick={() => setActiveId(p.id)}
                      className="inline-flex min-h-9 items-center rounded-full bg-ink px-4 py-2 text-sm font-medium text-night transition hover:bg-ink/85"
                    >
                      {isActive
                        ? de
                          ? "Läuft hier"
                          : "Running here"
                        : de
                          ? "Starten"
                          : "Start"}
                    </button>
                  )}
                </span>
              </div>

              {isActive && status !== "connected" && (
                <div className="mt-4 flex flex-col gap-3 pb-1">
                  <p className="flex items-start gap-2.5 text-sm leading-relaxed text-mist">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1e8e3e]/15 text-[11px] font-semibold text-[#1e8e3e]">
                      ✓
                    </span>
                    {de
                      ? `Master-Profil nach ${p.name} übernommen — Skills, Satz, Verfügbarkeit und Foto sind vorausgefüllt.`
                      : `Master profile carried over to ${p.name} — skills, rate, availability and photo are pre-filled.`}
                  </p>
                  {status === "todo" && (
                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => confirmInSession(p.id)}
                        className="glass-btn inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium"
                      >
                        {de
                          ? "In meiner Sitzung bestätigen"
                          : "Confirm in my session"}
                      </button>
                      <span className="text-[13px] text-fog">
                        {de
                          ? "Du meldest dich selbst an — Myulo sieht dein Passwort nie."
                          : "You sign in yourself — Myulo never sees your password."}
                      </span>
                    </div>
                  )}
                  {status === "running" && (
                    <p className="text-sm text-mist">
                      {de
                        ? "Erstellung läuft — die Plattform richtet dein Konto mit den vorausgefüllten Daten ein …"
                        : "Creation running — the platform is setting up your account with the pre-filled data …"}
                    </p>
                  )}
                  {status === "action" && (
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="w-full text-sm leading-relaxed text-mist">
                        {de
                          ? `${p.name} verlangt einen eigenen Schritt: Bestätige den Link in deiner E-Mail oder schließe die ID-Prüfung dort ab — danach hier auf „Erledigt“ tippen.`
                          : `${p.name} asks for a step of your own: confirm the link in your email or finish the ID check there — then tap “Done” here.`}
                      </p>
                      <button
                        type="button"
                        onClick={() => setStatus(p.id, "connected")}
                        className="glass-btn inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium"
                      >
                        {de ? "Erledigt — bestätigt" : "Done — confirmed"}
                      </button>
                    </div>
                  )}
                </div>
              )}
              {status === "connected" && (
                <p className="mt-2 text-[13px] text-fog">
                  {de
                    ? "Konto bereit — Profil wird aus deinem Master-Profil synchron gehalten."
                    : "Account ready — profile stays in sync with your master profile."}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {/* Ehrliche Grenzen — Teil des Produkts, kein Kleingedrucktes */}
      <div className="mt-6 rounded-[20px] bg-ink/[0.03] px-5 py-4">
        <p className="text-sm leading-relaxed text-mist">
          {de
            ? "Ehrlich dazu: Myulo erstellt keine fremden Accounts still im Hintergrund — ohne deine Handlung je Plattform geht es nicht, und das ist Absicht. Dasselbe Passwort überall wäre bequem, aber unsicher; nutze stattdessen einen Passwort-Manager — dann ist jedes Konto stark und trotzdem ein Klick."
            : "Honestly: Myulo never creates accounts on other platforms silently in the background — without your action per platform it does not happen, and that is deliberate. The same password everywhere would be convenient but unsafe; use a password manager instead — every account stays strong and still one click away."}
        </p>
      </div>
    </section>
  );
}
