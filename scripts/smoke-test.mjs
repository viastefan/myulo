#!/usr/bin/env node
/**
 * Smoke-Tests der Kernflüsse gegen eine laufende Myulo-Instanz.
 *
 *   node scripts/smoke-test.mjs [basis-url]
 *   SMOKE_BASE=https://myulo-r48e.vercel.app node scripts/smoke-test.mjs
 *
 * Der Login läuft passwortlos per E-Mail-Code. Damit der Test den
 * Code nicht aus einem echten Postfach lesen muss, gibt es zwei Wege:
 *  - Lokal (Basis = localhost, kein Blob): Der Test liest den
 *    gespeicherten Code-Hash aus der Temp-Datei der Instanz und
 *    rechnet den 6-stelligen Code zurück (nur 10^6 Möglichkeiten).
 *  - SMOKE_CODE=<code>: Code aus dem echten Postfach von Hand.
 * Ohne Code läuft der eingeloggte Teil ersatzweise über den
 * 1-Klick-Demo-Zugang (Kern-APIs, Export); Anlage/Löschung eines
 * echten Kontos werden dann übersprungen und als SKIP gemeldet.
 * Das echte Testkonto wird am Ende wieder gelöscht.
 */

import { createHash } from "crypto";
import { promises as fs } from "fs";
import os from "os";
import path from "path";

const BASE = (process.argv[2] || process.env.SMOKE_BASE || "https://myulo-r48e.vercel.app").replace(/\/$/, "");
const EMAIL = `smoke-${Date.now()}@myulo.de`;

let failures = 0;
let skips = 0;
function check(label, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${label}${extra ? ` — ${extra}` : ""}`);
  if (!cond) failures++;
}
function skip(label, why) {
  console.log(`SKIP  ${label} — ${why}`);
  skips++;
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

/** Code aus der lokalen Temp-Datei der Instanz zurückrechnen (nur ohne Blob möglich). */
async function retrieveLocalCode(email) {
  const digest = createHash("sha256").update(email).digest("hex");
  const key = `logincodes/${digest}.json`;
  const file = path.join(os.tmpdir(), `myulo-${key.replace(/\//g, "-")}`);
  let stored;
  try {
    stored = JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return null;
  }
  if (!stored?.codeHash) return null;
  for (let n = 0; n < 1_000_000; n++) {
    const code = String(n).padStart(6, "0");
    const hash = createHash("sha256")
      .update(`myulo-login-code:${email}:${code}`)
      .digest("hex");
    if (hash === stored.codeHash) return code;
  }
  return null;
}

console.log(`Smoke-Test gegen ${BASE}\nTestkonto: ${EMAIL}\n`);

// 1) Login-Code anfordern
let r = await call("POST", "/api/auth/code/request", {
  body: { email: EMAIL },
  useCookie: false,
});
check("Code anfordern", r.status === 200 && r.data.ok === true, `mailStatus=${r.data.mailStatus ?? "?"}`);

// 2) Falscher Code wird abgelehnt
r = await call("POST", "/api/auth/code/verify", {
  body: { email: EMAIL, code: "000000" },
  useCookie: false,
});
check("Falscher Code → 401", r.status === 401);

// 3) Alte Passwort-Routen sind weg
r = await call("POST", "/api/auth/login", { body: { email: EMAIL, password: "x" }, useCookie: false });
check("Passwort-Login entfernt (404)", r.status === 404);
r = await call("POST", "/api/auth/forgot", { body: { email: EMAIL }, useCookie: false });
check("Reset-Flow entfernt (404)", r.status === 404);

// 4) Echten Code beschaffen (Env oder lokale Temp-Datei)
let code = process.env.SMOKE_CODE || null;
if (!code && /localhost|127\.0\.0\.1/.test(BASE)) {
  code = await retrieveLocalCode(EMAIL);
}

let apiToken = "";
let apiTokenId = "";
let firstMatchId = null;

async function loggedInSuite(sessionEmail, { freshAccount }) {
  // /api/me
  let r = await call("GET", "/api/me");
  check("GET /api/me", r.status === 200 && r.data.ok === true && r.data.email === sessionEmail);
  check(
    "Konto gilt als bestätigt (Code-Login)",
    r.data.emailVerified === true,
    `emailVerified=${r.data.emailVerified}`,
  );

  // API-Token anlegen (Works with Claude)
  r = await call("POST", "/api/account/tokens", { body: { name: "smoke-test" } });
  apiToken = r.data?.token?.token ?? r.data?.token ?? r.data?.plaintext ?? "";
  apiTokenId = r.data?.meta?.id ?? r.data?.token?.id ?? "";
  check("API-Token anlegen", r.status === 200 && typeof apiToken === "string" && apiToken.startsWith("myulo_"));

  // Claude-APIs lesen
  r = await call("GET", "/api/claude/matches", { bearer: apiToken, useCookie: false });
  check("Claude Matches", r.status === 200 && r.data.ok === true && Array.isArray(r.data.matches), `${r.data.matches?.length ?? 0} Matches`);
  check(
    "Claude Matches: Demo-Politik (echte ohne Demo, Beispiele getrennt markiert)",
    (r.data.matches ?? []).every((m) => m.demo === false) &&
      Array.isArray(r.data.examples) &&
      r.data.examples.every((m) => m.demo === true),
    `${r.data.matches?.length ?? 0} echte, ${r.data.examples?.length ?? 0} Beispiele`,
  );
  firstMatchId = r.data.matches?.[0]?.id ?? r.data.examples?.[0]?.id;

  r = await call("GET", "/api/claude/applications", { bearer: apiToken, useCookie: false });
  check("Claude Applications", r.status === 200 && r.data.ok === true);

  r = await call("GET", "/api/claude/drafts", { bearer: apiToken, useCookie: false });
  check("Claude Drafts (lesen)", r.status === 200 && r.data.ok === true);

  // DSGVO-Export
  r = await call("GET", "/api/account/export");
  check(
    "DSGVO-Export",
    r.status === 200 && r.data.account?.email === sessionEmail && Array.isArray(r.data.marketplace?.applications),
    `${r.data.marketplace?.applications?.length ?? 0} Bewerbungen im Export`,
  );

  if (!freshAccount) return;

  // Entwurf anlegen — Leitplanken dürfen ablehnen (Agent standardmäßig
  // aus), ein strukturierter Fehler ist dann auch ein PASS.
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

  // Marktplatz: 1-Klick-Bewerbung auf einen Direkt-Job (echte Matches
  // zuerst, sonst ein markiertes Beispiel — Seed-Jobs sind bewerbbar)
  r = await call("GET", "/api/claude/matches", { bearer: apiToken, useCookie: false });
  const directMatch = [...(r.data.matches ?? []), ...(r.data.examples ?? [])].find((m) => String(m.id).startsWith("direct-"));
  check("Direkt-Job in Matches", Boolean(directMatch), directMatch?.title ?? "keiner gefunden");
  if (directMatch) {
    const jobId = String(directMatch.id).replace(/^direct-/, "");
    r = await call("POST", "/api/market/apply", { body: { jobId } });
    check("1-Klick-Bewerbung", r.status === 200 && r.data.ok === true, r.data.error ?? "");
  }
}

if (code) {
  // 5) Code einlösen → Konto wird angelegt, Session gesetzt
  cookie = "";
  r = await call("POST", "/api/auth/code/verify", {
    body: { email: EMAIL, code },
    useCookie: false,
  });
  check("Code-Login (Konto angelegt)", r.status === 200 && r.data.ok === true && r.data.isNew === true && cookie.includes("myulo_session"));

  // 6) Code ist verbraucht — zweites Einlösen muss scheitern
  const savedCookie = cookie;
  r = await call("POST", "/api/auth/code/verify", {
    body: { email: EMAIL, code },
    useCookie: false,
  });
  check("Code nur einmal verwendbar", r.status === 401);
  cookie = savedCookie;

  await loggedInSuite(EMAIL, { freshAccount: true });

  // 7) Konto löschen (Bestätigung per eigener E-Mail-Adresse)
  r = await call("POST", "/api/account/delete", { body: { confirmEmail: EMAIL } });
  check("Konto löschen", r.status === 200 && r.data.ok === true, r.data.error ?? "");

  // 8) Nach der Löschung legt ein neuer Code-Login ein FRISCHES Konto
  //    an (isNew) — der alte Datensatz ist also wirklich weg.
  //    Blob ist eventual-konsistent: kurz nachhaken.
  cookie = "";
  let recreated = false;
  for (const wait of [0, 2000, 4000, 4000]) {
    if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
    await call("POST", "/api/auth/code/request", { body: { email: EMAIL }, useCookie: false });
    const code2 = process.env.SMOKE_CODE
      ? null
      : /localhost|127\.0\.0\.1/.test(BASE)
        ? await retrieveLocalCode(EMAIL)
        : null;
    if (!code2) break;
    r = await call("POST", "/api/auth/code/verify", {
      body: { email: EMAIL, code: code2 },
      useCookie: false,
    });
    if (r.status === 200 && r.data.isNew === true) {
      recreated = true;
      break;
    }
    if (r.status === 200) break; // eingeloggt, aber altes Konto → Löschung hing noch
  }
  check("Nach Löschung ist das Konto weg (Neuanlage)", recreated);
  if (recreated) {
    // Das frische Konto wieder aufräumen.
    r = await call("POST", "/api/account/delete", { body: { confirmEmail: EMAIL } });
    check("Aufräumen: frisches Konto gelöscht", r.status === 200 && r.data.ok === true);
  }
} else {
  skip("Code-Login (Konto angelegt)", "kein Code verfügbar (kein SMOKE_CODE, keine lokale Instanz) — Ersatzlauf über Demo");
  skip("Konto löschen / Neuanlage", "braucht ein echtes Testkonto mit Code-Zugang");

  // Ersatz: Demo-Zugang (1 Klick) + eingeloggte Kernflüsse
  cookie = "";
  r = await call("POST", "/api/auth/demo", { body: { account: "freelancer" }, useCookie: false });
  check("Demo-Login (1 Klick)", r.status === 200 && r.data.ok === true && cookie.includes("myulo_session"));

  await loggedInSuite("demo@myulo.de", { freshAccount: false });

  // Demo-Konto darf nicht löschbar sein
  r = await call("POST", "/api/account/delete", { body: { confirmEmail: "demo@myulo.de" } });
  check("Demo-Konto nicht löschbar", r.status === 400);

  // Smoke-API-Token des Demo-Kontos wieder widerrufen
  if (apiTokenId) {
    r = await call("DELETE", "/api/account/tokens", { body: { id: apiTokenId } });
    check("API-Token widerrufen (Cleanup)", r.status === 200 && r.data.ok === true, r.data.error ?? "");
  }
}

console.log(
  failures === 0
    ? `\nAlle Smoke-Tests bestanden${skips ? ` (${skips} übersprungen)` : ""}.`
    : `\n${failures} Schritt(e) fehlgeschlagen.`,
);
process.exit(failures === 0 ? 0 : 1);
