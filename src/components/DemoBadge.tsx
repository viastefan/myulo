import { getLang } from "@/lib/i18n";

/**
 * Kleine, saubere Kennzeichnung für Demo data in der Web-App –
 * einheitlich auf Übersicht, Einnahmen und überall, wo Beispiel-Zahlen stehen.
 */
export default async function DemoBadge() {
  const lang = await getLang();
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-ink/8 px-3 py-1 text-xs font-medium text-mist">
      <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
      {lang === "de" ? "Demo-Daten" : "Demo data"}
    </span>
  );
}
