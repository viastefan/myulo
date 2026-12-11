/**
 * „Warum Myulo" — ruhige Info-Karte in der App (Positionierung
 * „bessere Alternative", Nutzer-Auftrag 9. Dez. 2026): dieselbe
 * Botschaft wie die Vergleichs-Sektion der Website, auf drei kurze
 * Punkte verdichtet. Läuft im Monochrom-System der App
 * (Schwarz/Weiß/Grau über die .app-scope-Token) — keine Farbe,
 * keine Kleinsttexte.
 */
export default function WhyMyuloCard({ de }: { de: boolean }) {
  const points: { title: string; text: string; icon: React.ReactNode }[] = [
    {
      title: de ? "Eine Ansicht statt 49 Feeds" : "One view instead of 49 feeds",
      text: de
        ? "Alle Plattformen gesammelt an einem Ort — statt dich durch überladene Feeds zu klicken."
        : "Every platform collected in one place — instead of clicking through crowded feeds.",
      icon: (
        <path d="M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5" />
      ),
    },
    {
      title: de ? "Score statt Werbung" : "A score, not ads",
      text: de
        ? "Jedes Projekt wird gegen dein Profil bewertet — mit Begründung, nicht nach bezahlter Platzierung."
        : "Every project is scored against your profile — with a reason, not a paid ranking.",
      icon: (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7.5V12l3 2" />
        </>
      ),
    },
    {
      title: de ? "Entwürfe statt Massenbewerbungen" : "Drafts, not mass applications",
      text: de
        ? "Bewerbungen werden aus der Ausschreibung in deiner Stimme entworfen — du gibst jede frei."
        : "Applications are drafted from the job post in your voice — you approve every one.",
      icon: (
        <path d="M17 4.5 19.5 7 9 17.5H6.5V15L17 4.5ZM13.5 8l2.5 2.5" />
      ),
    },
  ];

  return (
    <section
      aria-label={de ? "Warum Myulo" : "Why Myulo"}
      className="card mt-10 p-6 sm:p-7"
    >
      <h2 className="font-display text-xl font-medium tracking-tight text-ink">
        {de ? "Warum Myulo" : "Why Myulo"}
      </h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-mist">
        {de
          ? "Die klassischen Plattformen sind überladen — hier läuft es anders: ruhig, bewertet, unter deiner Kontrolle."
          : "The classic platforms are crowded — here it works differently: calm, scored, under your control."}
      </p>
      <div className="mt-6 grid gap-6 sm:grid-cols-3 sm:gap-5">
        {points.map((point) => (
          <div key={point.title}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/[0.05] text-ink">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5"
                aria-hidden="true"
              >
                {point.icon}
              </svg>
            </span>
            <h3 className="font-display mt-3.5 text-[15px] font-semibold text-ink">
              {point.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-mist">
              {point.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
