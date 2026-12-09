/**
 * Alert-Parser (Phase 1, „Vordertür-Modell").
 *
 * Wertet den Text einer Plattform-Alert-Mail aus, die der Nutzer selbst
 * eingefügt hat (seine eigenen Alerts, mit seiner Einwilligung).
 * Kein Scraping, kein Plattform-Zugriff – reine Textauswertung.
 *
 * Der regelbasierte Score läuft über die zentrale Score-Engine
 * (lib/score.ts): sechs Komponenten mit fester Gewichtung, harte
 * Ausschlüsse deckeln auf max. 30. Er ist der verlässliche Fallback,
 * wenn die KI-Strecke nicht verfügbar ist.
 */

import type { AiProfile } from "./ai";
import { sampleProfile } from "./ai";
import { buildBreakdown, type ScoreBreakdown } from "./score";

export type ParsedAlert = {
  title: string;
  platform: string;
  company: string;
  /** Tagessatz in EUR, wenn erkennbar (Stundensatz × 8 umgerechnet). */
  rateDay: number | null;
  /** Anzeige des Satzes, z. B. „850 €/Tag" oder „95 €/Std.". */
  rateLabel: string;
  skills: string[];
  /** Anzeige des Starts, z. B. „Januar 2027" oder „sofort". */
  startLabel: string;
  /** Startdatum (Monatsgenauigkeit), wenn ableitbar. */
  startDate: string | null;
  /** true, wenn der Start vor der Profil-Verfügbarkeit liegt. */
  startBeforeAvailability: boolean;
  location: string;
  /** "remote" | "hybrid" | "onsite" | "" */
  remoteMode: "remote" | "hybrid" | "onsite" | "";
  durationLabel: string;
  link: string;
  /** true, wenn wesentliche Felder nicht erkannt wurden. */
  needsReview: boolean;
};

export type ScoredAlert = {
  score: number;
  reason: string;
  source: "rule-based" | "ki";
  /** Vollständiger Breakdown der zentralen Score-Engine (lib/score.ts). */
  breakdown?: ScoreBreakdown;
};

/* ---------------- Plattform-Erkennung ---------------- */

const PLATFORM_PATTERNS: Array<{ name: string; patterns: RegExp[] }> = [
  {
    name: "freelancermap",
    patterns: [/freelancermap/i],
  },
  { name: "GULP", patterns: [/\bgulp\b/i, /randstad professional/i] },
  { name: "Malt", patterns: [/\bmalt\b/i] },
  { name: "freelance.de", patterns: [/freelance\.de/i] },
  { name: "Upwork", patterns: [/upwork/i] },
  { name: "Fiverr", patterns: [/fiverr/i] },
  { name: "Hays", patterns: [/\bhays\b/i] },
  { name: "SOLCOM", patterns: [/solcom/i] },
  { name: "Etengo", patterns: [/etengo/i] },
  { name: "Westhouse", patterns: [/westhouse/i] },
  { name: "Computer Futures", patterns: [/computer futures/i] },
  { name: "SThree", patterns: [/sthree/i] },
  { name: "emagine", patterns: [/emagine/i] },
  { name: "Freelancer.com", patterns: [/freelancer\.com/i] },
  { name: "RemoteOK", patterns: [/remoteok/i, /remote ok/i] },
  { name: "LinkedIn", patterns: [/linkedin/i] },
  { name: "XING", patterns: [/\bxing\b/i] },
  { name: "Indeed", patterns: [/indeed/i] },
  { name: "StepStone", patterns: [/stepstone/i] },
];

function detectPlatform(text: string): string {
  for (const p of PLATFORM_PATTERNS) {
    if (p.patterns.some((re) => re.test(text))) return p.name;
  }
  return "";
}

/* ---------------- Skills ---------------- */

const SKILL_DICTIONARY: Array<{ name: string; aliases: string[] }> = [
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "Next.js", aliases: ["next.js", "nextjs", "next"] },
  { name: "TypeScript", aliases: ["typescript"] },
  { name: "JavaScript", aliases: ["javascript"] },
  { name: "Node.js", aliases: ["node.js", "nodejs", "node"] },
  { name: "Angular", aliases: ["angular"] },
  { name: "Vue.js", aliases: ["vue.js", "vuejs", "vue"] },
  { name: "Nuxt", aliases: ["nuxt"] },
  { name: "Svelte", aliases: ["svelte"] },
  { name: "HTML/CSS", aliases: ["html", "css", "html5", "css3"] },
  { name: "Tailwind CSS", aliases: ["tailwind"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "REST", aliases: ["rest", "rest-api", "rest api"] },
  { name: "Python", aliases: ["python"] },
  { name: "Java", aliases: ["java"] },
  { name: "Kotlin", aliases: ["kotlin"] },
  { name: "Swift", aliases: ["swift"] },
  { name: "PHP", aliases: ["php"] },
  { name: "C#/.NET", aliases: ["c#", ".net", "dotnet"] },
  { name: "Go", aliases: ["golang"] },
  { name: "SQL", aliases: ["sql", "mysql", "postgresql", "postgres"] },
  { name: "AWS", aliases: ["aws", "amazon web services"] },
  { name: "Azure", aliases: ["azure"] },
  { name: "Docker", aliases: ["docker"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "Figma", aliases: ["figma"] },
  { name: "UI-/Webdesign", aliases: ["ui-design", "ui design", "webdesign", "ux", "ui/ux", "ux-design"] },
  { name: "SAP", aliases: ["sap"] },
  { name: "WordPress", aliases: ["wordpress"] },
  { name: "Shopware", aliases: ["shopware"] },
  { name: "Magento", aliases: ["magento"] },
  { name: "Testing", aliases: ["jest", "cypress", "playwright", "testing"] },
  { name: "CI/CD", aliases: ["ci/cd", "cicd", "github actions", "gitlab ci"] },
  { name: "Agile/Scrum", aliases: ["scrum", "agile", "kanban"] },
];

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function detectSkills(text: string): string[] {
  const lower = ` ${text.toLowerCase()} `;
  const found: string[] = [];
  for (const skill of SKILL_DICTIONARY) {
    for (const alias of skill.aliases) {
      const re = new RegExp(
        `(?<![a-z0-9äöüß+#.])${escapeRegExp(alias)}(?![a-z0-9äöüß+#])`,
        "i",
      );
      if (re.test(lower)) {
        found.push(skill.name);
        break;
      }
    }
  }
  return found;
}

/* ---------------- Satz / Budget ---------------- */

function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/\s/g, "").replace(/\.(?=\d{3}\b)/g, "").replace(",", ".");
  const value = Number.parseFloat(cleaned);
  return Number.isFinite(value) ? value : null;
}

function detectRate(text: string): { rateDay: number | null; rateLabel: string } {
  const amount = "(\\d{1,3}(?:[.\\s]\\d{3})*(?:,\\d{1,2})?|\\d+(?:,\\d{1,2})?)";
  const patterns: Array<{ re: RegExp; unit: "day" | "hour" }> = [
    { re: new RegExp(`tagessatz[^\\d]{0,20}${amount}\\s*(?:€|eur)`, "i"), unit: "day" },
    { re: new RegExp(`${amount}\\s*(?:€|eur)\\s*(?:/|pro\\s*)?tag`, "i"), unit: "day" },
    { re: new RegExp(`stundensatz[^\\d]{0,20}${amount}\\s*(?:€|eur)`, "i"), unit: "hour" },
    { re: new RegExp(`${amount}\\s*(?:€|eur)\\s*(?:/|pro\\s*)?(?:stunde|std\\.?|h\\b)`, "i"), unit: "hour" },
    { re: new RegExp(`budget[^\\d]{0,20}${amount}\\s*(?:€|eur)`, "i"), unit: "day" },
    { re: new RegExp(`bis zu\\s*${amount}\\s*(?:€|eur)`, "i"), unit: "day" },
  ];
  for (const { re, unit } of patterns) {
    const m = text.match(re);
    if (m) {
      const value = parseAmount(m[1]);
      if (value && value > 0) {
        if (unit === "hour") {
          return {
            rateDay: Math.round(value * 8),
            rateLabel: `${m[1].trim()} €/hr`,
          };
        }
        return { rateDay: Math.round(value), rateLabel: `${m[1].trim()} €/day` };
      }
    }
  }
  return { rateDay: null, rateLabel: "" };
}

/* ---------------- Start / Timing ---------------- */

const MONTHS: Record<string, number> = {
  januar: 1, februar: 2, märz: 3, maerz: 3, april: 4, mai: 5, juni: 6,
  juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12,
  january: 1, february: 2, march: 3, may: 5, june: 6, july: 7,
  october: 10, december: 12,
};

function parseAvailability(profile: AiProfile): Date | null {
  const text = (profile.availability || "").toLowerCase();
  const m = text.match(/(\p{L}+)\s+(\d{4})/u);
  if (m && MONTHS[m[1]]) {
    return new Date(Number(m[2]), MONTHS[m[1]] - 1, 1);
  }
  if (/sofort|ab sofort/.test(text)) return new Date();
  return null;
}

function detectStart(
  text: string,
  profile: AiProfile,
): { startLabel: string; startDate: string | null; startBeforeAvailability: boolean } {
  const lower = text.toLowerCase();
  let startDate: Date | null = null;
  let startLabel = "";

  const dateMatch = lower.match(
    /(?:start|projektstart|beginn|ab dem|ab)\s*:?\s*(\d{1,2})\.(\d{1,2})\.(\d{4})/,
  );
  const monthMatch = lower.match(
    new RegExp(
      `(?:start|projektstart|beginn|ab)\\s*:?\\s*(?:\\d{1,2}\\.\\s*)?(${Object.keys(MONTHS).join("|")})\\s+(\\d{4})`,
    ),
  );

  if (dateMatch) {
    startDate = new Date(
      Number(dateMatch[3]),
      Number(dateMatch[2]) - 1,
      Number(dateMatch[1]),
    );
    startLabel = `${dateMatch[1]}.${dateMatch[2]}.${dateMatch[3]}`;
  } else if (monthMatch) {
    startDate = new Date(Number(monthMatch[2]), MONTHS[monthMatch[1]] - 1, 1);
    const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
    startLabel = `${EN_MONTHS[MONTHS[monthMatch[1]] - 1]} ${monthMatch[2]}`;
  } else if (/ab sofort|start:\s*sofort|sofortiger start|asap/.test(lower)) {
    startDate = new Date();
    startLabel = "now";
  }

  const availability = parseAvailability(profile);
  const startBeforeAvailability =
    startDate !== null &&
    availability !== null &&
    startDate.getTime() < availability.getTime() &&
    startLabel !== "sofort";

  return {
    startLabel,
    startDate: startDate ? startDate.toISOString() : null,
    startBeforeAvailability,
  };
}

/* ---------------- Ort / Remote / Laufzeit ---------------- */

function detectRemote(text: string): {
  remoteMode: ParsedAlert["remoteMode"];
  location: string;
} {
  const lower = text.toLowerCase();
  let remoteMode: ParsedAlert["remoteMode"] = "";
  if (/100\s*%\s*remote|vollständig remote|komplett remote|ausschließlich remote/.test(lower)) {
    remoteMode = "remote";
  } else if (/hybrid/.test(lower)) {
    remoteMode = "hybrid";
  } else if (/\bremote\b/.test(lower)) {
    remoteMode = "remote";
  } else if (/vor ort|präsenz|onsite|on-site/.test(lower)) {
    remoteMode = "onsite";
  }

  let location = "";
  const locMatch = text.match(
    /(?:einsatzort|standort|arbeitsort|ort)\s*:[ \t]*([A-ZÄÖÜ][a-zäöüß]+(?:[ \t][A-ZÄÖÜ][a-zäöüß]+)?)/,
  );
  if (locMatch) {
    location = locMatch[1].trim();
  } else if (remoteMode === "onsite" || remoteMode === "hybrid") {
    const inMatch = text.match(
      /(?:vor ort in|hybrid in|präsenz in)\s+([A-ZÄÖÜ][a-zäöüß]+)/i,
    );
    if (inMatch) location = inMatch[1].trim();
  }
  return { remoteMode, location };
}

function detectDuration(text: string): string {
  const m = text.match(
    /(?:laufzeit|dauer|für)\s*:?\s*(etwa\s*)?(\d{1,2})\s*(monate?|wochen?)/i,
  );
  if (m) return `${m[2]} ${m[3]}`;
  const m2 = text.match(/(\d{1,2})\s*(monate?|wochen?)\s*(?:mit|lauzeit|dauer)/i);
  if (m2) return `${m2[1]} ${m2[2]}`;
  const mEn = text.match(
    /(?:duration|length)\s*:?\s*(\d{1,2})\s*(months?|weeks?)/i,
  );
  if (mEn) return `${mEn[1]} ${mEn[2]}`;
  return "";
}

/* ---------------- Titel / Firma / Link ---------------- */

const GREETING_START =
  /^(hallo|guten tag|guten morgen|sehr geehrte|liebe[rs]?|dear|hi\b|hey\b|ihr |ihre |diese |diesen |wenn |um die|wir freuen|vielen dank|freundliche|mit freundlichen)/i;

function detectTitle(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const labeled = text.match(
    /(?:projekttitel|projekt|position|rolle|jobtitel|titel)\s*[:–-]\s*(.{8,120})/i,
  );
  if (labeled) {
    const t = labeled[1].trim().replace(/\s+/g, " ");
    if (t.length >= 8) return t;
  }

  const mwLine = lines.find(
    (l) => /\(m\/w\/d\)|\(w\/m\/d\)|\(all genders\)|\(m\/f\/d\)/.test(l) && l.length <= 130,
  );
  if (mwLine) return mwLine.replace(/\s+/g, " ");

  const gesucht = text.match(/gesucht:?\s*(.{8,120})/i);
  if (gesucht) return gesucht[1].trim().replace(/\s+/g, " ");

  const candidate = lines.find(
    (l) =>
      l.length >= 15 &&
      l.length <= 120 &&
      !GREETING_START.test(l) &&
      !/https?:\/\//.test(l) &&
      !/@/.test(l) &&
      !l.endsWith(":") &&
      !/alert|abbestellen|unsubscribe|newsletter|matching your profile|neue projekte für|ihr suchprofil|a new project|new mission/i.test(l),
  );
  return candidate ? candidate.replace(/\s+/g, " ") : "";
}

function detectCompany(text: string): string {
  const m =
    text.match(/(?:kunde|unternehmen|auftraggeber|firma)\s*:\s*(.{2,60})/i) ||
    text.match(/für (?:die|das|den) ([A-ZÄÖÜ][\wäöüß&.\- ]{2,40}?(?:GmbH|AG|SE|KG|Gruppe|Group))/);
  return m ? m[1].trim().replace(/\s+/g, " ") : "";
}

function detectLink(text: string, platform: string): string {
  const urls = text.match(/https?:\/\/[^\s<>"')\]]+/g) ?? [];
  if (urls.length === 0) return "";
  const clean = (u: string) => u.replace(/[.,;]+$/, "");
  const platformUrl = urls.find((u) =>
    platform && u.toLowerCase().includes(platform.toLowerCase().replace(/\s/g, "")),
  );
  if (platformUrl) return clean(platformUrl);
  const projectUrl = urls.find((u) => /projekt|project|job|ausschreibung/i.test(u));
  const fallback = projectUrl ?? urls[0];
  return fallback ? clean(fallback) : "";
}

/* ---------------- Parser-Hauptfunktion ---------------- */

export function parseAlertEmail(
  rawText: string,
  profile: AiProfile = sampleProfile,
): ParsedAlert {
  const text = rawText.replace(/\r\n/g, "\n").trim();
  const platform = detectPlatform(text);
  const title = detectTitle(text);
  const { rateDay, rateLabel } = detectRate(text);
  const skills = detectSkills(text);
  const start = detectStart(text, profile);
  const { remoteMode, location } = detectRemote(text);
  const durationLabel = detectDuration(text);
  const company = detectCompany(text);
  const link = detectLink(text, platform);

  const needsReview =
    title === "" || (skills.length === 0 && rateDay === null && !platform);

  return {
    title,
    platform,
    company,
    rateDay,
    rateLabel,
    skills,
    startLabel: start.startLabel,
    startDate: start.startDate,
    startBeforeAvailability: start.startBeforeAvailability,
    location,
    remoteMode,
    durationLabel,
    link,
    needsReview,
  };
}

/* ---------------- Regelbasierter Score ---------------- */

const INDUSTRY_KEYWORDS: Record<string, string[]> = {
  FinTech: ["fintech", "bank", "payment", "zahlung", "kyc", "versicherung", "finance", "finanz"],
  "E-Commerce": ["e-commerce", "ecommerce", "shop", "handel", "retail", "commerce"],
  SaaS: ["saas", "plattform", "platform", "cloud", "software"],
};

function normalizeSkillName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.js$/, "")
    .replace(/[^a-z0-9+#]/g, "");
}

export function scoreAlertRuleBased(
  parsed: ParsedAlert,
  jobText: string,
  profile: AiProfile = sampleProfile,
): ScoredAlert {
  const profileSkills = new Set(
    profile.skills.map((s) => normalizeSkillName(s.name)),
  );
  // Profil-Synonyme großzügig abgleichen (z. B. „UI-/Webdesign" ↔ „Webdesign").
  const profileTokens = new Set<string>();
  for (const s of profile.skills) {
    for (const part of s.name.toLowerCase().split(/[\s/\-]+/)) {
      if (part) profileTokens.add(part.replace(/[^a-z0-9+#]/g, ""));
    }
  }

  const matchedSkills = parsed.skills.filter((skill) => {
    const norm = normalizeSkillName(skill);
    if (profileSkills.has(norm)) return true;
    return skill
      .toLowerCase()
      .split(/[\s/\-]+/)
      .some((part) => profileTokens.has(part.replace(/[^a-z0-9+#]/g, "")));
  });

  // Komponenten-Werte 0–100 für die zentrale Engine (lib/score.ts).
  const skillsValue =
    parsed.skills.length === 0
      ? 35
      : Math.round((matchedSkills.length / parsed.skills.length) * 100);

  const minRate = profile.minRateDay ?? profile.rateDay ?? null;
  let rateCapped = false;
  let budgetValue: number;
  if (parsed.rateDay === null) {
    budgetValue = 48;
  } else if (minRate !== null && parsed.rateDay < minRate) {
    budgetValue = 16;
    rateCapped = true;
  } else {
    budgetValue = 100;
  }

  const availabilityValue = parsed.startBeforeAvailability
    ? 20
    : parsed.startLabel
      ? 100
      : 60;

  // Branche wirkt als Erfahrungs-/Historie-Signal (Trust-Komponente).
  const lowerJob = jobText.toLowerCase();
  let industryHit = false;
  for (const industry of profile.industries) {
    const keywords = INDUSTRY_KEYWORDS[industry] ?? [industry.toLowerCase()];
    if (keywords.some((k) => lowerJob.includes(k))) {
      industryHit = true;
      break;
    }
  }
  const trustValue = industryHit ? 90 : 55;

  // Harte Ausschlüsse → Deckel 30 (wie in /api/match).
  const caps: string[] = [];
  if (profile.remote === "remote" && parsed.remoteMode === "onsite") {
    caps.push(
      "On-site presence required — you stored “remote only”.",
    );
  }
  if (parsed.startBeforeAvailability) {
    caps.push(
      `The project starts before your availability (${profile.availability}).`,
    );
  }
  if (rateCapped) {
    caps.push(
      `The offered rate is below your minimum day rate of €${minRate}.`,
    );
  }
  // Gesamtergebnis über die Engine; harte Ausschlüsse deckeln auf 30.
  // Die Teilwerte bleiben ungedeckelt sichtbar — die Balken zeigen,
  // welche Komponente einen schwachen Score verursacht.
  const breakdown = buildBreakdown(
    {
      skills: skillsValue,
      trust: trustValue,
      availability: availabilityValue,
      budget: budgetValue,
      reliability: 75, // neutraler Basiswert — Verhaltensdaten entstehen erst über Zeit
      locale:
        parsed.remoteMode === "remote"
          ? 92
          : parsed.remoteMode === "hybrid"
            ? 70
            : parsed.remoteMode === "onsite"
              ? 45
              : 70,
    },
    { cap: caps.length > 0 ? 30 : undefined },
  );
  const score = breakdown.total;

  // Begründung (Deutsch, aus den stärksten Signalen gebaut).
  const strengths: string[] = [];
  if (matchedSkills.length > 0) {
    strengths.push(
      `Skills match (${matchedSkills.slice(0, 4).join(", ")})`,
    );
  } else if (parsed.skills.length > 0) {
    strengths.push("Skill overlap is low");
  }
  if (parsed.remoteMode === "remote") strengths.push("100% remote");
  if (parsed.remoteMode === "hybrid") {
    strengths.push("Hybrid model — you stored “remote only”");
  }
  if (parsed.rateDay !== null && !rateCapped) {
    strengths.push(
      `Rate of ${parsed.rateLabel} is above your day rate`,
    );
  }
  if (parsed.startLabel && !parsed.startBeforeAvailability) {
    strengths.push(`Start ${parsed.startLabel} fits your availability`);
  }

  let reason: string;
  if (caps.length > 0) {
    reason = `Hard exclusion: ${caps[0]} Score therefore capped at 30.`;
  } else if (strengths.length > 0) {
    reason = `${strengths.slice(0, 3).join(". ")}.`;
  } else {
    reason =
      "Few concrete signals in the alert email — the score is based on partial information, please check the job post.";
  }

  return { score, reason, source: "rule-based", breakdown };
}

/** Baut die Meta-Zeile einer Match-Karte aus den Parser-Feldern. */
export function buildMeta(parsed: ParsedAlert): string {
  const parts: string[] = [];
  if (parsed.remoteMode === "remote") parts.push("Remote");
  else if (parsed.remoteMode === "hybrid") {
    parts.push(parsed.location ? `Hybrid ${parsed.location}` : "Hybrid");
  } else if (parsed.remoteMode === "onsite") {
    parts.push(parsed.location ? `On-site ${parsed.location}` : "On-site");
  } else if (parsed.location) parts.push(parsed.location);
  if (parsed.startLabel) parts.push(`Starts ${parsed.startLabel}`);
  if (parsed.durationLabel) parts.push(parsed.durationLabel);
  return parts.join(" · ");
}
