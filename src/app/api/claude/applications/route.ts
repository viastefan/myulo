import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/anthropic";
import { verifyApiToken } from "@/lib/api-tokens";
import { allApplications, loadMarketStore } from "@/lib/market";

export const runtime = "nodejs";

/**
 * Works with Claude (Kap. 11): Status der eigenen Bewerbungen lesen —
 * reiner Lese-Zugriff per persönlichem Token, nur eigene Daten.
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
  const mine = allApplications(store).filter(
    (a) => a.freelancerEmail === owner.email,
  );
  return NextResponse.json({
    ok: true,
    readOnly: true,
    applications: mine.map((a) => ({
      id: a.id,
      jobTitle: a.jobTitle,
      company: a.company,
      status: a.status,
      createdAt: a.createdAt,
    })),
  });
}
