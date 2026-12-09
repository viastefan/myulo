import { NextResponse } from "next/server";
import { clientIp, rateLimit } from "@/lib/anthropic";
import { promises as fs } from "fs";
import path from "path";
import os from "os";
import { MAIL_FROM, waitlistMail } from "@/lib/mail";

export const runtime = "nodejs";

type Signup = { name: string; email: string; ts: string };

const RESEND_BASE = "https://api.resend.com";
const AUDIENCE_NAME = "Myulo Waitlist";
const FROM = MAIL_FROM;

async function resend(pathname: string, method: string, body?: unknown) {
  const res = await fetch(RESEND_BASE + pathname, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
      "User-Agent": "myulo/1.0",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    throw new Error(`Resend ${method} ${pathname} failed: ${res.status}`);
  }
  return res.json().catch(() => ({}));
}

async function storeInResend(signup: Signup): Promise<void> {
  const list = await resend("/audiences", "GET");
  const audiences: Array<{ id: string; name: string }> = list?.data ?? [];
  let audience = audiences.find((a) => a.name === AUDIENCE_NAME);
  if (!audience) {
    audience = await resend("/audiences", "POST", { name: AUDIENCE_NAME });
  }
  if (!audience?.id) throw new Error("Resend audience unavailable");

  const firstName = signup.name.split(" ")[0];
  await resend("/contacts", "POST", {
    audience_id: audience.id,
    email: signup.email,
    first_name: firstName,
    unsubscribed: false,
  });

  const mail = waitlistMail(firstName);
  await resend("/emails", "POST", {
    from: FROM,
    to: [signup.email],
    subject: "You are on the Myulo waitlist",
    html: mail.html,
    text: mail.text,
  });
}

async function storeInBlob(signup: Signup): Promise<void> {
  const { put } = await import("@vercel/blob");
  const key = `waitlist/${Date.now()}-${Math.random().toString(36).slice(2, 10)}.json`;
  await put(key, JSON.stringify(signup, null, 2), {
    access: "private",
    contentType: "application/json",
  });
}

async function storeInTmpFile(signup: Signup): Promise<void> {
  // Fallback only: ephemeral storage (e.g. local dev / missing configuration).
  const file = path.join(os.tmpdir(), "myulo-waitlist.json");
  let existing: Signup[] = [];
  try {
    existing = JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    existing = [];
  }
  existing.push(signup);
  await fs.writeFile(file, JSON.stringify(existing, null, 2), "utf8");
}

export async function POST(req: Request) {
  if (!rateLimit("waitlist:" + clientIp(req), 5, 10 * 60_000)) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please wait a moment." },
      { status: 429 },
    );
  }
  let payload: { name?: string; email?: string };
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid json" }, { status: 400 });
  }

  const name = (payload.name ?? "").trim();
  const email = (payload.email ?? "").trim().toLowerCase();
  if (!name || name.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return NextResponse.json({ ok: false, error: "invalid input" }, { status: 400 });
  }

  const signup: Signup = { name, email, ts: new Date().toISOString() };
  const errors: string[] = [];

  if (process.env.RESEND_API_KEY) {
    try {
      await storeInResend(signup);
      return NextResponse.json({ ok: true, stored: "resend" });
    } catch (err) {
      errors.push(String(err));
      console.error("[waitlist] Resend failed, falling back:", err);
    }
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await storeInBlob(signup);
      return NextResponse.json({ ok: true, stored: "blob" });
    } catch (err) {
      errors.push(String(err));
      console.error("[waitlist] Blob failed, falling back:", err);
    }
  }

  try {
    await storeInTmpFile(signup);
    console.log("[waitlist] stored (tmp fallback):", signup.email);
    return NextResponse.json({ ok: true, stored: "tmp" });
  } catch (err) {
    console.error("[waitlist] all storage failed:", errors, err);
    return NextResponse.json({ ok: false, error: "storage failed" }, { status: 500 });
  }
}
