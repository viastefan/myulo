import { NextResponse } from "next/server";
import { authenticateToken } from "@/lib/claude-auth";
import { loadAgentSettings } from "@/lib/agent";
import { findUser, DEMO_USER } from "@/lib/auth";
import {
  createDraft,
  defaultDraftMessage,
  listDrafts,
  sendsToday,
  type AssistantDraft,
} from "@/lib/claude-actions";
import {
  allApplications,
  allJobs,
  directJobToMatch,
  loadMarketStore,
} from "@/lib/market";
import { demoMatches } from "@/lib/data";

export const runtime = "nodejs";

/**
 * Works with Claude — Stufe D (Kap. 11.1): Bewerbungs-Entwürfe über
 * den Assistenten erstellen und eigene Entwürfe lesen.
 *
 * POST { matchId, message? } → Entwurf. matchId ist dieselbe ID wie
 * in GET /api/claude/matches („direct-<jobId>" für Direkt-Jobs oder
 * die Match-ID). Der Score wird serverseitig aus der Match-Quelle
 * übernommen — nie aus dem Request. Im Freigabe-Modus startet der
 * Entwurf unapproved; im Auto-Modus gilt die stehende Freigabe aus
 * den Agent-Einstellungen (approvedVia „auto-mode").
 */

function publicDraft(d: AssistantDraft) {
  return {
    id: d.id,
    kind: d.kind,
    jobId: d.jobId,
    jobTitle: d.jobTitle,
    company: d.company,
    platform: d.platform,
    score: d.score,
    message: d.message,
    status: d.status,
    approved: d.approved,
    approvedVia: d.approvedVia,
    createdAt: d.createdAt,
    sentAt: d.sentAt,
    sentVia: d.sentVia,
  };
}

export async function GET(req: Request) {
  const auth = await authenticateToken(req, "read");
  if ("response" in auth) return auth.response;
  const { owner } = auth;

  const [drafts, settings, store] = await Promise.all([
    listDrafts(owner.email),
    loadAgentSettings(owner.email),
    loadMarketStore(),
  ]);
  return NextResponse.json({
    ok: true,
    guardrails: {
      minScore: settings.minScore,
      dailyLimit: settings.dailyLimit,
      mode: settings.mode,
      sendsToday: await sendsToday(owner.email, store),
    },
    drafts: drafts.map(publicDraft),
  });
}

export async function POST(req: Request) {
  const auth = await authenticateToken(req, "write");
  if ("response" in auth) return auth.response;
  const { owner } = auth;

  let payload: { matchId?: string; message?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }
  const matchId =
    typeof payload.matchId === "string" ? payload.matchId.trim() : "";
  if (!matchId || matchId.length > 120) {
    return NextResponse.json(
      { ok: false, error: "A matchId is required." },
      { status: 400 },
    );
  }
  const message =
    typeof payload.message === "string"
      ? payload.message.trim().slice(0, 4000)
      : "";

  const store = await loadMarketStore();
  const settings = await loadAgentSettings(owner.email);
  const user = await findUser(owner.email);
  const freelancerName =
    user?.name ??
    (owner.email === DEMO_USER.email ? DEMO_USER.name : owner.email);

  const autoApproved = settings.mode === "auto";
  const approvalFields = {
    approved: autoApproved,
    approvedVia: autoApproved ? ("auto-mode" as const) : null,
    approvedAt: autoApproved ? new Date().toISOString() : null,
  };

  // Bereits beworben oder Entwurf vorhanden? → kein Duplikat.
  const existing = await listDrafts(owner.email);

  if (matchId.startsWith("direct-") || findDirectJob(store, matchId)) {
    const jobId = matchId.startsWith("direct-")
      ? matchId.slice("direct-".length)
      : matchId;
    const job = findDirectJob(store, jobId);
    if (!job || job.status !== "open") {
      return NextResponse.json(
        { ok: false, error: "This job is no longer open." },
        { status: 404 },
      );
    }
    if (job.clientEmail === owner.email) {
      return NextResponse.json(
        { ok: false, error: "This is your own posting." },
        { status: 400 },
      );
    }
    const applied = allApplications(store).some(
      (a) => a.jobId === job.id && a.freelancerEmail === owner.email,
    );
    if (applied) {
      return NextResponse.json(
        { ok: false, error: "You have already applied to this job." },
        { status: 409 },
      );
    }
    if (existing.some((d) => d.kind === "direct" && d.jobId === job.id)) {
      return NextResponse.json(
        { ok: false, error: "A draft for this job already exists." },
        { status: 409 },
      );
    }
    const match = directJobToMatch(job, new Set());
    const draft = await createDraft({
      ownerEmail: owner.email,
      tokenId: owner.id,
      kind: "direct",
      jobId: job.id,
      jobTitle: job.title,
      company: job.company,
      platform: "Myulo",
      score: match.breakdown?.total ?? match.score,
      message:
        message ||
        defaultDraftMessage({
          jobTitle: job.title,
          company: job.company,
          skills: job.skills,
          freelancerName,
        }),
      ...approvalFields,
    });
    return NextResponse.json({ ok: true, draft: publicDraft(draft) });
  }

  // Plattform-Match — dieselbe Match-Menge wie GET /api/claude/matches
  // (Demo-Matches nur für das Demo-Konto).
  const match =
    owner.email === DEMO_USER.email
      ? demoMatches.find((m) => m.id === matchId)
      : undefined;
  if (!match) {
    return NextResponse.json(
      { ok: false, error: "Unknown matchId." },
      { status: 404 },
    );
  }
  if (existing.some((d) => d.kind === "match" && d.jobId === match.id)) {
    return NextResponse.json(
      { ok: false, error: "A draft for this match already exists." },
      { status: 409 },
    );
  }
  const draft = await createDraft({
    ownerEmail: owner.email,
    tokenId: owner.id,
    kind: "match",
    jobId: match.id,
    jobTitle: match.title,
    company: match.company,
    platform: match.platform,
    score: match.breakdown?.total ?? match.score,
    message:
      message ||
      defaultDraftMessage({
        jobTitle: match.title,
        company: match.company,
        skills: [],
        freelancerName,
      }),
    ...approvalFields,
  });
  return NextResponse.json({ ok: true, draft: publicDraft(draft) });
}

function findDirectJob(
  store: Awaited<ReturnType<typeof loadMarketStore>>,
  id: string,
) {
  return allJobs(store).find((j) => j.id === id) ?? null;
}
