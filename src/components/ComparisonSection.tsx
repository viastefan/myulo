import Reveal from "@/components/Reveal";
import { getLang } from "@/lib/i18n";

/**
 * Vergleichs-Sektion „The old way vs. Myulo" (Positionierung
 * „bessere Alternative", Nutzer-Auftrag 9. Dez. 2026): die klassischen
 * Plattformen sind überladen — bezahlte Rankings, dieselbe Suche auf
 * jeder Plattform, Bewerbungs-Flut. Myulo ist die ruhige Gegenwelt:
 * eine Ansicht, Score mit Begründung, faire Verteilung, Entwürfe in
 * deiner Stimme, Freigabe durch dich. Sachlich und fair formuliert,
 * keine erfundenen Zahlen, keine Hetze — der Ton: „Built different."
 *
 * Eigenes Modul, damit es unabhängig von der Startseiten-Datei
 * eingehängt werden kann (Einbau-Anleitung liegt im Bericht und in
 * hidden_files/myulo-alternative-2026-12-09/EINBAU.md).
 *
 * Farb-System der Website: Creme/Grundfläche, Tiefengrün (petrol-
 * Token) für die Myulo-Fläche, modernes Akzentgrün für die Haken —
 * bewusst NICHT das alte Salbei der Preise als Akzent.
 */

function CrossIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M4.5 12.5 L 10 18 L 19.5 6.5" />
    </svg>
  );
}

export default async function ComparisonSection() {
  const lang = await getLang();
  const de = lang === "de";

  const oldWay: string[] = de
    ? [
        "Feeds, sortiert nach Werbung — wer zahlt, steht oben, nicht wer passt",
        "Dieselbe Suche, auf jeder Plattform von vorn",
        "Dutzende offene Tabs, Dutzende Logins, kein Überblick",
        "Bewerbungen nach Masse — wer am lautesten schreibt, fällt auf",
        "Dein Profil geht zwischen gesponserten Einträgen unter",
      ]
    : [
        "Feeds ranked by ads — who pays is on top, not who fits",
        "The same search, started over on every platform",
        "Dozens of open tabs, dozens of logins, no overview",
        "Applications by volume — whoever shouts loudest gets seen",
        "Your profile buried under sponsored listings",
      ];

  const myuloWay: string[] = de
    ? [
        "Alle Plattformen in einer Ansicht — gesammelt, entdoppelt, sortiert",
        "Jedes Projekt mit Score gegen dein Profil — und der Begründung dazu",
        "Anfragen werden fair unter Gleichen verteilt, nicht an den Lautesten verkauft",
        "Entwürfe aus der Ausschreibung, in deiner Stimme — nichts Erfundenes",
        "Nichts geht ohne deine Freigabe raus — deine Leitplanken, deine Entscheidung",
      ]
    : [
        "Every platform in one view — collected, deduplicated, sorted",
        "Every project scored against your profile — with the reasoning written out",
        "Requests shared fairly among equals, not sold to the loudest",
        "Drafts written from the job post, in your voice — nothing invented",
        "Nothing is sent without your approval — your guardrails, your call",
      ];

  return (
    <section className="shell py-20 sm:py-24">
      <Reveal>
        <h2 className="font-display t-h2 tx-inset max-w-3xl text-ink">
          {de
            ? "Der alte Weg ist überladen. Myulo ist anders gebaut."
            : "The old way is crowded. Myulo is built different."}
        </h2>
      </Reveal>

      <div className="mt-12 grid items-stretch gap-5 lg:grid-cols-2">
        {/* Der alte Weg: ruhige, abgesetzte Fläche in Panel-Ton —
            bewusst einen Schritt leiser als die Myulo-Seite. */}
        <Reveal className="h-full">
          <div className="card-shadow h-full rounded-[20px] bg-panel p-6 ring-1 ring-ink/10 sm:p-8">
            <p className="font-display text-[17px] font-medium text-mist">
              {de ? "Der alte Weg" : "The old way"}
            </p>
            <p className="mt-1.5 text-sm text-fog">
              {de
                ? "Die klassischen Plattformen — Upwork, Fiverr und der Rest."
                : "The classic platforms — Upwork, Fiverr and the rest."}
            </p>
            <ul className="mt-7 flex flex-col gap-5">
              {oldWay.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3.5 text-[15px] leading-relaxed text-mist"
                >
                  <span className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-ink/[0.06] text-fog">
                    <CrossIcon className="h-[11px] w-[11px]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        {/* Myulo: Tiefengrün-Fläche (petrol-Token der Website), Haken
            im modernen Akzentgrün — die ruhige, bessere Seite. */}
        <Reveal delay={120} className="h-full">
          <div className="card-shadow h-full rounded-[20px] bg-petrol p-6 ring-1 ring-ink/10 sm:p-8">
            <p className="font-display text-[17px] font-medium text-night">
              Myulo
            </p>
            <p className="mt-1.5 text-sm text-night/70">
              {de
                ? "Eine Ansicht für alle Plattformen — und für dich."
                : "One view for every platform — and for you."}
            </p>
            <ul className="mt-7 flex flex-col gap-5">
              {myuloWay.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3.5 text-[15px] leading-relaxed text-night"
                >
                  <span className="mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-accent text-white">
                    <CheckIcon className="h-[12px] w-[12px]" />
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>

      <Reveal delay={160}>
        <p className="font-display t-h2 tx-inset mt-12 max-w-3xl text-ink">
          {de
            ? "Weniger Lärm. Bessere Matches. — Anders gebaut."
            : "Less noise. Better matches. — Built different."}
        </p>
      </Reveal>
    </section>
  );
}
