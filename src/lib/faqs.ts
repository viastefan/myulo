/**
 * Verbindlicher FAQ-Fragenkatalog für Startseite und /faq.
 * Antworten kurz, präzise und faktenbasiert — nur Aussagen, die das
 * Produkt an anderer Stelle der Website ebenfalls trifft.
 */
import type { Lang } from "@/lib/i18n";

export type Faq = { q: string; a: string };

export const faqs: Faq[] = [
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
    a: "The directory lists 48 platforms — project platforms, marketplaces and job boards in the DACH region and internationally. 19 are connected first, including freelancermap, GULP, Malt, freelance.de, Upwork and Fiverr — the agent works in your own session on each of them. The remaining platforms follow in waves; the full list is on the platforms page.",
  },
  {
    q: "Is this allowed?",
    a: "Yes, because Myulo works through the front door: the agent runs in your own signed-in session, only after you switch it on yourself, and you can pause or revoke it at any time. It never asks for your platform passwords, and your guardrails — minimum score and daily limit — always apply. Where official interfaces exist, we use them too.",
  },
  {
    q: "How does the scoring work?",
    a: "Every project receives a score against your profile, with the reasoning written out: matching strengths, gaps, and hard exclusions — for example a mandatory on-site presence when you work remotely — which cap the score. You set the minimum score; projects below it are not applied to.",
  },
  {
    q: "Does the agent apply on its own?",
    a: "Yes — that is the point. You set the guardrails once: minimum score, daily limit (5 by default). Inside them, the agent applies directly in your session. If you prefer to check first, switch to approval mode — then every draft waits for your go-ahead. Either way, a draft only uses the profile you stored; it never invents references or experience.",
  },
  {
    q: "How does the match guarantee work?",
    a: "It is tied to your own threshold — the minimum score you set for your agent. In a paid month, Basic guarantees at least 3 matches above that threshold, Pro at least 5, and on Pro the applications your agent sends count towards the number. If we deliver fewer, the month is free: it is not charged, or it extends free of charge until the matches are there. The guarantee covers matches above your threshold — not replies, interviews or contracts; those always depend on the client.",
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
    a: "Passwords are stored only as hashes, and profile data lives in a private, non-public store. Your alert emails are evaluated only to extract the projects in them. We do not sell data and do not pass it to third parties. Details are in the privacy policy.",
  },
  {
    q: "Who is Myulo for — and who is it not for?",
    a: "Myulo is for experienced freelancers in IT and design in the DACH region who are active on several platforms and want to spend their limited applications on the right projects. It is not built for mass applications — the minimum score and the daily cap are deliberate, and approval mode is there if you want to review every draft first.",
  },
  {
    q: "What happens when every freelancer uses Myulo?",
    a: "Then the best fit wins, not the loudest application. Hard exclusions, a minimum score and the daily cap keep the number of applications per project low and relevant. That protects the signal on both sides of the market: freelancers are read, and clients receive applications that match.",
  },
];

export const faqsDe: Faq[] = [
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
    a: "Das Verzeichnis listet 48 Plattformen — Projektplattformen, Marktplätze und Jobbörsen in der DACH-Region und international. 19 werden zuerst angebunden, darunter freelancermap, GULP, Malt, freelance.de, Upwork und Fiverr — der Agent arbeitet auf jeder in deiner eigenen Sitzung. Die übrigen folgen in Wellen; die volle Liste steht auf der Plattformen-Seite.",
  },
  {
    q: "Ist das erlaubt?",
    a: "Ja, weil Myulo durch die Vordertür arbeitet: Der Agent läuft in deiner eigenen eingeloggten Sitzung, erst nachdem du ihn selbst eingeschaltet hast, und du kannst ihn jederzeit pausieren oder widerrufen. Er fragt nie nach deinen Plattform-Passwörtern, und deine Leitplanken — Mindest-Score und Tageslimit — gelten immer. Wo offizielle Schnittstellen existieren, nutzen wir auch sie.",
  },
  {
    q: "Wie funktioniert der Score?",
    a: "Jedes Projekt bekommt einen Score gegen dein Profil, mit ausgeschriebener Begründung: passende Stärken, Lücken und harte Ausschlüsse — etwa Präsenzpflicht, wenn du remote arbeitest — die den Score deckeln. Du setzt den Mindest-Score; auf Projekte darunter wird nicht beworben.",
  },
  {
    q: "Bewirbt sich der Agent von allein?",
    a: "Ja — das ist der Punkt. Du setzt die Leitplanken einmal: Mindest-Score, Tageslimit (Standard 5). Innerhalb dieser Grenzen bewirbt sich der Agent direkt in deiner Sitzung. Willst du vorher prüfen, schalte in den Freigabe-Modus — dann wartet jeder Entwurf auf dein Okay. In beiden Fällen nutzt ein Entwurf nur das Profil, das du hinterlegt hast; er erfindet keine Referenzen oder Erfahrung.",
  },
  {
    q: "Wie funktioniert die Match-Garantie?",
    a: "Sie hängt an deiner eigenen Schwelle — dem Mindest-Score, den du für deinen Agenten setzt. In einem bezahlten Monat garantiert Basic mindestens 3 Matches über dieser Schwelle, Pro mindestens 5, und bei Pro zählen die Bewerbungen deines Agenten mit. Liefern wir weniger, ist der Monat frei: Er wird nicht berechnet oder verlängert sich kostenlos, bis die Matches da sind. Die Garantie deckt Matches über deiner Schwelle — nicht Antworten, Gespräche oder Aufträge; die hängen immer vom Client ab.",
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
    a: "Myulo ist für erfahrene Freelancer in IT und Design in der DACH-Region, die auf mehreren Plattformen aktiv sind und ihre begrenzten Bewerbungen auf die richtigen Projekte verwenden wollen. Es ist nicht für Massenbewerbungen gebaut — Mindest-Score und Tagesobergrenze sind Absicht, und der Freigabe-Modus ist da, wenn du jeden Entwurf vorher sehen willst.",
  },
  {
    q: "Was passiert, wenn jeder Freelancer Myulo nutzt?",
    a: "Dann gewinnt die beste Passung, nicht die lauteste Bewerbung. Harte Ausschlüsse, ein Mindest-Score und die Tagesobergrenze halten die Zahl der Bewerbungen pro Projekt klein und relevant. Das schützt das Signal auf beiden Marktseiten: Freelancer werden gelesen, und Clients erhalten Bewerbungen, die passen.",
  },
];

/** Sprachabhängiger FAQ-Katalog (DE/EN). */
export function faqsFor(lang: Lang): Faq[] {
  return lang === "de" ? faqsDe : faqs;
}
