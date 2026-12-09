import { NextResponse } from "next/server";
import { rateLimit } from "./anthropic";
import { verifyApiToken } from "./api-tokens";

/**
 * Gemeinsame Token-Prüfung der Works-with-Claude-Endpunkte:
 * „Authorization: Bearer myulo_…“ → Besitzer oder 401. Rate-Limit pro
 * Token (Stufe B: 60 Lese-Zugriffe / 10 Min; Schreiben enger: 30).
 */
export async function authenticateToken(
  req: Request,
  kind: "read" | "write",
): Promise<
  | { owner: { email: string; id: string } }
  | { response: NextResponse }
> {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const owner = token ? await verifyApiToken(token) : null;
  if (!owner) {
    return {
      response: NextResponse.json(
        { ok: false, error: "Invalid or missing API token." },
        { status: 401 },
      ),
    };
  }
  const limit = kind === "write" ? 30 : 60;
  if (!rateLimit(`claude-api-${kind}:${owner.id}`, limit, 10 * 60_000)) {
    return {
      response: NextResponse.json(
        { ok: false, error: "Rate limit reached for this token." },
        { status: 429 },
      ),
    };
  }
  return { owner };
}
