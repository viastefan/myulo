import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/anthropic";
import { verifyApiToken } from "@/lib/api-tokens";
import { allJobs, directJobToMatch, loadMarketStore } from "@/lib/market";
import { demoMatches, type Match } from "@/lib/data";

export const runtime = "nodejs";

/**
 * Works with Claude (Kap. 11): eigene Matches lesen — reiner Lese-Zugriff
 * per persönlichem Token (Authorization: Bearer myulo_…). Es gibt über
 * diesen Kanal keine Aktionen; Budget-/Score-Leitplanken (Kap. 11.2)
 * gelten für spätere Aktions-Endpunkte ausnahmslos wie in der App.
 *
 * Demo-Politik (wie im Dashboard): `matches` enthält AUSSCHLIESSLICH
 * echte Matches — offene Direkt-Jobs echter Clients (keine Seeds,
 * keine eigenen Postings). Seed-Jobs und die Demo-Matches des
 * Demo-Kontos stehen getrennt in `examples`; jedes Element trägt ein
 * `demo`-Feld (echte Matches `demo: false`, Beispiele `demo: true`),
 * damit kein Client sie versehentlich als echte Matches ausgibt.
 */
export async function GET(req: Request) {
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const owner = token ? await verifyApiToken(token) : null;
  if (!owner) {
    return NextResponse.json(
      { ok: false, error: "Invalid or missing API token." },
      { status: 401 },
    );
  }
  if (!rateLimit(`claude-api:${owner.id}`, 60, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Rate limit reached for this token." },
      { status: 429 },
    );
  }

  const email = owner.email.trim().toLowerCase();
  const store = await loadMarketStore();
  const openJobs = allJobs(store).filter(
    (j) => j.status === "open" && j.clientEmail !== email,
  );
  const serialize = (m: Match, demo: boolean) => ({
    id: m.id,
    title: m.title,
    company: m.company,
    platform: m.platform,
    score: m.breakdown?.total ?? m.score,
    category: m.category ?? null,
    meta: m.meta,
    status: m.status,
    demo,
  });

  // Echte Matches: nur echte Client-Postings (seed !== true).
  const matches = openJobs
    .filter((j) => !j.seed)
    .map((j) => serialize(directJobToMatch(j, new Set()), false));

  // Beispiele: Seed-Jobs — plus für das Demo-Konto die kuratierten
  // Demo-Matches. Immer getrennt und als Demo gekennzeichnet.
  const examples = openJobs
    .filter((j) => j.seed)
    .map((j) => serialize(directJobToMatch(j, new Set()), true));
  if (email === "demo@myulo.de") {
    examples.unshift(...demoMatches.map((m) => serialize(m, true)));
  }

  return NextResponse.json({
    ok: true,
    readOnly: true,
    matches,
    examples,
  });
}
