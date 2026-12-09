#!/usr/bin/env node
/**
 * Smoke-Tests der Kernflüsse gegen eine laufende Myulo-Instanz.
 *
 *   node scripts/smoke-test.mjs [basis-url]
 *   SMOKE_BASE=https://myulo-r48e.vercel.app node scripts/smoke-test.mjs
 *
 * Ablauf (mit einem frischen, eindeutig benannten Testkonto):
 * Registrieren → Login → /api/me (unbestätigt) → API-Token anlegen →
 * Claude-APIs (Matches, Applications, Drafts lesen) → Marktplatz-
 * Bewerbung (1 Klick) → DSGVO-Export → Reset anfordern → Konto per
 * DSGVO-Löschung wieder entfernen → Login muss danach scheitern.
 * Das Testkonto wird am Ende gelöscht; bleibt ein Schritt hängen,
 * steht die Adresse in der Ausgabe (manuell löschbar).
 */

const BASE = (process.argv[2] || process.env.SMOKE_BASE || "https://myulo-r48e.vercel.app").replace(/\/$/, "");
const EMAIL = `smoke-${Date.now()}@myulo.de`;
const PASSWORD = "Smoke-Test-2026!";

let failures = 0;
function check(label, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!cond) failures++;
}

let cookie = "";
async function call(method, pathName, { body, bearer, useCookie = true } = {}) {
  const headers = { "content-type": "application/json" };
  if (bearer) headers.authorization = `Bearer ${bearer}`;
  if (useCookie && cookie) headers.cookie = cookie;
  const res = await fetch(BASE + pathName, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    redirect: "manual",
  });
  const setCookie = res.headers.get("set-cookie");
  if (setCookie) cookie = setCookie.split(";")[0];
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

console.log(`Smoke-Test gegen ${BASE}\nTestkonto: ${EMAIL}\n`);

// 1) Registrieren
let r = await call("POST", "/api/auth/register", {
  body: { name: "Smoke Test", email: EMAIL, password: PASSWORD, role: "freelancer" },
  useCookie: false,
});
check("Register", r.status === 200 && r.data.ok === true, `mailStatus=${r.data.mailStatus ?? "?"}`);

// 2) Login (Session-Cookie wird vom Helfer übernommen)
cookie = "";
r = await call("POST", "/api/auth/login", { body: { email: EMAIL, password: PASSWORD }, useCookie: false });
check("Login", r.status === 200 && r.data.ok === true && cookie.includes("myulo_session"));

// 3) /api/me — neues Konto ist unbestätigt
r = await call("GET", "/api/me");
check("GET /api/me", r.status === 200 && r.data.ok === true && r.data.email === EMAIL);
check("Neues Konto ist unbestätigt", r.data.emailVerified === false, `emailVerified=${r.data.emailVerified}`);

// 4) API-Token anlegen (Works with Claude)
r = await call("POST", "/api/account/tokens", { body: { name: "smoke-test" } });
const apiToken = r.data?.token?.token ?? r.data?.token ?? r.data?.plaintext ?? "";
check("API-Token anlegen", r.status === 200 && typeof apiToken === "string" && apiToken.startsWith("myulo_"));

// 5) Claude-APIs lesen
r = await call("GET", "/api/claude/matches", { bearer: apiToken, useCookie: false });
check("Claude Matches", r.status === 200 && r.data.ok === true && Array.isArray(r.data.matches), `${r.data.matches?.length ?? 0} Matches`);
const firstMatchId = r.data.matches?.[0]?.id;

r = await call("GET", "/api/claude/applications", { bearer: apiToken, useCookie: false });
check("Claude Applications", r.status === 200 && r.data.ok === true);

r = await call("GET", "/api/claude/drafts", { bearer: apiToken, useCookie: false });
check("Claude Drafts (lesen)", r.status === 200 && r.data.ok === true);

// 6) Entwurf anlegen — Leitplanken dürfen ablehnen (Agent standardmäßig
//    aus), ein strukturierter Fehler ist dann auch ein PASS.
if (firstMatchId) {
  r = await call("POST", "/api/claude/drafts", {
    bearer: apiToken,
    useCookie: false,
    body: { matchId: firstMatchId },
  });
  check(
    "Claude Drafts (anlegen/Leitplanke)",
    r.data.ok === true || (r.status < 500 && typeof r.data.error === "string"),
    r.data.ok ? "Entwurf erstellt" : `abgelehnt: ${r.data.error ?? r.status}`,
  );
}

// 7) Marktplatz: 1-Klick-Bewerbung auf einen Direkt-Job aus den Matches
r = await call("GET", "/api/claude/matches", { bearer: apiToken, useCookie: false });
const directMatch = (r.data.matches ?? []).find((m) => String(m.id).startsWith("direct-"));
check("Direkt-Job in Matches", Boolean(directMatch), directMatch?.title ?? "keiner gefunden");
if (directMatch) {
  const jobId = String(directMatch.id).replace(/^direct-/, "");
  r = await call("POST", "/api/market/apply", { body: { jobId } });
  check("1-Klick-Bewerbung", r.status === 200 && r.data.ok === true, r.data.error ?? "");
}

// 8) DSGVO-Export
r = await call("GET", "/api/account/export");
check(
  "DSGVO-Export",
  r.status === 200 && r.data.account?.email === EMAIL && Array.isArray(r.data.marketplace?.applications),
  `${r.data.marketplace?.applications?.length ?? 0} Bewerbungen im Export`,
);

// 9) Passwort-Reset anfordern (antwortet immer ok)
r = await call("POST", "/api/auth/forgot", { body: { email: EMAIL }, useCookie: false });
check("Reset anfordern", r.status === 200 && r.data.ok === true);

// 10) Konto löschen (DSGVO) — danach darf der Login nicht mehr gehen
r = await call("POST", "/api/account/delete", { body: { password: PASSWORD } });
check("Konto löschen", r.status === 200 && r.data.ok === true, r.data.error ?? "");

cookie = "";
// Blob-Löschungen sind eventual-konsistent: bis zu ~10 s nachhaken,
// bevor der Schritt als fehlgeschlagen gilt.
let loginAfterDelete = 0;
for (const wait of [0, 2000, 4000, 4000]) {
  if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
  r = await call("POST", "/api/auth/login", { body: { email: EMAIL, password: PASSWORD }, useCookie: false });
  loginAfterDelete = r.status;
  if (loginAfterDelete === 401) break;
}
check("Login nach Löschung scheitert", loginAfterDelete === 401);

console.log(failures === 0 ? "\nAlle Smoke-Tests bestanden." : `\n${failures} Schritt(e) fehlgeschlagen.`);
process.exit(failures === 0 ? 0 : 1);
