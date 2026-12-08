/**
 * Kleine, saubere Kennzeichnung für Demo-Daten in der Web-App –
 * einheitlich auf Übersicht, Einnahmen und überall, wo Beispiel-Zahlen stehen.
 */
export default function DemoBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-mist ring-1 ring-ink/20">
      <span className="h-1.5 w-1.5 rounded-full bg-ink" aria-hidden="true" />
      Demo-Daten
    </span>
  );
}
