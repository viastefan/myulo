# Myulo

**Bewirb dich nicht mehr selbst.**

Myulo ist ein Projekt-Matching für Freelancer in IT und Design (DACH): Es sammelt neue Projekte aus den Projekt-Alerts der Plattformen, bewertet sie gegen das Profil des Freelancers (Score mit Begründung), erstellt ein Master-Profil per KI und generiert personalisierte Bewerbungsentwürfe. Der Freelancer prüft und gibt mit einem Klick frei – keine Massenbewerbungen, maximal 5 am Tag, nur Projekte über der persönlichen Pass-Schwelle.

Dieses Repo enthält aktuell die **Landingpage mit Warteliste** (Next.js, App Router, TypeScript, Tailwind CSS).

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
| `BLOB_READ_WRITE_TOKEN` | Wird von Vercel automatisch gesetzt, wenn ein Blob Store mit dem Projekt verbunden ist. |

## Bau-Roadmap

### Phase 1 – Alert-Parser-Prototyp (nächster Schritt)
- freelancermap- und GULP-Alert-Mails einlesen (Weiterleitung des Users, mit Einwilligung – kein Scraping).
- Parser gegen echte Alert-Mails testen: Projekt-Titel, Skills, Satz/Budget, Start, Laufzeit, Ort/Remote-Anteil, Ansprechpartner extrahieren.
- Datenmodell für Projekte und Profile anlegen (Supabase), Matching-Score mit Begründung als erste Version.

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
