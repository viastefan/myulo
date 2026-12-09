# Myulo für iOS — Bauanleitung (Mac)

Die native App-Hülle für Myulo: SwiftUI + WKWebView, gleiches Projektmuster
wie bei Festag (XcodeGen aus `project.yml`). Die App lädt die Live-Web-App
(`https://myulo-r48e.vercel.app`), bringt aber eigene native Funktionen mit:
Push-Gerüst, Teilen, Pull-to-Refresh, Offline-Seite, Universal-Link-Platzhalter.

> **Wichtig:** Bauen, Signieren und Hochladen geht **nur auf deinem Mac** —
> auf dem Server gibt es kein Xcode. Diese Anleitung führt Schritt für Schritt durch.

## Voraussetzungen

1. **Apple Developer Program** (99 $/Jahr) — nötig für TestFlight & App Store.
   Anmeldung: https://developer.apple.com/programs/
2. **Xcode 15 oder neuer** aus dem Mac App Store.
3. **XcodeGen** (erzeugt die Projektdatei aus `project.yml`).

## Schritt für Schritt

### 1. Repo auf den Mac holen

```bash
git clone git@github.com:viastefan/myulo.git
cd myulo/ios
```

(Bei bestehender Kopie: `git pull`.)

### 2. XcodeGen installieren und Projekt erzeugen

```bash
brew install xcodegen
xcodegen generate
```

Es entsteht `Myulo.xcodeproj` (wird nicht eingecheckt, jederzeit neu erzeugbar).

### 3. Projekt öffnen

```bash
open Myulo.xcodeproj
```

### 4. Team & Signierung einstellen

1. Links das Projekt **Myulo** anklicken → Target **Myulo** → Tab **Signing & Capabilities**.
2. **Automatically manage signing** anhaken.
3. Bei **Team** dein Apple-Developer-Team auswählen.
4. Die Bundle-ID ist `de.myulo.app`. Falls Xcode meldet, dass sie belegt ist:
   in `project.yml` auf `de.myuloapp.app` ändern, erneut `xcodegen generate` ausführen
   und hier im README vermerken, welche ID aktiv ist.
   **Aktive Bundle-ID: `de.myulo.app`**

### 5. App aufs eigene iPhone bringen

1. iPhone per Kabel oder WLAN mit dem Mac verbinden, auf dem iPhone „Diesem Computer vertrauen".
2. In Xcode oben als Laufziel dein iPhone auswählen.
3. **Run** (▶ oder `Cmd + R`). Die App wird gebaut, signiert und startet auf dem iPhone.
4. Falls das iPhone meckert: Einstellungen → Allgemein → VPN & Geräteverwaltung →
   deinem Developer-Konto vertrauen.

### 6. TestFlight-Upload

1. In Xcode als Laufziel **Any iOS Device (arm64)** wählen.
2. Menü **Product → Archive**.
3. Im Organizer: **Distribute App → App Store Connect → Upload**.
4. In [App Store Connect](https://appstoreconnect.apple.com) die App anlegen
   (Bundle-ID `de.myulo.app`), Build erscheint nach kurzer Verarbeitung unter TestFlight.
5. Testerin/Testern per E-Mail einladen oder selbst über die TestFlight-App installieren.

### 7. Vor dem echten App-Store-Start (Checkliste)

- [ ] In `Myulo/Myulo.entitlements`: `aps-environment` von `development` auf `production` stellen.
- [ ] In App Store Connect unter der App-ID die **Push Notifications**-Capability aktivieren
      und einen **APNs-Key** erstellen. Der Web-Server braucht diesen Key, um Pushes zu senden.
- [ ] Die Web-App braucht den Endpunkt `POST /api/push/register` (App sendet den Geräte-Token
      bereits dorthin — aktuell Platzhalter, Fehlschläge sind harmlos).
- [ ] Für Universal Links muss auf dem Server die Datei
      `https://myulo.de/.well-known/apple-app-site-association` liegen (Web-Team).
      Der Eintrag `applinks:myulo.de` ist in der App schon vorbereitet.
- [ ] Nach dem Domain-Umzug: Start-URL in `Myulo/AppConfig.swift` auf `https://myulo.de` ändern.
- [ ] App-Store-Listing: Screenshots, Beschreibung, Datenschutz-Angaben in App Store Connect pflegen.

## Was die Hülle schon kann

- Lädt die Live-Web-App, Login bleibt gespeichert (persistente Cookies)
- Nativer Splash (Petrol-Herz-M auf Weiß) + eigene Offline-Seite statt weißem Bildschirm
- Pull-to-Refresh, Wisch-zurück/vorwärts-Gesten
- Externe Links (Plattformen, fremde Seiten) öffnen im Safari, `mailto:`/`tel:` im System
- Teilen-Button mit nativem Share Sheet; Downloads (z. B. PDFs) landen ebenfalls im Share Sheet
- Datei-Uploads aus der Web-App laufen über die nativen iOS-Dialoge (Foto/Kamera, Berechtigungen gesetzt)
- Push-Grundgerüst: Berechtigungs-Dialog, Geräte-Registrierung, Token-Übergabe an die API (Platzhalter)
- Safe Areas beachtet (Notch/Home-Indikator), Accent-Farbe Petrol `#0A5C63`

## Bekannte offene Punkte

- Push-Endpunkt auf der Web-Seite bauen (`/api/push/register`) + Versand-Logik mit APNs-Key.
- `apple-app-site-association` auf myulo.de ausliefern, sonst bleiben Universal Links inaktiv.
- Der Web-App könnte ein Safe-Area-Feinschliff helfen (`env(safe-area-inset-*)` im CSS) —
  Sache des Web-Teams, hier bewusst nichts an Web-Dateien geändert.
