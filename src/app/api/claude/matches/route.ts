import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/anthropic";
import { verifyApiToken } from "@/lib/api-tokens";
import { allJobs, directJobToMatch, loadMarketStore } from "@/lib/market";
import { demoMatches } from "@/lib/data";

export const runtime = "nodejs";

/**
 * Works with Claude (Kap. 11): eigene Matches lesen — reiner Lese-Zugriff
 * per persönlichem Token (Authorization: Bearer myulo_…). Es gibt über
 * diesen Kanal keine Aktionen; Budget-/Score-Leitplanken (Kap. 11.2)
 * gelten für spätere Aktions-Endpunkte ausnahmslos wie in der App.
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

  const store = await loadMarketStore();
  const marketMatches = allJobs(store)
    .filter((j) => j.status === "open")
    .map((j) => directJobToMatch(j, new Set()));
  const own =
    owner.email === "demo@myulo.de"
      ? [...demoMatches, ...marketMatches]
      : marketMatches;

  return NextResponse.json({
    ok: true,
    readOnly: true,
    matches: own.map((m) => ({
      id: m.id,
      title: m.title,
      company: m.company,
      platform: m.platform,
      score: m.breakdown?.total ?? m.score,
      category: m.category ?? null,
      meta: m.meta,
      status: m.status,
    })),
  });
}
