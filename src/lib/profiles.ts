/**
 * Master-Profil (Registrierung, 10. Dez. 2026):
 * Die kurze Konto-Erstellung am Anfang — Name, Geburtsdatum und vier
 * Sätze („Wer ich bin", „Was ich mache", „Was ich kann", „Was ich
 * will") — wird serverseitig pro Nutzer gespeichert. Aus den Sätzen
 * entsteht das Master-Profil (AiProfile), mit dem Matches bewertet
 * und Bewerbungs-Entwürfe gebaut werden.
 *
 * Erzeugung in v1 REGELBASIERT (Wörterbuch + Muster), weil der
 * ANTHROPIC_API_KEY auf dem Server fehlt — ehrlich als „rules-v1"
 * gekennzeichnet statt KI vorzutäuschen (gleiches Muster wie der
 * regelbasierte Score in lib/alert-parse.ts und die „Berechnete
 * Schätzung (v1)" beim AI Efficiency Score). Sobald ein Key gesetzt
 * ist, kann dieselbe Strecke auf /api/profile-parse wechseln.
 *
 * Speicherweg wie bei Alerts/Agent: privater Vercel Blob, lokal
 * Temp-Datei.
 */

import { createHash } from "crypto";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import type { AiProfile } from "./ai";

export type RegistrationInput = {
  name: string;
  /** Geburtsdatum „YYYY-MM-DD" — darf leer sein (wird nie erfunden). */
  birthDate: string;
  /** „Wer ich bin" — ein Satz, Freitext. */
  whoAmI: string;
  /** „Was ich mache" — ein Satz, Freitext. */
  whatIDo: string;
  /** „Was ich kann" — ein Satz, Freitext. */
  whatICan: string;
  /** „Was ich will" — ein Satz, Freitext. */
  whatIWant: string;
};

export type MasterProfile = RegistrationInput & {
  email: string;
  /** Das abgeleitete, maschinenlesbare Master-Profil. */
  profile: AiProfile;
  /** Erzeugungs-Weg — ehrlich geführt, kein KI-Versprechen ohne Key. */
  generatedBy: "rules-v1" | "owner-seed";
  createdAt: string;
  updatedAt: string;
};

/* ---------------- Speicher ---------------- */

function storeKey(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return `profiles/${digest}.json`;
}

function tmpFile(email: string): string {
  const digest = createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
  return path.join(os.tmpdir(), `myulo-profiles-${digest}.json`);
}

function blobAvailable(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function loadMasterProfile(
  email: string,
): Promise<MasterProfile | null> {
  const normalized = email.trim().toLowerCase();
  try {
    if (blobAvailable()) {
      const { get } = await import("@vercel/blob");
      const result = await get(storeKey(normalized), {
        access: "private",
        useCache: false,
      });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      const text = await new Response(result.stream).text();
      return JSON.parse(text) as MasterProfile;
    }
    const text = await fs.readFile(tmpFile(normalized), "utf8");
    return JSON.parse(text) as MasterProfile;
  } catch {
    return null;
  }
}

export async function saveMasterProfile(mp: MasterProfile): Promise<void> {
  const body = JSON.stringify(mp, null, 2);
  if (blobAvailable()) {
    const { put } = await import("@vercel/blob");
    await put(storeKey(mp.email), body, {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.writeFile(tmpFile(mp.email), body, "utf8");
}

/** Master-Profil eines Kontos endgültig löschen (Konto-Löschung). */
export async function deleteMasterProfile(email: string): Promise<void> {
  const normalized = email.trim().toLowerCase();
  try {
    if (blobAvailable()) {
      const { del } = await import("@vercel/blob");
      await del(storeKey(normalized));
      return;
    }
    await fs.unlink(tmpFile(normalized));
  } catch {
    // Bereits weg — Zielzustand erreicht.
  }
}

/* ---------------- Regelbasierte Erzeugung (v1) ---------------- */

/** Skill-Wörterbuch: Anzeige-Name + Erkennungs-Muster (DE + EN).
 *  Bewusst eng: Nur was wörtlich in den Sätzen steht, wird ein Skill —
 *  nichts wird dazugedichtet (Stefans Grundprinzip bleibt: Der Satz
 *  des Nutzers ist die Quelle, keine starren Kategorien). */
const SKILL_DICTIONARY: { name: string; patterns: string[] }[] = [
  { name: "React", patterns: ["react"] },
  { name: "TypeScript", patterns: ["typescript"] },
  { name: "JavaScript", patterns: ["javascript"] },
  { name: "Next.js", patterns: ["next.js", "nextjs", "next js"] },
  { name: "Node.js", patterns: ["node.js", "nodejs", "node"] },
  { name: "Vue.js", patterns: ["vue.js", "vuejs", "vue"] },
  { name: "Angular", patterns: ["angular"] },
  { name: "Svelte", patterns: ["svelte"] },
  { name: "HTML", patterns: ["html"] },
  { name: "CSS", patterns: ["css"] },
  { name: "Tailwind CSS", patterns: ["tailwind"] },
  { name: "PHP", patterns: ["php"] },
  { name: "WordPress", patterns: ["wordpress"] },
  { name: "Shopify", patterns: ["shopify"] },
  { name: "WooCommerce", patterns: ["woocommerce"] },
  { name: "Python", patterns: ["python"] },
  { name: "Java", patterns: ["java"] },
  { name: "SQL", patterns: ["sql"] },
  { name: "PostgreSQL", patterns: ["postgres", "postgresql"] },
  { name: "MySQL", patterns: ["mysql"] },
  { name: "MongoDB", patterns: ["mongodb", "mongo"] },
  { name: "Figma", patterns: ["figma"] },
  { name: "UI Design", patterns: ["ui design", "ui-design", "ui/ux"] },
  { name: "UX Design", patterns: ["ux design", "ux-design"] },
  { name: "UI/Web design", patterns: ["webdesign", "web design"] },
  { name: "Web development", patterns: ["webentwicklung", "web development", "web-entwicklung"] },
  { name: "App development", patterns: ["app-entwicklung", "app entwicklung", "app development"] },
  { name: "iOS", patterns: ["ios"] },
  { name: "Android", patterns: ["android"] },
  { name: "Flutter", patterns: ["flutter"] },
  { name: "React Native", patterns: ["react native"] },
  { name: "Swift", patterns: ["swift"] },
  { name: "Kotlin", patterns: ["kotlin"] },
  { name: "Docker", patterns: ["docker"] },
  { name: "Kubernetes", patterns: ["kubernetes"] },
  { name: "AWS", patterns: ["aws", "amazon web services"] },
  { name: "Azure", patterns: ["azure"] },
  { name: "SEO", patterns: ["seo", "suchmaschinenoptimierung"] },
  { name: "Google Ads", patterns: ["google ads", "google adwords"] },
  { name: "Social Media Marketing", patterns: ["social media"] },
  { name: "Copywriting", patterns: ["copywriting", "werbetext"] },
  { name: "Content Writing", patterns: ["content writing", "texter", "redaktion"] },
  { name: "Translation", patterns: ["übersetz", "translat"] },
  { name: "Bookkeeping", patterns: ["buchhaltung", "bookkeeping"] },
  { name: "Sales", patterns: ["vertrieb", "sales", "verkauf"] },
  { name: "Customer Service", patterns: ["kundenservice", "customer service", "kundensupport"] },
  { name: "Data Analysis", patterns: ["datenanalyse", "data analysis", "datenbanken"] },
  { name: "Machine Learning", patterns: ["machine learning", "ki-modelle", "künstliche intelligenz"] },
  { name: "Video Editing", patterns: ["videoschnitt", "video editing", "videoproduktion"] },
  { name: "Graphic Design", patterns: ["grafikdesign", "graphic design"] },
  { name: "Logo Design", patterns: ["logo design", "logo-design", "logos"] },
  { name: "Photography", patterns: ["fotograf", "photograph"] },
  { name: "Cleaning", patterns: ["reinigung", "cleaning"] },
  { name: "Moving", patterns: ["umzug", "umzugs"] },
  { name: "Craft", patterns: ["handwerk"] },
  { name: "Consulting", patterns: ["beratung", "consulting"] },
  { name: "Project Management", patterns: ["projektmanagement", "project management", "projektleitung"] },
];

/** Skills aus beliebigem Text erkennen (dasselbe Wörterbuch) —
 *  genutzt für die Live-Job-Feeds (lib/live-jobs.ts), wo Plattformen
 *  wie RemoteOK keine strukturierten Skills liefern. */
export function extractSkillsFromText(text: string): string[] {
  const found: string[] = [];
  const seen = new Set<string>();
  for (const entry of SKILL_DICTIONARY) {
    if (seen.has(entry.name)) continue;
    if (entry.patterns.some((p) => containsPhrase(text, p))) {
      found.push(entry.name);
      seen.add(entry.name);
    }
  }
  return found;
}

function containsPhrase(text: string, phrase: string): boolean {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9äöüß+#])${escaped}([^a-z0-9äöüß+#]|$)`, "i").test(
    text,
  );
}

const INDUSTRY_PATTERNS: { name: string; patterns: string[] }[] = [
  { name: "FinTech", patterns: ["fintech", "bank", "payment", "finanz", "versicherung"] },
  { name: "E-Commerce", patterns: ["e-commerce", "ecommerce", "online-shop", "onlineshop", "shop", "handel"] },
  { name: "SaaS", patterns: ["saas", "software", "plattform", "platform", "cloud"] },
  { name: "Healthcare", patterns: ["gesundheit", "health", "therapie", "praxis", "pflege"] },
  { name: "Education", patterns: ["bildung", "education", "schule", "lernen"] },
  { name: "Logistics", patterns: ["logistik", "logistics", "transport", "spedition"] },
  { name: "Real Estate", patterns: ["immobilien", "real estate"] },
  { name: "Gastronomy", patterns: ["gastronomie", "restaurant", "café", "cafe"] },
];

/**
 * Aus den vier Sätzen das Master-Profil ableiten (regelbasiert, v1).
 * Jahre: nur aus ausdrücklichen Angaben („7 Jahre Erfahrung",
 * „seit 2019") — sonst null statt geraten.
 */
export function buildMasterProfile(input: RegistrationInput): AiProfile {
  const allText = [input.whoAmI, input.whatIDo, input.whatICan, input.whatIWant]
    .filter(Boolean)
    .join(" ");
  const canText = input.whatICan || allText;

  // Erfahrungsjahre (global, wenn ausdrücklich genannt).
  let years: number | null = null;
  const yearsMatch = allText.match(
    /(\d{1,2})\s*\+?\s*(?:jahre|jahren|years?|yrs?)\b/i,
  );
  if (yearsMatch) {
    const y = parseInt(yearsMatch[1], 10);
    if (y >= 0 && y <= 50) years = y;
  } else {
    const sinceMatch = allText.match(/\bseit\s+(?:[a-zäöüß]+\s+)?(20\d{2})\b/i);
    if (sinceMatch) {
      const y = new Date().getFullYear() - parseInt(sinceMatch[1], 10);
      if (y >= 0 && y <= 50) years = y;
    }
  }

  const skills: AiProfile["skills"] = [];
  const seen = new Set<string>();
  for (const entry of SKILL_DICTIONARY) {
    if (seen.has(entry.name)) continue;
    // Skills primär aus „Was ich kann", sonst aus allen Sätzen.
    const hit = entry.patterns.some(
      (p) => containsPhrase(canText, p) || containsPhrase(allText, p),
    );
    if (hit) {
      skills.push({ name: entry.name, years });
      seen.add(entry.name);
    }
  }

  // Tagessatz: „160 € Tagessatz", „160 €/Tag", „24 € pro Stunde" (× 8).
  let rateDay: number | null = null;
  const dayRate =
    allText.match(/(\d{2,4})\s*(?:€|eur)\s*(?:\/|pro|am|je)?\s*(?:tag|day)/i) ??
    allText.match(/tagessatz[^0-9]{0,16}(\d{2,4})/i) ??
    allText.match(/(\d{2,4})\s*(?:€|eur)\s*(?:tagessatz|am tag)/i);
  if (dayRate) {
    rateDay = parseInt(dayRate[1], 10);
  } else {
    const hourRate =
      allText.match(/(\d{2,3})\s*(?:€|eur|\$)\s*(?:\/|pro|je)?\s*(?:stunde|std\.?|hour|hr)/i) ??
      allText.match(/stundensatz[^0-9]{0,16}(\d{2,3})/i);
    if (hourRate) rateDay = parseInt(hourRate[1], 10) * 8;
  }

  // Arbeitsmodell.
  let remote = "";
  if (/hybrid/i.test(allText)) remote = "hybrid";
  else if (/vor ort|on-?site/i.test(allText)) remote = "onsite";
  else if (/remote|homeoffice|von zuhause|work from home/i.test(allText))
    remote = "remote";

  // Verfügbarkeit (Freitext, wie im Satz des Nutzers).
  let availability = "";
  const fromMatch = allText.match(
    /\bab\s+((?:[a-zäöüß]+\s+)?20\d{2}|sofort)\b/i,
  );
  if (fromMatch) {
    availability =
      fromMatch[1].toLowerCase() === "sofort"
        ? "now"
        : `from ${fromMatch[1]}`;
  } else if (/\bsofort\b|\bnow\b/i.test(allText)) {
    availability = "now";
  }

  // Ort: nur bei klarem Muster („aus X", „in X bei Y") — sonst leer.
  let location = "";
  const locMatch = allText.match(
    /\b(?:aus|in)\s+([A-ZÄÖÜ][\wäöüß-]+(?:\s+bei\s+[A-ZÄÖÜ][\wäöüß-]+)?)/,
  );
  const locStop = new Set(["Einem", "Einer", "Meinem", "Der", "Die", "Das", "Satz"]);
  if (locMatch && !locStop.has(locMatch[1].split(" ")[0])) {
    location = locMatch[1];
  }

  const industries: string[] = [];
  for (const ind of INDUSTRY_PATTERNS) {
    if (ind.patterns.some((p) => containsPhrase(allText, p))) {
      industries.push(ind.name);
    }
  }

  const contactMatch = allText.match(
    /(github\.com\/[\w-]+|[\w-]+\.(?:de|com|io)\/[\w/-]*)/i,
  );

  return {
    name: input.name,
    skills,
    rateDay,
    minRateDay: rateDay,
    location,
    remote,
    industries,
    availability,
    exclusions: [],
    contact: contactMatch ? contactMatch[1] : "",
  };
}

/** Formular-Profil (ChatProfile-Shape der Profil-Seite) aus dem
 *  Master-Profil — damit die bestehende Profil-Ansicht das
 *  Registrierungs-Ergebnis sofort zeigt (localStorage-Seed). */
export function toChatProfile(mp: MasterProfile): {
  skills: string;
  rate: string;
  start: string;
  remote: string;
  industries: string;
  exclusions: string;
} {
  const p = mp.profile;
  return {
    skills: p.skills.map((s) => s.name).join(", "),
    rate: p.rateDay ? String(p.rateDay) : "",
    start: p.availability,
    remote:
      p.remote === "remote"
        ? "Remote only"
        : p.remote === "hybrid"
          ? "Remote preferred, hybrid possible"
          : p.remote === "onsite"
            ? "On-site also possible"
            : "",
    industries: p.industries.join(", "),
    exclusions: (p.exclusions ?? []).join(", "),
  };
}

/** Eingaben der Registrierung prüfen + säubern (Server-Grenze). */
export function sanitizeRegistration(
  payload: Partial<RegistrationInput>,
): RegistrationInput | null {
  const clean = (v: unknown, max: number): string =>
    typeof v === "string" ? v.trim().slice(0, max) : "";
  const name = clean(payload.name, 80);
  if (name.length < 2) return null;
  const birthDate = clean(payload.birthDate, 10);
  if (birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return null;
  const whoAmI = clean(payload.whoAmI, 300);
  const whatIDo = clean(payload.whatIDo, 300);
  const whatICan = clean(payload.whatICan, 300);
  const whatIWant = clean(payload.whatIWant, 300);
  // Mindestens „Was ich kann" muss Substanz haben — sonst ist kein
  // Profil ableitbar und die Registrierung wäre eine leere Hülle.
  if (whatICan.length < 10) return null;
  return { name, birthDate, whoAmI, whatIDo, whatICan, whatIWant };
}
