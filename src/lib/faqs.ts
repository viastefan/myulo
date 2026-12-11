/**
 * Verbindlicher FAQ-Fragenkatalog für Startseite und /faq.
 * Antworten kurz, präzise und faktenbasiert — nur Aussagen, die das
 * Produkt an anderer Stelle der Website ebenfalls trifft.
 */
import type { Lang } from "@/lib/i18n";

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
  {
    q: "What is Myulo?",
    a: "Myulo is a web app for experienced IT and design freelancers — DACH focus, with projects across the whole EU. It collects new projects from 49 platforms into one view, scores every project against your master profile with a written reason, and writes the application drafts. Inside guardrails you set — a personal minimum score and at most 5 applications a day — its agent can also apply directly in your own signed-in sessions. Myulo is not a job board and not a recruitment agency.",
  },
  {
    q: "Is this spam?",
    a: "No. Myulo applies you only to concrete, publicly posted projects, and only when the score is above your threshold. At most 5 applications a day — your daily limit. There are no mass applications unrelated to a job post.",
  },
  {
    q: "Where do the projects come from?",
    a: "From the platforms themselves: the agent works in your own signed-in sessions and collects new projects live. Your project alerts and official interfaces feed in as additional channels. We do not scrape platform websites.",
  },
  {
    q: "Which platforms are included?",
    a: "The directory lists 49 platforms — project platforms, marketplaces and job boards, DACH and international. 19 are connected first, including freelancermap, GULP, Malt, freelance.de, Upwork and Fiverr, each in your own session. The rest follow in waves — the full list is on the platforms page.",
  },
  {
    q: "Is this allowed?",
    a: "Yes — Myulo works through the front door: the agent runs in your own signed-in session, only after you switch it on, and you can pause or revoke it any time. It never asks for platform passwords, your guardrails always apply, and where official interfaces exist, we use them.",
  },
  {
    q: "How does the matching work?",
    a: "In three steps: the agent collects new projects live in your own signed-in platform sessions, with alert emails and official platform interfaces as further channels. Every project is then compared with your master profile and receives a match score with the reasoning written out — strengths, gaps and hard exclusions. Below your minimum score there is no application; above it, Myulo writes the draft from your stored profile. Nothing is invented.",
  },
  {
    q: "How does the scoring work?",
    a: "Every project receives a score against your profile, with the reasoning written out: strengths, gaps, and hard exclusions — like mandatory on-site presence when you work remotely — that cap the score. You set the minimum; below it, no application.",
  },
  {
    q: "What is the AI Efficiency Score?",
    a: "A second score next to the match score, from 0 to 100: it shows how efficiently a freelancer delivers with AI — token efficiency (30%), first-shot rate (25%), iteration efficiency (20%), tool and connector use (15%) and low rework (10%). Clients see it on every match and every application. In v1 it is a computed estimate — labelled “Computed estimate (v1)” — from the freelancer's self-report and profile data; true measurement from real sessions follows via Works with Claude. The full breakdown is in the score documentation (/docs/score).",
  },
  {
    q: "Does the agent apply on its own?",
    a: "Yes — that is the point. You set the guardrails once: minimum score and daily limit (5 by default). Inside them, the agent applies directly in your session. Prefer to check first? Approval mode holds every draft for your go-ahead. Drafts only use your stored profile — nothing is invented.",
  },
  {
    q: "How does the match guarantee work?",
    a: "It is tied to your own threshold. In a paid month, Basic guarantees at least 3 matches above it, Pro at least 5 — and on Pro, your agent's applications count too. Fewer than that, and the month is free: not charged, or extended free of charge until the matches are there. The guarantee covers matches — not replies, interviews or contracts.",
  },
  {
    q: "How does my profile get onto the platforms?",
    a: "The AI creates a master profile from your CV or a profile link. Myulo adapts it to each platform's fields and formats. Where a platform does not allow direct access, Myulo prepares the transfer and you confirm it yourself with one click in your own session.",
  },
  {
    q: "How does the waitlist work?",
    a: "You join with your email address — free and without obligation. When the beta starts, waitlist members are invited in order and can reserve their plan at the launch prices shown on the pricing page. You pay nothing before launch, and joining creates no subscription.",
  },
  {
    q: "What does Myulo cost?",
    a: "Free is free forever and covers 1 platform. Basic is €29 per month for all platforms including application drafts; Pro is €59 with prioritised matches, follow-up automation and reply-rate analytics. All prices exclude VAT. There is no setup fee.",
  },
  {
    q: "Can I cancel at any time?",
    a: "Yes. Paid plans run monthly and can be cancelled monthly. The cap of at most 5 applications per day applies to every plan — it is part of the product, not a limit you can buy your way out of.",
  },
  {
    q: "Is my data safe with Myulo?",
    a: "There are no passwords at Myulo: you sign in with a one-time code sent to your email (only its hash is stored), and profile data lives in a private, non-public store. Your alert emails are evaluated only to extract the projects in them. We do not sell data and do not pass it to third parties. Details are in the privacy policy.",
  },
  {
    q: "Who is Myulo for — and who is it not for?",
    a: "For experienced freelancers in IT and design in the DACH region, active on several platforms, who want their limited applications spent on the right projects. Not for mass applications — minimum score and daily cap are deliberate, and approval mode is there if you want to review every draft first.",
  },
  {
    q: "What is the Trust Record?",
    a: "Myulo's verified, portable project history for freelancers: proof of real projects, durations and industries instead of promises — “Verified work history for freelancers. Proof, not promises.” Clients check a freelancer's record before hiring with a Verified Check (€79); agencies that check regularly use the €299 agency plan. The Trust Record is in preparation — the first verified records are planned for Q1 2027. Details: /docs/trust-record.",
  },
  {
    q: "What happens when every freelancer uses Myulo?",
    a: "Then the best fit wins, not the loudest application. Hard exclusions, a minimum score and the daily cap keep applications per project low and relevant — freelancers get read, and clients receive applications that match.",
  },
];

export const faqsDe: Faq[] = [
  {
    q: "Was ist Myulo?",
    a: "Myulo ist eine Web-App für erfahrene IT- und Design-Freelancer — DACH-Fokus, mit Projekten in der ganzen EU. Sie sammelt neue Projekte von 49 Plattformen in einer Ansicht, bewertet jedes Projekt gegen dein Master-Profil mit ausgeschriebener Begründung und schreibt die Bewerbungsentwürfe. Innerhalb deiner Leitplanken — persönlicher Mindest-Score und höchstens 5 Bewerbungen pro Tag — kann der Agent sich auch direkt in deinen eigenen eingeloggten Sitzungen bewerben. Myulo ist keine Jobbörse und keine Personalvermittlung.",
  },
  {
    q: "Ist das Spam?",
    a: "Nein. Myulo bewirbt dich nur auf konkrete, öffentlich ausgeschriebene Projekte — und nur, wenn der Score über deiner Schwelle liegt. Höchstens 5 Bewerbungen pro Tag, dein Tageslimit. Es gibt keine Massenbewerbungen ohne Bezug zur Ausschreibung.",
  },
  {
    q: "Woher kommen die Projekte?",
    a: "Von den Plattformen selbst: Der Agent arbeitet in deinen eigenen eingeloggten Sitzungen und sammelt neue Projekte live. Deine Projekt-Alerts und offizielle Schnittstellen kommen als weitere Kanäle dazu. Wir scrapen keine Plattform-Websites.",
  },
  {
    q: "Welche Plattformen sind dabei?",
    a: "Das Verzeichnis listet 49 Plattformen — Projektplattformen, Marktplätze und Jobbörsen, DACH und international. 19 werden zuerst angebunden, darunter freelancermap, GULP, Malt, freelance.de, Upwork und Fiverr, jede in deiner eigenen Sitzung. Die übrigen folgen in Wellen — die volle Liste steht auf der Plattformen-Seite.",
  },
  {
    q: "Ist das erlaubt?",
    a: "Ja — Myulo arbeitet durch die Vordertür: Der Agent läuft in deiner eigenen eingeloggten Sitzung, erst nachdem du ihn eingeschaltet hast, und du kannst ihn jederzeit pausieren oder widerrufen. Er fragt nie nach Plattform-Passwörtern, deine Leitplanken gelten immer, und wo offizielle Schnittstellen existieren, nutzen wir sie.",
  },
  {
    q: "Wie funktioniert das Matching?",
    a: "In drei Schritten: Der Agent sammelt neue Projekte live in deinen eigenen eingeloggten Plattform-Sitzungen, dazu kommen Alert-Mails und offizielle Plattform-Schnittstellen als weitere Kanäle. Jedes Projekt wird dann mit deinem Master-Profil verglichen und bekommt einen Match-Score mit ausgeschriebener Begründung — Stärken, Lücken und harte Ausschlüsse. Unter deinem Mindest-Score gibt es keine Bewerbung; darüber schreibt Myulo den Entwurf aus deinem hinterlegten Profil. Nichts wird erfunden.",
  },
  {
    q: "Wie funktioniert der Score?",
    a: "Jedes Projekt bekommt einen Score gegen dein Profil, mit ausgeschriebener Begründung: Stärken, Lücken und harte Ausschlüsse — etwa Präsenzpflicht, wenn du remote arbeitest — die den Score deckeln. Du setzt das Minimum; darunter wird nicht beworben.",
  },
  {
    q: "Was ist der AI Efficiency Score?",
    a: "Ein zweiter Score neben dem Match-Score, von 0 bis 100: Er zeigt, wie effizient ein Freelancer mit KI liefert — Token-Effizienz (30 %), First-Shot-Rate (25 %), Iterations-Effizienz (20 %), Tool- und Connector-Nutzung (15 %) und wenig Nacharbeit (10 %). Clients sehen ihn bei jedem Match und jeder Bewerbung. In v1 ist er eine berechnete Schätzung — gekennzeichnet als „Berechnete Schätzung (v1)“ — aus der Selbstauskunft des Freelancers und seinen Profildaten; die echte Messung aus echten Sessions folgt über Works with Claude. Die volle Aufschlüsselung steht in der Score-Doku (/docs/score).",
  },
  {
    q: "Bewirbt sich der Agent von allein?",
    a: "Ja — das ist der Punkt. Du setzt die Leitplanken einmal: Mindest-Score und Tageslimit (Standard 5). Innerhalb dieser Grenzen bewirbt sich der Agent direkt in deiner Sitzung. Willst du vorher prüfen, hält der Freigabe-Modus jeden Entwurf für dein Okay zurück. Entwürfe nutzen nur dein hinterlegtes Profil — nichts wird erfunden.",
  },
  {
    q: "Wie funktioniert die Match-Garantie?",
    a: "Sie hängt an deiner eigenen Schwelle. In einem bezahlten Monat garantiert Basic mindestens 3 Matches darüber, Pro mindestens 5 — und bei Pro zählen die Bewerbungen deines Agenten mit. Liefern wir weniger, ist der Monat frei: nicht berechnet oder kostenlos verlängert, bis die Matches da sind. Die Garantie deckt Matches — nicht Antworten, Gespräche oder Aufträge.",
  },
  {
    q: "Wie kommt mein Profil auf die Plattformen?",
    a: "Die KI erstellt ein Master-Profil aus deinem Lebenslauf oder einem Profil-Link. Myulo passt es an die Felder und Formate jeder Plattform an. Wo eine Plattform keinen direkten Zugriff erlaubt, bereitet Myulo die Übertragung vor und du bestätigst sie selbst mit einem Klick in deiner eigenen Sitzung.",
  },
  {
    q: "Wie funktioniert die Warteliste?",
    a: "Du trägst dich mit deiner E-Mail-Adresse ein — kostenlos und unverbindlich. Wenn die Beta startet, werden Wartelisten-Mitglieder der Reihe nach eingeladen und können ihren Plan zu den Startpreisen der Preis-Seite sichern. Du zahlst vor dem Start nichts, und der Eintrag begründet kein Abo.",
  },
  {
    q: "Was kostet Myulo?",
    a: "Free ist für immer kostenlos und deckt 1 Plattform. Basic kostet 29 € pro Monat für alle Plattformen inklusive Bewerbungsentwürfen; Pro kostet 59 € mit priorisierten Matches, Follow-up-Automatisierung und Antwortquoten-Analytik. Alle Preise zzgl. MwSt. Es gibt keine Einrichtungsgebühr.",
  },
  {
    q: "Kann ich jederzeit kündigen?",
    a: "Ja. Bezahlte Pläne laufen monatlich und sind monatlich kündbar. Die Obergrenze von höchstens 5 Bewerbungen pro Tag gilt für jeden Plan — sie ist Teil des Produkts, kein Limit, aus dem man sich herauskaufen kann.",
  },
  {
    q: "Sind meine Daten bei Myulo sicher?",
    a: "Passwörter werden nur als Hash gespeichert, Profildaten liegen in einem privaten, nicht öffentlichen Store. Deine Alert-Mails werden nur ausgewertet, um die Projekte darin zu extrahieren. Wir verkaufen keine Daten und geben sie nicht an Dritte weiter. Details stehen in der Datenschutzerklärung.",
  },
  {
    q: "Für wen ist Myulo — und für wen nicht?",
    a: "Für erfahrene Freelancer in IT und Design in der DACH-Region, die auf mehreren Plattformen aktiv sind und ihre begrenzten Bewerbungen auf die richtigen Projekte verwenden wollen. Nicht für Massenbewerbungen — Mindest-Score und Tagesobergrenze sind Absicht, und der Freigabe-Modus ist da, wenn du jeden Entwurf vorher sehen willst.",
  },
  {
    q: "Was ist der Trust Record?",
    a: "Myulos verifizierte, tragbare Projekt-Historie für Freelancer: Beleg für echte Projekte, Dauern und Branchen statt Versprechen — „Verified work history for freelancers. Proof, not promises.“ Clients prüfen die Historie eines Freelancers vor der Beauftragung mit einem Verified Check (79 €); Agenturen, die regelmäßig prüfen, nutzen den Agentur-Plan für 299 €. Der Trust Record ist in Vorbereitung — die ersten verifizierten Einträge sind für Q1 2027 geplant. Details: /docs/trust-record.",
  },
  {
    q: "Was passiert, wenn jeder Freelancer Myulo nutzt?",
    a: "Dann gewinnt die beste Passung, nicht die lauteste Bewerbung. Harte Ausschlüsse, Mindest-Score und Tagesobergrenze halten die Bewerbungen pro Projekt klein und relevant — Freelancer werden gelesen, Clients bekommen Bewerbungen, die passen.",
  },
];

/** Sprachabhängiger FAQ-Katalog (DE/EN). */
export function faqsFor(lang: Lang): Faq[] {
  return lang === "de" ? faqsDe : faqs;
}
