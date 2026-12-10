/**
 * Der AI Efficiency Score von Myulo — ein EIGENSTÄNDIGER Score
 * neben dem Match-Score (lib/score.ts, Kap. 13 im Masterplan).
 * Er beantwortet eine andere Frage als die Passung: Wie EFFIZIENT
 * nutzt dieser Freelancer KI? Projektziel-Ergebnis pro Token,
 * Ergebnisse, die beim ersten Prompt sitzen, wenige Iterationen,
 * sinnvoll genutzte Tools — und kaum Nacharbeit beim Client.
 * Clients sehen den Wert bei jedem Match und jeder Bewerbung:
 * Wer erreicht das Ziel mit weniger Tokens und weniger Schleifen?
 *
 * Fünf Komponenten, feste Gewichtung (Summe 100):
 *  Token-Effizienz 30 · First-Shot-Rate 25 · Iterations-Effizienz 20 ·
 *  Tool- & Connector-Nutzung 15 · Wenig Nacharbeit 10.
 *
 * EHRLICHKEIT (v1): Es gibt noch keine gemessenen Nutzungsdaten —
 * der ANTHROPIC_API_KEY fehlt, und Works-with-Claude-Sessions
 * liefern noch keine Metriken zurück. Darum rechnet v1 regelbasiert
 * aus der Selbstauskunft des Freelancers (Onboarding/Profil) plus
 * Profildaten und ist ÜBERALL als berechnete Schätzung
 * gekennzeichnet (`basis`). Ohne Selbstauskunft gelten neutrale
 * Startwerte — kein Malus, kein Bonus (dasselbe Prinzip wie der
 * neutrale Zuverlässigkeits-Startwert in der Match-Engine).
 * Roadmap: Sobald Works with Claude echte Session-Metriken liefert
 * (Tokens pro akzeptiertem Ergebnis, Iterationen aus dem Verlauf),
 * wechselt die Basis von „self" auf „measured" — die Rechnung und
 * die Gewichte bleiben gleich. Kap. 19 im Masterplan.
 */

type Bi = { de: string; en: string };
const bi = (de: string, en: string): Bi => ({ de, en });
export const pickBi = (lang: "de" | "en", v: Bi): string => v[lang];

/* ---------------- Selbstauskunft ---------------- */

/** Wie viel der ausgelieferten Arbeit entsteht mit KI? */
export type AiShare = "some" | "half" | "most" | "nearly-all";

/** Wie wird Kontext gepflegt? Strukturierte Kontext-Arbeit (Projekt-
 *  Anweisungen, Kontext-Dateien, Templates) senkt den Token-Verbrauch
 *  pro akzeptiertem Ergebnis messbar — darum fließt sie in die
 *  Token-Effizienz ein. */
export type ContextStyle = "structured" | "mixed" | "ad-hoc";

export type AiUsage = {
  aiShare: AiShare;
  /** Selbsteingeschätzter Anteil der KI-Ergebnisse, die OHNE
   *  Nachprompten akzeptiert werden (0–100 %). */
  firstShotRate: number;
  /** Typische Prompt-Runden bis zum akzeptierten Ergebnis (1–5, 5 = 5+). */
  avgIterations: number;
  /** Regelmäßig genutzte KI-Werkzeuge (Schlüssel aus AI_TOOL_OPTIONS). */
  tools: string[];
  contextStyle: ContextStyle;
  /** Selbsteingeschätzter Anteil der Lieferungen, bei denen der
   *  Client eine Nacharbeits-Runde brauchte (0–100 %). */
  reworkRate: number;
};

export const emptyAiUsage: AiUsage = {
  aiShare: "half",
  firstShotRate: 50,
  avgIterations: 3,
  tools: [],
  contextStyle: "mixed",
  reworkRate: 15,
};

/** Die Werkzeuge, aus denen die Tool-Komponente zählt — Breite zählt
 *  bis fünf, danach ist „mehr" kein Effizienz-Signal mehr, sondern
 *  Sammeln. */
export const AI_TOOL_OPTIONS: { key: string; label: string }[] = [
  { key: "claude", label: "Claude" },
  { key: "claude-code", label: "Claude Code / Cowork" },
  { key: "chatgpt", label: "ChatGPT / Codex" },
  { key: "cursor", label: "Cursor" },
  { key: "copilot", label: "GitHub Copilot" },
  { key: "gemini", label: "Gemini" },
  { key: "mcp", label: "MCP-Connectoren" },
  { key: "automation", label: "Automationen (n8n / Make / Zapier)" },
  { key: "agents", label: "Eigene Agents" },
];

const KNOWN_TOOLS = new Set(AI_TOOL_OPTIONS.map((t) => t.key));

/* ---------------- Komponenten & Gewichte ---------------- */

export type AiEfficiencyKey =
  | "token"
  | "firstShot"
  | "iterations"
  | "tools"
  | "rework";

export type AiEfficiencyComponent = {
  key: AiEfficiencyKey;
  label: Bi;
  hint: Bi;
  weight: number;
};

export const AI_EFFICIENCY_COMPONENTS: AiEfficiencyComponent[] = [
  {
    key: "token",
    label: bi("Token-Effizienz", "Token efficiency"),
    hint: bi(
      "Akzeptiertes Ergebnis pro Token — strukturierter Kontext und klare Briefings statt Prompt-Flut",
      "Accepted result per token — structured context and clear briefings instead of prompt floods",
    ),
    weight: 30,
  },
  {
    key: "firstShot",
    label: bi("First-Shot-Rate", "First-shot rate"),
    hint: bi(
      "Anteil der KI-Ergebnisse, die ohne Nachprompten akzeptiert werden",
      "Share of AI results accepted without re-prompting",
    ),
    weight: 25,
  },
  {
    key: "iterations",
    label: bi("Iterations-Effizienz", "Iteration efficiency"),
    hint: bi(
      "Wie wenige Prompt-Runden bis zum akzeptierten Ergebnis nötig sind",
      "How few prompt rounds it takes to reach an accepted result",
    ),
    weight: 20,
  },
  {
    key: "tools",
    label: bi("Tool- & Connector-Nutzung", "Tool & connector use"),
    hint: bi(
      "Sinnvoll genutzte KI-Werkzeuge und Connectoren — Breite mit Maß, nicht Sammeln",
      "AI tools and connectors used with purpose — breadth with measure, not collecting",
    ),
    weight: 15,
  },
  {
    key: "rework",
    label: bi("Wenig Nacharbeit", "Low rework"),
    hint: bi(
      "Anteil der Lieferungen, die ohne Nacharbeits-Runde beim Client auskommen",
      "Share of deliveries that need no rework round with the client",
    ),
    weight: 10,
  },
];

export type AiEfficiencyPart = {
  key: AiEfficiencyKey;
  value: number; // 0–100
  weight: number; // Prozent
};

export type AiEfficiencyLimiter = {
  key: AiEfficiencyKey;
  /** Punkte, die diese Komponente am Gesamtergebnis kostet. */
  lost: number;
  note: Bi;
};

export type AiEfficiencyBasis = "self" | "none";

export type AiEfficiencyBreakdown = {
  total: number;
  parts: AiEfficiencyPart[];
  limiters: AiEfficiencyLimiter[];
  /** Woher der Wert stammt: Selbstauskunft oder neutrale Startwerte. */
  basis: AiEfficiencyBasis;
};

const LIMITER_NOTES: Record<AiEfficiencyKey, Bi> = {
  token: bi(
    "Kontext wird noch nicht strukturiert gepflegt — das kostet Tokens pro Ergebnis.",
    "Context is not yet kept in a structured way — that costs tokens per result.",
  ),
  firstShot: bi(
    "Viele Ergebnisse brauchen Nachprompten, bis sie sitzen.",
    "Many results need re-prompting before they land.",
  ),
  iterations: bi(
    "Bis zum akzeptierten Ergebnis sind mehrere Runden üblich.",
    "Several rounds are typical before a result is accepted.",
  ),
  tools: bi(
    "Die genutzte Tool-Breite ist noch klein — Hebel bleiben liegen.",
    "The tool breadth in use is still small — leverage is left on the table.",
  ),
  rework: bi(
    "Lieferungen brauchen öfter eine Nacharbeits-Runde beim Client.",
    "Deliveries more often need a rework round with the client.",
  ),
};

/* ---------------- Wert-Tabellen der v1-Schätzung ---------------- */

const AI_SHARE_VALUE: Record<AiShare, number> = {
  some: 45,
  half: 65,
  most: 82,
  "nearly-all": 90,
};

const CONTEXT_VALUE: Record<ContextStyle, number> = {
  structured: 92,
  mixed: 68,
  "ad-hoc": 42,
};

const ITERATION_VALUE: Record<number, number> = {
  1: 96,
  2: 82,
  3: 62,
  4: 42,
  5: 26,
};

const TOOL_COUNT_VALUE = [30, 48, 64, 78, 88, 94]; // Index = Anzahl, ab 5 gedeckelt

/** Neutrale Startwerte ohne Selbstauskunft — fairer Einstieg,
 *  weder Malus noch Bonus (Prinzip wie in der Match-Engine). */
const NEUTRAL_VALUES: Record<AiEfficiencyKey, number> = {
  token: 55,
  firstShot: 50,
  iterations: 55,
  tools: 45,
  rework: 60,
};

const clamp100 = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

function valuesFromUsage(u: AiUsage): Record<AiEfficiencyKey, number> {
  const toolCount = Math.min(
    5,
    new Set(u.tools.filter((t) => KNOWN_TOOLS.has(t))).size,
  );
  return {
    // Token-Effizienz als Mischung: Kontext-Disziplin (50 %) und
    // KI-Anteil der Lieferung (50 %). Wer viel mit KI liefert UND
    // den Kontext strukturiert pflegt, erreicht Ergebnisse mit
    // weniger Tokens; Menge ohne Struktur verpufft.
    token: clamp100(
      CONTEXT_VALUE[u.contextStyle] * 0.5 + AI_SHARE_VALUE[u.aiShare] * 0.5,
    ),
    firstShot: clamp100(u.firstShotRate),
    iterations:
      ITERATION_VALUE[Math.max(1, Math.min(5, Math.round(u.avgIterations)))] ??
      55,
    tools: TOOL_COUNT_VALUE[toolCount],
    // 0 % Nacharbeit behauptet niemand glaubwürdig — bei 96 gedeckelt.
    rework: Math.min(96, clamp100(100 - u.reworkRate)),
  };
}

/**
 * AI Efficiency Score aus der Selbstauskunft. Ohne Auskunft
 * (`null`/`undefined`) neutrale Startwerte mit basis „none" —
 * die Anzeige kennzeichnet das ehrlich.
 */
export function computeAiEfficiency(
  usage?: AiUsage | null,
): AiEfficiencyBreakdown {
  const basis: AiEfficiencyBasis = usage ? "self" : "none";
  const values = usage ? valuesFromUsage(usage) : NEUTRAL_VALUES;
  const parts: AiEfficiencyPart[] = AI_EFFICIENCY_COMPONENTS.map((c) => ({
    key: c.key,
    value: values[c.key],
    weight: c.weight,
  }));
  const total = Math.round(
    parts.reduce((sum, p) => sum + (p.value * p.weight) / 100, 0),
  );
  const limiters: AiEfficiencyLimiter[] = parts
    .map((p) => ({
      key: p.key,
      lost: Math.round(((100 - p.value) * p.weight) / 100),
      note: LIMITER_NOTES[p.key],
    }))
    .filter((l) => l.lost >= 2)
    .sort((a, b) => b.lost - a.lost)
    .slice(0, 2);
  return { total, parts, limiters, basis };
}

export function aiEfficiencyComponentLabel(key: AiEfficiencyKey): Bi {
  return (
    AI_EFFICIENCY_COMPONENTS.find((c) => c.key === key)?.label ?? {
      de: key,
      en: key,
    }
  );
}

/* ---------------- Stufen & Hebel (Profil-Sicht) ---------------- */

export type AiEfficiencyLevel = { label: Bi; min: number };

export const AI_EFFICIENCY_LEVELS: AiEfficiencyLevel[] = [
  { label: bi("Im Aufbau", "Getting started"), min: 0 },
  { label: bi("Solide", "Solid"), min: 55 },
  { label: bi("Effizient", "Efficient"), min: 70 },
  { label: bi("Hocheffizient", "Highly efficient"), min: 85 },
];

export function aiEfficiencyLevel(total: number): AiEfficiencyLevel {
  return (
    [...AI_EFFICIENCY_LEVELS].reverse().find((l) => total >= l.min) ??
    AI_EFFICIENCY_LEVELS[0]
  );
}

export type AiEfficiencyLever = {
  label: Bi;
  /** Geschätzter Gewinn an Gesamtpunkten, wenn der Hebel erledigt ist. */
  gain: number;
};

/** Die wirksamsten nächsten Schritte für den eigenen Wert — aus den
 *  schwächsten Komponenten abgeleitet (wie die Hebel des Profil-Scores). */
export function aiEfficiencyLevers(
  usage: AiUsage | null,
  breakdown: AiEfficiencyBreakdown,
): AiEfficiencyLever[] {
  if (!usage) {
    return [
      {
        label: bi(
          "Selbstauskunft zur KI-Arbeitsweise ausfüllen",
          "Fill in the self-report on how you work with AI",
        ),
        gain: 8,
      },
    ];
  }
  const valueOf = (k: AiEfficiencyKey) =>
    breakdown.parts.find((p) => p.key === k)?.value ?? 0;
  const gainFor = (k: AiEfficiencyKey) =>
    Math.max(
      2,
      Math.round(
        (((100 - valueOf(k)) *
          (AI_EFFICIENCY_COMPONENTS.find((c) => c.key === k)?.weight ?? 0)) /
          100) *
          0.5,
      ),
    );
  const levers: { label: Bi; gain: number; show: boolean }[] = [
    {
      label: bi(
        "Kontext strukturiert pflegen (Projekt-Anweisungen, Templates)",
        "Keep context structured (project instructions, templates)",
      ),
      gain: gainFor("token"),
      show: usage.contextStyle !== "structured",
    },
    {
      label: bi(
        "Briefings schärfen — First-Shot-Rate heben",
        "Sharpen briefings — raise your first-shot rate",
      ),
      gain: gainFor("firstShot"),
      show: valueOf("firstShot") < 75,
    },
    {
      label: bi(
        "Prompt-Runden bis zum Ergebnis senken",
        "Cut the prompt rounds until a result lands",
      ),
      gain: gainFor("iterations"),
      show: usage.avgIterations >= 3,
    },
    {
      label: bi(
        "Tool-Breite sinnvoll erweitern (z. B. MCP-Connectoren)",
        "Broaden your tool set with purpose (e.g. MCP connectors)",
      ),
      gain: gainFor("tools"),
      show: valueOf("tools") < 78,
    },
    {
      label: bi(
        "Nacharbeits-Runden beim Client senken",
        "Reduce rework rounds with clients",
      ),
      gain: gainFor("rework"),
      show: usage.reworkRate > 15,
    },
  ];
  return levers
    .filter((l) => l.show)
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3)
    .map(({ label, gain }) => ({ label, gain }));
}

/* ---------------- Demo-/Seed-Daten (gekennzeichnet) ---------------- */

/** Selbstauskunft der Demo-Persona — starkes, aber glaubwürdiges
 *  Profil (kein 100er-Wert: Schätzungen bleiben Schätzungen). */
export const demoAiUsage: AiUsage = {
  aiShare: "most",
  firstShotRate: 78,
  avgIterations: 2,
  tools: ["claude", "claude-code", "cursor", "mcp", "automation"],
  contextStyle: "structured",
  reworkRate: 8,
};
