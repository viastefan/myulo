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
  "The AI features are not active yet: the Anthropic API key is missing on the server.";

/** Ruft Claude auf und gibt den reinen Antworttext zurück.
 *  Entweder ein einzelner User-Turn (`user`) oder ein mehrstufiger
 *  Verlauf (`messages`, z. B. der App-Chat) — `messages` gewinnt. */
export async function callClaude(opts: {
  model: string;
  system: string;
  user?: string;
  messages?: Array<{ role: "user" | "assistant"; content: string }>;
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
        messages:
          opts.messages && opts.messages.length > 0
            ? opts.messages
            : [{ role: "user", content: opts.user ?? "" }],
      }),
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new ClaudeError(
        "Claude did not respond in time. Please try again.",
        504,
      );
    }
    throw new ClaudeError(
      "Claude is not reachable right now. Please try again in a moment.",
    );
  } finally {
    clearTimeout(timeout);
  }

  if (!res.ok) {
    if (res.status === 401 || res.status === 403) {
      throw new ClaudeError(
        "The stored Anthropic API key was rejected. Please check the key on the server.",
        502,
      );
    }
    if (res.status === 429) {
      throw new ClaudeError(
        "Too many requests to Claude. Please wait a moment.",
        429,
      );
    }
    throw new ClaudeError(
      `Claude request failed (status ${res.status}). Please try again later.`,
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
