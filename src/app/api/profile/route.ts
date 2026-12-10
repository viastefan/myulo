import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  findUser,
  isBuiltInEmail,
  saveUser,
  verifySessionToken,
} from "@/lib/auth";
import {
  buildMasterProfile,
  loadMasterProfile,
  sanitizeRegistration,
  saveMasterProfile,
  toChatProfile,
  type MasterProfile,
} from "@/lib/profiles";

export const runtime = "nodejs";

/**
 * Master-Profil des eingeloggten Nutzers.
 * GET: lesen (für Entwürfe, Score-Anzeige, Profil-Seite).
 * POST: Registrierungs-Angaben speichern + Master-Profil daraus
 * erzeugen (regelbasiert, v1 — lib/profiles.ts). Der POST läuft
 * direkt nach der Code-Bestätigung der neuen Registrierung.
 */

export async function GET(req: Request) {
  if (!rateLimit("profile-get:" + clientIp(req), 60, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  const mp = await loadMasterProfile(user.email);
  if (!mp) return NextResponse.json({ ok: true, profile: null });
  return NextResponse.json({
    ok: true,
    profile: mp,
    chatProfile: toChatProfile(mp),
  });
}

export async function POST(req: Request) {
  if (!rateLimit("profile-post:" + clientIp(req), 10, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) {
    return NextResponse.json(
      { ok: false, error: "Not signed in." },
      { status: 401 },
    );
  }
  let payload: Record<string, unknown>;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const input = sanitizeRegistration(payload);
  if (!input) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Please add your name and at least one full sentence about what you can do.",
      },
      { status: 400 },
    );
  }

  const existing = await loadMasterProfile(user.email);
  const now = new Date().toISOString();
  const mp: MasterProfile = {
    ...input,
    email: user.email.trim().toLowerCase(),
    profile: { ...buildMasterProfile(input), name: input.name },
    generatedBy: "rules-v1",
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  try {
    await saveMasterProfile(mp);
  } catch {
    return NextResponse.json(
      { ok: false, error: "Your profile could not be saved right now." },
      { status: 503 },
    );
  }

  // Der Formular-Name schlägt den aus der E-Mail abgeleiteten
  // Konto-Namen (eingebaute Konten ausgenommen).
  if (!isBuiltInEmail(user.email)) {
    const stored = await findUser(user.email);
    if (stored && stored.name !== input.name) {
      await saveUser({ ...stored, name: input.name }).catch(() => undefined);
    }
  }

  return NextResponse.json({
    ok: true,
    profile: mp,
    chatProfile: toChatProfile(mp),
  });
}
