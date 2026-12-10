# Myulo Farbsystem — Blau × Schwarz

Stand: 10. Dezember 2026 (Neutral-Korrektur, Nutzer-Vorgaben 00:47 +
01:01 Uhr: Der Dark Mode wird „ganz dark" — alle dunklen Flächen sind
jetzt NEUTRALES Schwarz/Grau ohne Blaustich. Das Blau `#2451E6`
existiert nur noch als Logo-Glyphe und Text-/Fokus-Akzent, nie als
Fläche. Ersetzt den Stand vom 9. Dezember 2026, 22:40 Uhr, in dem
Schwarz Richtung Blau getönt war — der Nutzer hat diese Tönung auf
seinem Gerät als „komisch blau" zurückgewiesen.)

**Fortschreibung 10. Dezember 2026 (Nutzer-Korrektur 00:47 Uhr):**
Der Dark Mode der **App** ist ab jetzt komplett NEUTRAL — das
Blau-Schwarz wirkte auf den Nutzer „komisch blau". App dunkel heißt:
Grund `#000000`, Panels `#0B0B0D` / `#151517` / `#202023` (reine
Graustufen), Text Weiß/Grau, die einzige blaue Stelle ist die
Logo-Glyphe im Kern-Blau `#2451E6` (auch auf dunklen App-Flächen,
statt der Dark-Stufe). Fokus und Textauswahl laufen in der App
dunkel neutral. Mit der Website-Korrektur (01:01 Uhr) gilt die
Neutral-Regel jetzt für ALLE Flächen — Website, App und Mails;
die Blau-Schwarz-Familie ist überall als Fläche abgelöst.

## Das Problem vorher

Die dunklen Flächen der Website/des Dark Mode waren aus dem
Logo-Blau abgeleitet (Blau-Schwarz `#05070D`, Panels `#0A0E1B` /
`#0D1324` / `#16203A`). Auf echten Geräten las sich das als blauer
Schleier über der ganzen App/Website — der Nutzer: „Wieso machst du
den so blau, so komisch? Mach den ganz dark."

## Das System jetzt

Zwei getrennte Familien mit klaren Rollen:

- **Schwarz = neutral.** Alle dunklen Flächen (Grund, Karten,
  Panels, Menü) sind reine Graustufen (R=G=B bzw. nahezu gleich) —
  kein Hue, kein Blaustich.
- **Blau = nur die Marke.** Das Kern-Blau `#2451E6` (Hue 226°) und
  seine lesbare Dark-Mode-Stufe `#6F8DF1` erscheinen ausschließlich
  als Glyphe, Link-/Fokus-Akzent und Textauswahl — niemals als
  Fläche, Panel oder Verlauf im Dark Mode.

| Token | Hex | Rolle |
|---|---|---|
| `--color-night` | `#000000` | **Grundfläche dunkel**: echtes Schwarz. |
| `--color-panel` | `#101012` | Karten/Panels im Dark Mode (neutral). |
| `--color-panel-2` | `#17171A` | Zweite Panel-Stufe dunkel (neutral). |
| `--color-panel-3` | `#212126` | Dritte Panel-Stufe dunkel (neutral). |
| `--color-brand-black` | `#000000` | = night (neutrales Schwarz). |
| `--color-brand` | `#2451E6` | **Kern-Blau**: Glyphe auf Weiß/Creme, Icons, Profilbild, Links auf Hell. Kontrast 6.2:1 auf Weiß, 5.6:1 auf Creme (AA Text). |
| `--color-brand-bright` | `#6F8DF1` | **Dark-Mode-Akzent**: Glyphe, Links und Fokus auf dunklen Flächen. 6.5:1 auf Schwarz (AA Text). Auf hellen Flächen fällt der Token auf das Kern-Blau zurück. Nie Fläche. |
| `--color-brand-deep` | `#13245C` (hell: `#1B41BE`) | Tiefes Blau nur für Hover in Blau-Kontexten (z. B. Glyphen-Zustände), keine Flächen. |
| Panel-Stufen App | `#0B0B0D` / `#151517` / `#202023` | Karten/Panels der **App** im Dark Mode — eigene neutrale Stufen, scoped über `.app-scope` / `.neutral-dark` auf Grund `#000000` (App-Masterplan 10. Dez. 2026). |
| Creme | `#F2F3EE` | Heller Grund der Website (unverändert, „top im Live"). |
| Burgund | `#8A2A44` | Zweite Akzentfarbe der Marketing-Welt (unverändert, sparsam). |
| Salbei | `#43553D` / `#73806C` | Marketing-Verläufe (unverändert, nur Beimischung oben im Gradient). |

Unberührt bleibt die helle Marketing-Welt (Creme/Burgund/Sage,
Scroll-Gradient und dunkle Startzone der Startseite in der
`#150F13`-Familie) — sie ist eine eigene, vom Nutzer bestätigte
Bildsprache und kein Dark-Mode-Flächensystem.

## Logo-Regel (verbindlich)

- Glyphe auf **hellen** Flächen: Kern-Blau `#2451E6` (auf Weiß oder
  als weiße Kachel mit blauer Glyphe, z. B. App-Icons, Mail-Kopf,
  Instagram-Profilbild).
- Glyphe auf **dunklen** Flächen: entweder auf weißer Kachel
  (Kern-Blau) oder direkt in der Dark-Mode-Stufe `#6F8DF1` —
  nie Kern-Blau roh auf Schwarz, nie eine undefinierte Stufe.
  **Ausnahme App (10. Dez. 2026):** Auf den neutralen dunklen
  App-Flächen trägt die Glyphe das Kern-Blau `#2451E6` — dort ist
  sie die einzige blaue Stelle überhaupt; die Stufe ist damit auch
  in der App definiert, nicht roh.
- Das Instagram-Profilbild bleibt das blaue Icon auf Weiß
  (Kern-Blau) — vom System unberührt.

## Anwendung

- **Website hell**: unveränderte Creme-Welt; Marken-Blau nur als
  Glyphe/Link im Kern-Blau. Buttons bleiben schwarz (hell) bzw.
  weiß (dunkel) — nie Blau, nie Grün.
- **Website dunkel**: Grund ist echtes Schwarz `#000000`, Panels
  die neutralen Stufen oben; die Glyphe trägt `brand-bright`.
  Das große Menü ist seit 10. Dez. 2026 eine deckende Theme-Fläche
  (kein Liquid Glass/Blur mehr). Die Burgund/Salbei-Verlaufswelt
  (Scroll-Gradient, dunkle Zone `#150F13`-Familie) bleibt als
  eigene Marketing-Sprache unangetastet.
- **App (/app)**: Flächen monochrom wie beschlossen. **Dark Mode
  seit 10. Dez. 2026 komplett neutral** (Nutzer-Korrektur 00:47 Uhr):
  Grund `#000000`, Panels `#0B0B0D` / `#151517` / `#202023`, Text
  Weiß/Grau — Menü, Karten, Chat und Composer hängen an denselben
  Tokens und kippen gemeinsam. Die einzige blaue Stelle ist die
  Logo-Glyphe im Kern-Blau `#2451E6` (auch auf dunklen Flächen);
  Fokus-Ring und Textauswahl laufen dunkel neutral über ink/night.
  Im Light Mode bleibt der Fokus-Ring als funktionaler Akzent im
  Kern-Blau. Links/Chips bleiben bewusst monochrom
  (App-Regel 20:22 Uhr). Die Login-Seite hängt über die Klasse
  `.neutral-dark` an derselben Dark-Regel.
- **Mails**: Grund `#050505` (neutral), Panels `#0E0E10`/`#16161A`,
  Haarlinien `#26262B`, Textstufen neutral, Linkfarbe = Dark-Mode-
  Blau `#6F8DF1` als einzige Linkfarbe — nie Fläche. Button weiß
  mit Schwarz-Schrift. Kopf: blaue Glyphe auf weißer Kachel.
- **OG-/Social-Assets**: weiße Kachel, Glyphe Kern-Blau — unverändert
  systemkonform.

## Kontraste (WCAG, gemessen)

| Paar | Wert |
|---|---|
| Kern-Blau auf Weiß | 6.19:1 |
| Kern-Blau auf Creme | 5.55:1 |
| Dark-Mode-Blau auf Schwarz `#000000` | 6.55:1 |
| Dark-Mode-Blau auf Panel `#101012` | 6.30:1 |
| Mail-Link `#6F8DF1` auf `#050505` | 6.51:1 |
| Weiß auf Schwarz | 21:1 |
| Kern-Blau auf Schwarz (nur Grafik, nicht Text) | 3.30:1 |
| Weiß auf App-Schwarz `#000000` | 21:1 |
| Kern-Blau auf App-Schwarz (nur Glyphe/Grafik, kein Text) | ≈3.3:1 |
