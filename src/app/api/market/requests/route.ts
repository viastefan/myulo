import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import {
  allRequests,
  createClientRequest,
  loadMarketStore,
} from "@/lib/market";

export const runtime = "nodejs";

/**
 * Direkt-Anfragen aus dem Client-Chat (Stufe C): POST sendet eine
 * Anfrage an einen Freelancer (nur als eingeloggter Client), GET
 * liefert die Anfragen, die den eingeloggten Nutzer betreffen — als
 * Freelancer die eingehenden, als Client die eigenen gesendeten.
 * Duplikat-Schutz wie bei Bewerbungen: dieselbe Anfrage an dieselbe
 * Person zum selben Bedarf geht nur einmal raus.
 */

async function currentUser() {
  const cookieStore = await cookies();
  return verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export async function GET(req: Request) {
  if (!rateLimit("requests-get:" + clientIp(req), 60, 10 * 60_000)) {
    return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  const store = await loadMarketStore();
  const mine = allRequests(store).filter(
    (r) => r.freelancerEmail === user.email || r.clientEmail === user.email,
  );
  return NextResponse.json({ ok: true, requests: mine });
}

export async function POST(req: Request) {
  if (!rateLimit("requests-post:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const user = await currentUser();
  if (!user) {
    return NextResponse.json({ ok: false, error: "Not signed in." }, { status: 401 });
  }
  if (user.role !== "client") {
    return NextResponse.json(
      { ok: false, error: "Only clients can send direct requests." },
      { status: 403 },
    );
  }
  let payload: {
    freelancerEmail?: string;
    freelancerName?: string;
    need?: string;
    briefing?: boolean;
    category?: string;
    budgetMax?: number;
    start?: string;
  };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  const freelancerEmail = (payload.freelancerEmail ?? "").trim().toLowerCase();
  const need = (payload.need ?? "").trim().slice(0, 1000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(freelancerEmail) || need.length < 10) {
    return NextResponse.json(
      { ok: false, error: "Please describe your need and choose a freelancer." },
      { status: 400 },
    );
  }

  const store = await loadMarketStore();
  const duplicate = allRequests(store).some(
    (r) =>
      r.clientEmail === user.email &&
      r.freelancerEmail === freelancerEmail &&
      r.need === need,
  );
  if (duplicate) {
    return NextResponse.json(
      { ok: false, error: "You have already sent this request to this freelancer." },
      { status: 409 },
    );
  }

  const request = await createClientRequest({
    clientEmail: user.email,
    clientName: user.name,
    freelancerEmail,
    freelancerName: (payload.freelancerName ?? "").slice(0, 120),
    need,
    briefing: payload.briefing === true,
    category: (payload.category ?? "web").slice(0, 40),
    budgetMax: Math.min(Math.max(Number(payload.budgetMax) || 0, 0), 100000),
    start: (payload.start ?? "").slice(0, 60),
  });
  return NextResponse.json({ ok: true, request });
}
