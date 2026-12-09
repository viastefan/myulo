import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { SESSION_COOKIE, findUser, verifySessionToken } from "@/lib/auth";
import { listApiTokens } from "@/lib/api-tokens";
import { loadAlertStore } from "@/lib/alerts";
import { loadAgentSettings } from "@/lib/agent";
import { loadMarketStore } from "@/lib/market";

export const runtime = "nodejs";

/**
 * DSGVO-Datenexport (Auskunftsrecht): Alle serverseitig gespeicherten
 * Daten des eigenen Kontos als JSON-Download. Ein Passwort existiert
 * nicht (passwortloser Login per E-Mail-Code) — Token-Klartexte
 * existieren serverseitig ebenfalls nicht (nur Hashes), exportiert
 * werden ihre Metadaten.
 */
export async function GET(req: Request) {
  if (!rateLimit("account-export:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const session = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!session) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  const email = session.email.trim().toLowerCase();
  const user = await findUser(email);
  const [tokens, alerts, agent, market] = await Promise.all([
    listApiTokens(email),
    loadAlertStore(email),
    loadAgentSettings(email),
    loadMarketStore(),
  ]);
  const data = {
    exportedAt: new Date().toISOString(),
    account: user
      ? {
          name: user.name,
          email: user.email,
          role: user.role ?? "freelancer",
          createdAt: user.createdAt,
          emailVerifiedAt: user.emailVerifiedAt ?? null,
          password: "none — passwordless sign-in via one-time email code",
        }
      : { email, note: "Built-in account — no stored user record." },
    apiTokens: tokens,
    alerts: { consent: alerts.consent, matches: alerts.matches },
    agentSettings: agent,
    marketplace: {
      postedJobs: market.jobs.filter((j) => j.clientEmail === email),
      applications: market.applications.filter(
        (a) => a.freelancerEmail === email,
      ),
      requests: market.requests.filter(
        (r) => r.clientEmail === email || r.freelancerEmail === email,
      ),
    },
  };
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": 'attachment; filename="myulo-my-data.json"',
    },
  });
}
