/**
 * Kategorie-System (Masterplan Kap. 15): Die Anbieter filtern ihre
 * Projekte über EIGENE Projektkategorien. Myulo bildet diese
 * Kategorien auf ein einheitliches Filterprofil ab — der Developer
 * sieht in seiner Liste nur Anfragen aus den Kategorien, die auf
 * sein Profil passen, gesteuert über dieselben Kategorien, die der
 * jeweilige Anbieter selbst nutzt (Mapping unten).
 */

import { bi, type Bi } from "./score";

export type CategoryKey =
  | "web"
  | "app"
  | "backend"
  | "design"
  | "data"
  | "devops"
  | "consulting"
  | "handwerk"
  | "umzug"
  | "reinigung"
  | "events"
  | "text";

export const CATEGORIES: { key: CategoryKey; label: Bi; keywords: string[] }[] = [
  {
    key: "web",
    label: bi("Webentwicklung", "Web development"),
    keywords: ["react", "next", "vue", "angular", "frontend", "css", "tailwind", "html", "javascript", "typescript", "web"],
  },
  {
    key: "app",
    label: bi("App-Entwicklung", "App development"),
    keywords: ["ios", "swift", "android", "kotlin", "flutter", "react native", "mobile"],
  },
  {
    key: "backend",
    label: bi("Backend & APIs", "Backend & APIs"),
    keywords: ["node", "java", "python", "backend", "api", "sql", "postgres", "go", "php", ".net"],
  },
  {
    key: "design",
    label: bi("Design & UX", "Design & UX"),
    keywords: ["design", "ux", "ui", "figma", "branding", "layout"],
  },
  {
    key: "data",
    label: bi("Data & KI", "Data & AI"),
    keywords: ["data", "ml", "ai", "ki", "machine learning", "analytics", "pandas"],
  },
  {
    key: "devops",
    label: bi("DevOps & Cloud", "DevOps & cloud"),
    keywords: ["devops", "aws", "azure", "kubernetes", "docker", "cloud", "ci/cd"],
  },
  {
    key: "consulting",
    label: bi("Beratung & Leitung", "Consulting & leadership"),
    keywords: ["consulting", "beratung", "product", "agile", "scrum", "management", "lead"],
  },
  {
    key: "handwerk",
    label: { de: "Handwerk", en: "Craft & trades" },
    keywords: [
      "handwerk", "elektriker", "electrician", "sanitär", "plumb",
      "heizung", "heating", "maler", "paint", "schreiner", "carpentr",
      "montage", "installation", "reparatur", "repair", "renovierung",
      "fliesen", "handwerker",
    ],
  },
  {
    key: "umzug",
    label: { de: "Umzug & Transport", en: "Moving & transport" },
    keywords: [
      "umzug", "umzugshelfer", "moving", "möbel", "furniture",
      "transport", "einpacken", "auspacken", "führerschein",
      "körperliche belastbarkeit",
    ],
  },
  {
    key: "reinigung",
    label: { de: "Reinigung", en: "Cleaning" },
    keywords: [
      "reinigung", "cleaning", "putzen", "büroreinigung",
      "office cleaning", "fensterreinigung", "haushaltshilfe",
      "grundreinigung",
    ],
  },
  {
    key: "events",
    label: { de: "Events & Service", en: "Events & hospitality" },
    keywords: [
      "event", "messe", "trade fair", "hostess", "messebetreuung",
      "servicekraft", "catering", "kellner", "waiter", "promotion",
      "empfang", "gastgeber",
    ],
  },
  {
    key: "text",
    label: { de: "Text & Übersetzung", en: "Text & translation" },
    keywords: [
      "übersetz", "translation", "translator", "dolmetsch", "texter",
      "copywrit", "lektorat", "proofreading", "redaktion", "fachtexte",
      "cat-tools",
    ],
  },
];

/** Kategorie aus einer Skill-Liste ableiten (meiste Treffer gewinnen). */
export function categoryForSkills(skills: string[]): CategoryKey {
  const text = skills.join(" ").toLowerCase();
  let best: CategoryKey = "web";
  let bestHits = -1;
  for (const cat of CATEGORIES) {
    const hits = cat.keywords.filter((k) => text.includes(k)).length;
    if (hits > bestHits) {
      bestHits = hits;
      best = cat.key;
    }
  }
  return best;
}

export function categoryLabel(key: CategoryKey): Bi {
  return CATEGORIES.find((c) => c.key === key)?.label ?? { de: key, en: key };
}

/**
 * Mapping: Projektkategorien der Anbieter → Myulo-Filterkategorien.
 * Das ist die Übersetzungsschicht, über die das Filterprofil des
 * Nutzers auf jeder Plattform dieselbe Wirkung hat.
 */
export const PROVIDER_CATEGORY_MAP: Record<string, Record<string, CategoryKey>> = {
  freelancermap: {
    "Web-Entwicklung": "web",
    "App-Entwicklung": "app",
    "Software-Entwicklung": "backend",
    "Design & Medien": "design",
    "Data Science & KI": "data",
    "Cloud & Infrastruktur": "devops",
    "Beratung & Management": "consulting",
  },
  GULP: {
    "Frontend-Entwicklung": "web",
    "Mobile Entwicklung": "app",
    "Backend-Entwicklung": "backend",
    "UX/UI Design": "design",
    "Data & Analytics": "data",
    "DevOps": "devops",
    "Projektleitung": "consulting",
  },
  Malt: {
    "Web development": "web",
    "Mobile development": "app",
    "Backend development": "backend",
    "Design & UX": "design",
    "Data & AI": "data",
    "Cloud & DevOps": "devops",
    "Consulting": "consulting",
  },
  "freelance.de": {
    "Webentwicklung": "web",
    "App-Entwicklung": "app",
    "Programmierung": "backend",
    "Webdesign": "design",
    "Data Science": "data",
    "IT-Infrastruktur": "devops",
    "Beratung": "consulting",
  },
  Upwork: {
    "Web Development": "web",
    "Mobile Development": "app",
    "Backend Development": "backend",
    "Design & Creative": "design",
    "Data Science & Analytics": "data",
    "DevOps & Cloud": "devops",
    "Consulting & Strategy": "consulting",
  },
  Fiverr: {
    "Websites": "web",
    "Mobile Apps": "app",
    "Software Development": "backend",
    "Logo & Brand Identity": "design",
    "Data": "data",
    "Cloud Services": "devops",
    "Business Consulting": "consulting",
  },
};
