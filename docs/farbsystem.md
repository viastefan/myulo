# Myulo Farbsystem — Blau × Schwarz

Stand: 9. Dezember 2026 (Nutzer-Auftrag 22:40 Uhr: Blau und Schwarz
sollen sichtbar einer Familie angehören — überall einheitlich, auch
im Dark Mode und mit dem Logo auf Instagram).

**Fortschreibung 10. Dezember 2026 (Nutzer-Korrektur 00:47 Uhr):**
Der Dark Mode der **App** ist ab jetzt komplett NEUTRAL — das
Blau-Schwarz wirkte auf den Nutzer „komisch blau". App dunkel heißt:
Grund `#000000`, Panels `#0B0B0D` / `#151517` / `#202023` (reine
Graustufen), Text Weiß/Grau, die einzige blaue Stelle ist die
Logo-Glyphe im Kern-Blau `#2451E6` (auch auf dunklen App-Flächen,
statt der Dark-Stufe). Fokus und Textauswahl laufen in der App
dunkel neutral. Die Blau-Schwarz-Familie unten gilt weiter für
Website und Mails — nicht mehr für die App.

## Das Problem vorher

Das Royal-Blau `#2451E6` der Glyphe stand unvermittelt neben einem
rein neutralen Schwarz (`#000000`, Panels `#0a0a0a`–`#171717`).
Auf dunklem Grund war das Blau nur 3.3:1 lesbar und hatte keine
definierte Stufe; die Mail nutzte ein fremdes Hellblau (`#8CA9F9`)
auf warmem Schwarz (`#0f0e0d`). Drei Schwarztöne, zwei Blautöne,
keine Familie.

## Die Familie (eine Hue: 226°)

Alle Blau- und Schwarzwerte sind aus dem Logo-Blau `#2451E6`
abgeleitet — gleiche Farbfamilie, definierte Stufen:

| Token | Hex | Rolle |
|---|---|---|
| `--color-brand` | `#2451E6` | **Kern-Blau**: Glyphe auf Weiß/Creme, Icons, Profilbild, Links auf Hell. Kontrast 6.2:1 auf Weiß, 5.6:1 auf Creme (AA Text). |
| `--color-brand-bright` | `#6F8DF1` | **Dark-Mode-Blau**: Glyphe, Links und Fokus auf dunklen Flächen. 6.5:1 auf Blau-Schwarz (AA Text). Auf hellen Flächen fällt der Token auf das Kern-Blau zurück. |
| `--color-brand-deep` | `#13245C` (hell: `#1B41BE`) | Tiefes Blau für Verläufe und Hover in Blau-Kontexten. |
| `--color-brand-black` | `#05070D` | **Blau-Schwarz**: das Schwarz der dunklen Flächen — minimal Richtung Blau getönt, aus dem Kern-Blau abgeleitet. |
| Panel-Stufen dunkel | `#0A0E1B` / `#0D1324` / `#16203A` | Karten/Panels im Dark Mode der **Website** (vorher neutrale Graus). Die **App** nutzt seit 10. Dez. 2026 neutrale Stufen: `#0B0B0D` / `#151517` / `#202023` auf Grund `#000000`. |
| Creme | `#F2F3EE` | Heller Grund der Website (unverändert, „top im Live"). |
| Burgund | `#8A2A44` | Zweite Akzentfarbe der Marketing-Welt (unverändert, sparsam). |
| Salbei | `#43553D` / `#73806C` | Marketing-Verläufe (unverändert, nur Beimischung oben im Gradient). |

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
- **Website dunkel**: Grund ist jetzt Blau-Schwarz `#05070D`,
  Panels die blauen Stufen; die Glyphe trägt `brand-bright`.
  Die Burgund/Salbei-Verlaufswelt (Scroll-Gradient, dunkle Zone
  `#150F13`-Familie) bleibt als eigene Marketing-Sprache
  unangetastet — harmonisiert wurde die Blau-Schwarz-Beziehung.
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
- **Mails**: Grund `#06080F` (Blau-Schwarz-Stufe), Panels
  `#0B0F1C`/`#101830`, Haarlinien `#1C2745`, Textstufen kühl-neutral,
  Linkfarbe = Dark-Mode-Blau `#6F8DF1` (6.4:1), Button weiß mit
  Blau-Schwarz-Schrift. Kopf: blaue Glyphe auf weißer Kachel.
- **OG-/Social-Assets**: weiße Kachel, Glyphe Kern-Blau — unverändert
  systemkonform.

## Kontraste (WCAG, gemessen)

| Paar | Wert |
|---|---|
| Kern-Blau auf Weiß | 6.19:1 |
| Kern-Blau auf Creme | 5.55:1 |
| Dark-Mode-Blau auf Blau-Schwarz | 6.48:1 |
| Dark-Mode-Blau auf Panel `#0A0E1B` | 6.19:1 |
| Mail-Link `#6F8DF1` auf `#06080F` | 6.44:1 |
| Weiß auf Blau-Schwarz | 20.14:1 |
| Kern-Blau auf Blau-Schwarz (nur Grafik, nicht Text) | 3.26:1 |
| Weiß auf App-Schwarz `#000000` | 21:1 |
| Kern-Blau auf App-Schwarz (nur Glyphe/Grafik, kein Text) | ≈3.3:1 |
