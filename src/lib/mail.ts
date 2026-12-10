/**
 * Gemeinsames E-Mail-Design für alle Myulo-Mails (dunkle Variante).
 *
 * Aufbau wie das Festag Email Design System: eine ruhige Seite, Wortmarke
 * als Text, große Headline, Lead in gedämpftem Ton, Meta-Zeilen ohne
 * Linien, eine helle Taste als einzige Aktion, ein leiser Footer.
 * Farben aus dem Farbsystem (docs/farbsystem.md): neutrales
 * Schwarz #050505 als Grund, Panels #0E0E10–#26262B, Weiß als einzige
 * Aktionsfarbe, dazu die Dark-Mode-Stufe des Marken-Blaus
 * (#6F8DF1) als einzige Linkfarbe — dieselbe Familie wie Logo,
 * Website-Darkmode und App.
 *
 * Versand immer über Resend; Absender siehe MAIL_FROM (per Env
 * überschreibbar). Kopf jeder Mail: das Myulo-Icon (Herz-M, Marken-
 * Blau auf Weiß) neben der Wortmarke. Kein Reply-To (Nutzer-Regel
 * 9. Dez. 2026), keine E-Mail-Adresse im Mail-Inhalt.
 */

// Ziel-Absender ist noreply@myulo.de — umstellbar per Env MAIL_FROM,
// sobald myulo.de in Resend verifiziert ist. Aktuell ist das noch
// nicht der Fall: Für myulo.de existieren keine Resend-DNS-Einträge
// (DKIM/SPF), und die DNS-Verwaltung bei one.com hängt an Stefans
// Verifizierungs-Schritt. Bis dahin bleibt der bewährte Absender.
export const MAIL_FROM = process.env.MAIL_FROM || "Myulo <noreply@festag.app>";

const APP = "https://myulo-r48e.vercel.app";

/** Öffentliche Basis-URL für Links in Mails und API-Antworten. */
export function appBase(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || APP).replace(/\/$/, "");
}

export type MailStatus = "sent" | "pending";

/**
 * Versand über Resend (REST, wie in der Wartelisten-Route).
 * Ehrliche Zustände: Ohne gültigen RESEND_API_KEY oder bei einem
 * Resend-Fehler ist der Status „pending" — die Mail gilt als NICHT
 * zugestellt, der Aufrufer führt den Zustand (z. B. im Nutzer-
 * Datensatz) und zeigt ihn an, statt Erfolg vorzutäuschen.
 */
export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<MailStatus> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return "pending";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        "content-type": "application/json",
        "User-Agent": "myulo/1.0",
      },
      body: JSON.stringify({
        from: MAIL_FROM,
        to: [opts.to],
        subject: opts.subject,
        html: opts.html,
        text: opts.text,
      }),
    });
    if (!res.ok) {
      console.error("[mail] Resend rejected:", res.status);
      return "pending";
    }
    return "sent";
  } catch (err) {
    console.error("[mail] Resend failed:", err);
    return "pending";
  }
}

const C = {
  /* Neutrale Schwarz-Familie des Farbsystems (docs/farbsystem.md,
     Neutral-Korrektur 10. Dez. 2026): Grund und Panels sind reine
     Graustufen ohne Blaustich, Textstufen neutral — Mail, Website-
     Darkmode und App teilen damit denselben Schwarz-Ton. */
  canvas: "#050505",
  panel: "#0E0E10",
  text: "#FFFFFF",
  body: "#DBDBDE",
  muted: "#A6A6AC",
  soft: "#82828A",
  chip: "#16161A",
  hairline: "#26262B",
  btnBg: "#FFFFFF",
  btnFg: "#000000",
  /** Das einzige Blau der Mail: die Dark-Mode-Stufe des System-Blaus
   *  (brand-bright, #6F8DF1, 6.4:1 auf dem Mail-Grund) als dezente
   *  Linkfarbe im Footer — nie eine Fläche. */
  link: "#6F8DF1",
} as const;

const FONT =
  "'Inter Tight', 'Inter', 'Helvetica Neue', Helvetica, Arial, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

export function esc(s: string): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c] as string));
}

/** Die Wortmarke als Text — Kopf und Fuß der Mail. */
function wordmark(size = 15): string {
  return `<span style="font-family:${FONT};font-size:${size}px;font-weight:600;letter-spacing:0;line-height:1;color:${C.text};">Myulo</span>`;
}

/** Das Myulo-Icon (Herz-M, Marken-Blau auf Weiß, wie im Produkt) — steht oben in jeder Mail. */
function logoMark(): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="vertical-align:middle;padding-right:10px;"><img src="${appBase()}/brand/mail-logo.png" width="38" height="38" alt="Myulo" style="display:block;border:0;border-radius:9px;"></td><td style="vertical-align:middle;">${wordmark(17)}</td></tr></table>`;
}

/** Das kleine Label in seinem dezenten Chip — die einzige Form in der Mail. */
export function chip(text: string): string {
  return `<span style="display:inline-block;padding:6px 11px;border-radius:999px;background:${C.chip};font-family:${FONT};font-size:12.5px;font-weight:500;letter-spacing:0;line-height:1;color:${C.muted};">${esc(text)}</span>`;
}

/** Die eine Aktion — eine ruhige weiße Taste, wie auf der Website. */
export function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:separate;">
    <tr>
      <td align="center" style="border-radius:999px;background:${C.btnBg};">
        <a href="${esc(href)}" style="display:inline-block;padding:11px 22px;color:${C.btnFg};text-decoration:none;border-radius:999px;font-family:${FONT};font-weight:600;font-size:14.5px;letter-spacing:0;line-height:1.2;text-align:center;">${esc(label)}</a>
      </td>
    </tr>
  </table>`;
}

/** Fließtext-Absatz im Body-Ton. */
export function p(text: string, margin = "0 0 16px"): string {
  return `<p style="margin:${margin};font-family:${FONT};font-size:15.5px;font-weight:500;letter-spacing:0;line-height:1.55;color:${C.body};">${text}</p>`;
}

function footer(): string {
  const link = (href: string, label: string) =>
    `<a href="${href}" style="color:${C.link};text-decoration:none;font-size:12px;font-family:${FONT};">${esc(label)}</a>`;
  const dot = `<span style="padding:0 7px;"></span>`;
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center" style="padding:0 0 22px;">${wordmark(15)}</td>
      </tr>
      <tr>
        <td align="center" style="padding:0 0 14px;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.6;color:${C.soft};">
          Please do not reply to this email — it was sent automatically.
        </td>
      </tr>
      <tr>
        <td align="center" style="padding:0 0 8px;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.7;color:${C.soft};">
          ${link(APP, "myulo.de")}${dot}${link(`${APP}/datenschutz`, "Privacy")}${dot}${link(`${APP}/impressum`, "Imprint")}
        </td>
      </tr>
      <tr>
        <td align="center" style="padding:0;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.6;color:${C.soft};">
          Myulo · A forma.si project
        </td>
      </tr>
    </table>`;
}

/**
 * Das eine Layout — dunkle Seite, Wortmarke, Headline 30px eng,
 * Lead in Muted auf 1.4, Body; der Footer sitzt mit Abstand darunter.
 */
export function layout(opts: {
  preheader?: string;
  chip?: string;
  title: string;
  subtitle?: string;
  body: string;
}): string {
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<style>
@media (max-width:600px){
  .my-pad{padding:36px 24px 44px!important;}
  .my-title{font-size:26px!important;}
}
</style>
<title>${esc(opts.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.canvas};font-family:${FONT};font-weight:500;letter-spacing:0;color:${C.text};line-height:1.55;-webkit-font-smoothing:antialiased;">
${opts.preheader ? `<div style="display:none;max-height:0;overflow:hidden;font-size:1px;line-height:1px;color:transparent;opacity:0;">${esc(opts.preheader)}${"&#8204;&nbsp;".repeat(60)}</div>` : ""}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.canvas}" style="background:${C.canvas};border-collapse:collapse;">
  <tr>
    <td align="center" class="my-pad" style="padding:64px 24px 72px;">
      <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="max-width:520px;width:100%;border-collapse:separate;">
        <tr>
          <td style="padding:0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
              <tr><td style="padding:0 0 22px;">${logoMark()}</td></tr>
              ${opts.chip ? `<tr><td style="padding:0 0 14px;">${chip(opts.chip)}</td></tr>` : ""}
              <tr><td class="my-title" style="padding:0 0 12px;font-family:${FONT};font-size:30px;font-weight:600;letter-spacing:0;line-height:1.15;color:${C.text};">${esc(opts.title)}</td></tr>
              ${opts.subtitle
                ? `<tr><td style="padding:0 0 40px;font-family:${FONT};font-size:16px;font-weight:500;letter-spacing:0;line-height:1.4;color:${C.muted};">${esc(opts.subtitle)}</td></tr>`
                : `<tr><td style="padding:0 0 28px;"></td></tr>`}
              <tr>
                <td style="padding:0;font-family:${FONT};font-size:15.5px;font-weight:500;letter-spacing:0;color:${C.body};line-height:1.55;">
                  ${opts.body}
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:64px 0 0;">
            ${footer()}
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body></html>`;
}

/** Wartelisten-Bestätigung (Noreply) — HTML + Textfassung. */
export function waitlistMail(firstName: string): { html: string; text: string } {
  const body = `
    ${p(`Hi ${esc(firstName)},`)}
    ${p("you are on the Myulo waitlist. We will let you know as soon as your beta spot opens up.")}
    ${p("Myulo finds the projects that truly fit you — and its agent applies inside the guardrails you set.")}
    <div style="margin:4px 0 24px;">${button(APP, "Discover Myulo")}</div>
    ${p("See you soon<br>Your Myulo team", "0")}
  `;
  const html = layout({
    preheader: "You are on the waitlist — we will let you know as soon as your beta spot opens up.",
    chip: "Waitlist",
    title: "You are on the waitlist",
    subtitle: "Welcome to Myulo.",
    body,
  });
  const text = `Hi ${firstName},

you are on the Myulo waitlist. We will let you know as soon as your beta spot opens up.

Myulo finds the projects that truly fit you — and its agent applies inside the guardrails you set.

Discover Myulo: ${APP}

See you soon
Your Myulo team

Please do not reply to this email — it was sent automatically.
Myulo · A forma.si project`;
  return { html, text };
}

/**
 * Benachrichtigung an den Inhaber über einen neuen Wartelisten-Eintrag —
 * mit der Herkunfts-Zeile (Quelle/Kampagne/Einstieg), damit bei jedem
 * Lead sofort sichtbar ist, woher er kam. Kein Reply-To (Nutzer-Regel
 * 9. Dez. 2026); die Adresse des Leads steht in der Mail selbst.
 */
export function waitlistNotifyMail(
  name: string,
  email: string,
  sourceLine: string,
): { subject: string; html: string; text: string } {
  const body = `
    ${p(`New waitlist signup: ${esc(name)} (${esc(email)})`)}
    ${p(esc(sourceLine), "0")}
  `;
  const html = layout({
    preheader: `New waitlist signup: ${name} — ${sourceLine}`,
    chip: "Waitlist",
    title: "New waitlist signup",
    subtitle: sourceLine,
    body,
  });
  const text = `New waitlist signup: ${name} (${email})

${sourceLine}

Please do not reply to this email — it was sent automatically.
Myulo · A forma.si project`;
  return {
    subject: `Myulo waitlist: ${name}`,
    html,
    text,
  };
}

/** Bestätigungs-Mail nach der Registrierung (Verifizierungs-Link). */
export function verifyMail(
  firstName: string,
  link: string,
): { subject: string; html: string; text: string } {
  const body = `
    ${p(`Hi ${esc(firstName)},`)}
    ${p("welcome to Myulo. Please confirm your email address so we know this inbox is really yours — it only takes one click.")}
    <div style="margin:4px 0 24px;">${button(link, "Confirm email address")}</div>
    ${p("Until then, your account is marked as unconfirmed. Existing functions stay available; the note disappears as soon as you confirm.")}
    ${p("See you soon<br>Your Myulo team", "0")}
  `;
  const html = layout({
    preheader: "Confirm your email address to finish setting up your Myulo account.",
    chip: "Account",
    title: "Confirm your email",
    subtitle: "One click and your account is fully set up.",
    body,
  });
  const text = `Hi ${firstName},

welcome to Myulo. Please confirm your email address so we know this inbox is really yours — it only takes one click:

${link}

Until then, your account is marked as unconfirmed. The note disappears as soon as you confirm.

See you soon
Your Myulo team

Please do not reply to this email — it was sent automatically.
Myulo · A forma.si project`;
  return { subject: "Confirm your Myulo email address", html, text };
}

/** Login-Code-Mail (passwortloser Login): 6-stelliger Code, 10 Minuten gültig, einmal verwendbar. */
export function loginCodeMail(
  code: string,
): { subject: string; html: string; text: string } {
  const spaced = code.split("").join(" ");
  const body = `
    ${p("Your Myulo sign-in code — enter it on the sign-in page to continue. There is no password; this code is your key.")}
    <div style="margin:8px 0 26px;">
      <span style="display:inline-block;padding:16px 26px;border-radius:16px;background:${C.chip};font-family:${FONT};font-size:34px;font-weight:600;letter-spacing:10px;line-height:1;color:${C.text};">${esc(code)}</span>
    </div>
    ${p("The code is valid for 10 minutes and works exactly once. If you did not request it, you can ignore this email — nobody can sign in without it.")}
    ${p("Your Myulo team", "0")}
  `;
  const html = layout({
    preheader: `Your Myulo sign-in code is ${spaced} — valid for 10 minutes.`,
    chip: "Sign in",
    title: "Your sign-in code",
    subtitle: "Valid for 10 minutes, works once.",
    body,
  });
  const text = `Your Myulo sign-in code is: ${code}

Enter it on the sign-in page to continue. There is no password; this code is your key.

The code is valid for 10 minutes and works exactly once. If you did not request it, you can ignore this email — nobody can sign in without it.

Your Myulo team

Please do not reply to this email — it was sent automatically.
Myulo · A forma.si project`;
  return { subject: `Dein Myulo-Code: ${code}`, html, text };
}
