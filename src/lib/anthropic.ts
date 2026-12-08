/**
 * Server-seitiger Anthropic-Zugang für die Myulo-KI-Routen.
 * Der Key kommt ausschließlich aus der Vercel-Env-Var ANTHROPIC_API_KEY
 * und steht niemals im Code oder Repo.
 */

export const MODEL_FAST = "claude-haiku-5-5"; // Profil-Parsing & Matching
export const MODEL_STRONG = "claude-sonnet-5-5"; // Bewerbungsentwürfe

export function getApiKey(): string | null {
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  return key ? key : null;
}

export class ClaudeError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

const NOT_CONFIGURED =
  "Die KI-Funktion ist noch nicht aktiv: Es fehlt der Anthropic-API-Key auf dem Server.";

/** Ruft Claude auf und gibt den reinen Antworttext zurück. */
export async function callClaude(opts: {
  model: string;
  system: string;
  user: string;
  maxTokens?: number;
  timeoutMs?: number;
}): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) throw new ClaudeError(NOT_CONFIGURED, 503);

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    opts.timeoutMs ?? 25_000,
  );

  let res: Response;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: opts.model,
        max_tokens: opts.maxTokens ?? 1024,
        // Extraktion/Scoring braucht kein Reasoning – ohne Thinking schneller & planbarer.
        thinking: { type: "disabled" },
        system: opts.system,
        messages: [{ role: "user", content: opts.user }],
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ClaudeError(
        "Claude hat nicht rechtzeitig geantwortet. Bitte versuch es noch einmal.",
        504,
      );
    }
    throw new ClaudeError(
      "Claude ist gerade nicht erreichbar. Bitte versuch es gleich noch einmal.",
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new ClaudeError(
        "Der hinterlegte Anthropic-API-Key wurde abgelehnt. Bitte Key auf dem Server prüfen.",
        502,
      );
    }
    if (res.status === 429) {
      throw new ClaudeError(
        "Zu viele Anfragen an Claude. Bitte warte einen Moment.",
        429,
      );
    }
    throw new ClaudeError(
      `Claude-Anfrage fehlgeschlagen (Status ${res.status}). Bitte später erneut versuchen.`,
    );
  }

  const data = (await res.json()) as {
    content?: Array<{ type: string; text?: string }>;
  };
  const text = (data.content ?? [])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("")
    .trim();
  if (!text) {
    throw new ClaudeError("Claude hat eine leere Antwort geliefert.");
  }
  return text;
}

/** Extrahiert ein JSON-Objekt aus einer Modellantwort (toleriert Code-Fences). */
export function extractJson<T>(text: string): T {
  const cleaned = text
    .replace(/```(?:json)?/gi, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new ClaudeError("Die KI-Antwort konnte nicht ausgewertet werden.");
  }
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    throw new ClaudeError("Die KI-Antwort konnte nicht ausgewertet werden.");
  }
}

/* ---------- Simples Rate-Limit pro IP (In-Memory, pro Instanz) ---------- */

const hits = new Map<string, number[]>();

export function rateLimit(
  ip: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= limit) {
    hits.set(ip, list);
    return false;
  }
  list.push(now);
  hits.set(ip, list);
  return true;
}

export function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}
