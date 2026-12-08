# Myulo

**Bewirb dich nicht mehr selbst.**

Myulo ist ein Projekt-Matching für Freelancer in IT und Design (DACH): Es sammelt neue Projekte aus den Projekt-Alerts der Plattformen, bewertet sie gegen das Profil des Freelancers (Score mit Begründung), erstellt ein Master-Profil per KI und generiert personalisierte Bewerbungsentwürfe. Der Freelancer prüft und gibt mit einem Klick frei – keine Massenbewerbungen, maximal 5 am Tag, nur Projekte über der persönlichen Pass-Schwelle.

Dieses Repo enthält die **Website und die erste Webapp** (Next.js, App Router, TypeScript, Tailwind CSS) im dunklen Design (fast Schwarz #101012, Weiß, Graustufen).

## Öffentliche Seiten

| Route | Inhalt |
|---|---|
| `/` | Startseite: Hero mit Foto und Dashboard-Vorschau, Plattform-Logos, Kunden-Typen, Profil in 60 Sekunden, Preise, FAQ, Warteliste |
| `/plattformen` | Alle 6 Plattformen mit Logo, Beschreibung und Verbindungs-Status |
| `/preise` | Free / Basis 29 € / Pro 59 € mit Feature-Vergleich |
| `/faq` | Ehrliche Antworten (Spam-Frage, Alert-Modell, Freigabe) |
| `/impressum` / `/datenschutz` | Rechtliches (MVP-Fassung) |
| `/login` | Login + Registrierung für die Webapp |

## Webapp (erster MVP-Stand)

- **Login** unter `/login`: E-Mail + Passwort, Session-Cookie (HMAC-signiert, httpOnly, 7 Tage).
- **Demo-Zugang** (auf der Login-Seite offen ausgewiesen): `demo@myulo.de` / `myulo-demo`.
- **Registrierung:** Konto wird als Datensatz im privaten Vercel Blob gespeichert, Passwort nur als scrypt-Hash mit individuellem Salz. Ohne gesetztes `BLOB_READ_WRITE_TOKEN` ist nur der Demo-Login möglich.
- **Dashboard** unter `/app` (ohne Login Redirect auf `/login`): Matches mit Score + Begründung, `/app/bewerbungen` mit Statusliste und aufklappbarem Beispiel-Entwurf, `/app/plattformen` mit Verbindungskarten („Per Alert verbinden"), `/app/alerts` mit dem Alert-Modell (Einwilligung + Alert-Mail einfügen, Parser wertet sie aus und legt das Projekt als Match mit Badge „Aus deinem Alert" ins Dashboard), `/app/profil` mit dem 60-Sekunden-Profil (Skills, Tagessatz, Start, Remote, Ausschlüsse) und CV-Upload-Feld. Die Demo-Inhalte sind als Demo-Daten gekennzeichnet; das Profil wird aktuell nur lokal im Browser gespeichert (localStorage).

## Start

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # Produktions-Build
```

## Warteliste – Speicherwege

Die API-Route `src/app/api/waitlist/route.ts` speichert Anmeldungen in dieser Reihenfolge:

1. **Resend** (wenn `RESEND_API_KEY` gesetzt): Kontakt wird in der Audience „Myulo Waitlist" angelegt (wird bei Bedarf erstellt), dazu geht eine Bestätigungsmail von `hallo@festag.app` raus.
2. **Vercel Blob** (wenn `BLOB_READ_WRITE_TOKEN` gesetzt): Jede Anmeldung als private JSON-Datei unter `waitlist/`.
3. **Temp-Datei** (Fallback, nur lokal): `myulo-waitlist.json` im System-Temp-Verzeichnis – nicht persistent, nur für Entwicklung.

## Umgebungsvariablen

| Variable | Zweck |
|---|---|
| `RESEND_API_KEY` | Optional. Aktiviert Audience + Bestätigungsmail über Resend. |
| `BLOB_READ_WRITE_TOKEN` | Wird von Vercel automatisch gesetzt, wenn ein Blob Store mit dem Projekt verbunden ist. Nötig für Wartelisten-Speicherung und Registrierungen. |
| `AUTH_SECRET` | Optional. Signiert die Session-Cookies der Webapp. In Produktion unbedingt setzen (sonst gilt ein Platzhalter im Code). |

## Bau-Roadmap

### Phase 1 – Alert-Parser (v1 gebaut)
- Alert-Mails des Users werden mit seiner ausdrücklichen Einwilligung ausgewertet (Einfügen im Dashboard unter `/app/alerts` – kein Scraping, kein Postfach-Zugriff).
- Regelbasierter Parser extrahiert: Projekt-Titel, Plattform, Satz/Budget, Skills, Start, Laufzeit, Ort/Remote-Anteil und den Original-Link (getestet gegen freelancermap-, GULP- und Malt-Stil).
- Score mit Begründung: KI-Matching (`/api/match`), solange verfügbar, sonst regelbasierter Score mit derselben Gewichtung (Skills 40 %, Satz 25 %, Timing 20 %, Branche 15 %, harte Ausschlüsse deckeln auf 30).
- Einwilligung und Alert-Matches werden pro Nutzer im privaten Blob gespeichert (lokal: Temp-Datei-Fallback). Offen: automatische Weiterleitungs-Adresse pro Nutzer und Datenmodell in Supabase.

### Phase 2 – Master-Profil & unterstützter Profil-Sync
- KI erstellt aus CV/Profil-Link ein Master-Profil (Skills, Sätze, Erfahrung, Referenzen).
- Sync in die Accounts des Users: GULP, freelancermap, Malt, freelance.de, Upwork – jeweils angepasst an Felder, Formate und Ton der Plattform, bei Änderungen synchron gehalten.
- Umsetzung als **unterstützter Sync in der eigenen Browser-Sitzung des Users, mit seiner Einwilligung**: Myulo bereitet alles vor und füllt aus, der User sieht und bestätigt. Wo eine Plattform keinen direkten Zugang erlaubt, gilt: alles vorbereitet, ein Klick zur Bestätigung.
- **Kein Scraping, keine Fake-Accounts, keine Umgehung von Plattform-Limits.**

### Phase 3 – Bewerbungsentwürfe & Tracking
- Entwurf-Generator im Ton des Users, nur aus hinterlegten Profilfakten (keine erfundenen Referenzen).
- 1-Klick-Freigabe, Versand bleibt User-Aktion in der Plattform.
- Tracking: offen / gesendet / Antwort / Absage, Follow-up-Erinnerungen, Antwortquote fließt in den Score zurück.

## Produkt-Regeln (nicht verhandelbar)

1. Keine Bewerbung ohne konkrete Ausschreibung und ohne Score über der Mindestschwelle.
2. Der Mensch sendet: Standard ist Entwurf + Freigabe.
3. Deckel statt Durchsatz: max. 5 Bewerbungen pro Tag und Plattform.

## Links

- Ein Projekt von [forma.si](https://forma-si.de)
- Instagram: [@howclaudeai](https://www.instagram.com/howclaudeai/)
