import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  allTeamRequests,
  createTeamRequest,
  loadMarketStore,
} from "@/lib/market";

export const runtime = "nodejs";

/**
 * Team-Anfragen (Masterplan Kap. 20.8, Phase 1): POST merkt eine
 * Team-Anfrage vor — als Client ein Vorhaben, als Freelancer das
 * Interesse als Mitwirkende:r. GET liefert die eigenen Vormerkungen.
 * Ehrlicher Stand: Status ist immer „Vorgemerkt" — es gibt noch keine
 * automatische Team-Zusammenstellung und keinen Team-Vorschlag.
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET(req: Request) {
  if (!rateLimit("team-requests-get:" + clientIp(req), 60, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  const store = await loadMarketStore();
  const mine = allTeamRequests(store).filter((t) => t.email === user.email);
  return NextResponse.json({ ok: true, teamRequests: mine });
}

export async function POST(req: Request) {
  if (!rateLimit("team-requests-post:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  let payload: {
    project?: string;
    teamSize?: number;
    roles?: string;
    start?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const kind = user.role === "client" ? "client" : "freelancer";
  const project = (payload.project ?? "").trim().slice(0, 2000);
  const roles = (payload.roles ?? "").trim().slice(0, 500);
  const start = (payload.start ?? "").trim().slice(0, 120);
  const teamSize =
    kind === "client"
      ? Math.min(6, Math.max(2, Math.round(Number(payload.teamSize) || 3)))
      : 0;

  if (kind === "client" && project.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please describe your project in a sentence or two." },
      { status: 400 },
    );
  }
  if (kind === "freelancer" && roles.length < 3) {
    return NextResponse.json(
      { ok: false, error: "Please name the roles or skills you'd contribute." },
      { status: 400 },
    );
  }

  const created = await createTeamRequest({
    kind,
    email: user.email,
    name: user.name ?? "",
    project,
    teamSize,
    roles,
    start,
  });
  return NextResponse.json({ ok: true, teamRequest: created });
}
