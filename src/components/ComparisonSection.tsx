import Reveal from "@/components/Reveal";
import { getLang } from "@/lib/i18n";

/**
 * Vergleichs-Sektion „The old way vs. Myulo" (Positionierung
 * „bessere Alternative", Nutzer-Auftrag 9. Dez. 2026).
 *
 * RADIKALE VEREINFACHUNG (Nutzer-Korrektur 9. Dez. 2026, 21:00 Uhr):
 * Die alte Fassung — Überschrift oben, zwei Panel-Boxen mit
 * Stichwort-Listen (×/✓) und große Schluss-Headline unten — ist
 * gestrichen. Neue Form nach der Text-Regel der Website: genau EINE
 * Überschrift oben, darunter der Vergleich als ganze Sätze in einem
 * ruhigen, zusammenhängenden Textblock — zwei Textspalten ohne
 * Boxen, ohne Häkchen-/Kreuz-Listen, ohne Chips, ohne Abschluss-
 * Headline. Viel Luft, Text eingerückt wie im System (.tx-inset).
 *
 * Inhaltlich bleibt die Aussage: die klassischen Plattformen sind
 * überladen — bezahlte Rankings, dieselbe Suche auf jeder Plattform,
 * Bewerbungs-Flut. Myulo ist die ruhige Gegenwelt: eine Ansicht,
 * Score mit Begründung, faire Verteilung, Entwürfe in deiner
 * Stimme, Freigabe durch dich. Sachlich und fair, keine erfundenen
 * Zahlen.
 *
 * Farben (Palette 9. Dez. 2026, 20:58 Uhr): der alte Weg läuft
 * ruhig in fog, die Myulo-Spalte in mist mit dem Lead-Wort in
 * Himbeer-Burgund (berry) — der eine sparsame Farb-Moment der
 * Sektion; Anker bleibt das dunkle Salbei-Grün der Seite.
 */

export default async function ComparisonSection() {
  const lang = await getLang();
  const de = lang === "de";

  return (
    <section className="shell py-20 sm:py-24">
      <Reveal>
        <h2 className="font-display t-h2 tx-inset max-w-3xl text-ink">
          {de
            ? "Der alte Weg ist überladen. Myulo ist anders gebaut."
            : "The old way is crowded. Myulo is built different."}
        </h2>
      </Reveal>

      <Reveal delay={120}>
        <div className="tx-inset mt-10 grid gap-10 sm:mt-12 lg:grid-cols-2 lg:gap-16">
          <p className="max-w-xl text-[17px] leading-relaxed text-fog sm:text-lg sm:leading-relaxed">
            {de
              ? "Auf den klassischen Plattformen steht oben, wer für Sichtbarkeit zahlt — nicht, wer passt. Du führst dieselbe Suche auf jeder Plattform von vorn, springst zwischen Dutzenden Tabs und Logins hin und her und bewirbst dich in eine Flut hinein, in der am Ende der Lauteste gewinnt, nicht der Passendste. Und dein Profil geht zwischen gesponserten Einträgen unter."
              : "On the classic platforms, whoever pays for visibility ranks on top — not whoever fits. You run the same search from scratch on every platform, jump between dozens of tabs and logins, and apply into a flood where the loudest wins in the end, not the best match. And your profile disappears between sponsored listings."}
          </p>
          <p className="max-w-xl text-[17px] leading-relaxed text-mist sm:text-lg sm:leading-relaxed">
            <span className="font-semibold text-berry">Myulo</span>{" "}
            {de
              ? "sammelt alle Plattformen in einer Ansicht, entdoppelt die Treffer und bewertet jedes Projekt gegen dein Profil — mit der Begründung dazu. Anfragen werden fair unter Gleichen verteilt statt an den Lautesten verkauft, Entwürfe entstehen aus der Ausschreibung und in deiner Stimme, und nichts geht ohne deine Freigabe raus: deine Leitplanken, deine Entscheidung."
              : "collects every platform into one view, deduplicates the results and scores every project against your profile — with the reasoning written out. Requests are shared fairly among equals instead of being sold to the loudest, drafts are written from the job post and in your voice, and nothing is sent without your approval: your guardrails, your call."}
          </p>
        </div>
      </Reveal>
    </section>
  );
}
