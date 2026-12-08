/**
 * Gemeinsames E-Mail-Design für alle Myulo-Mails (dunkle Variante).
 *
 * Aufbau wie das Festag Email Design System: eine ruhige Seite, Wortmarke
 * als Text, große Headline, Lead in gedämpftem Ton, Meta-Zeilen ohne
 * Linien, eine helle Taste als einzige Aktion, ein leiser Footer.
 * Farben wie die Website: warmes Fast-Schwarz (#0f0e0d), Panels
 * #161514–#232120, Weiß als einzige Aktionsfarbe.
 *
 * Versand immer über Resend von noreply@festag.app (siehe MAIL_FROM).
 */

export const MAIL_FROM = "Myulo <noreply@festag.app>";

const APP = "https://myulo-r48e.vercel.app";

const C = {
  canvas: "#0f0e0d",
  panel: "#161514",
  text: "#FFFFFF",
  body: "#D9D4CA",
  muted: "#A8A195",
  soft: "#857E72",
  chip: "#1B1A18",
  hairline: "#232120",
  btnBg: "#FFFFFF",
  btnFg: "#111110",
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
    `<a href="${href}" style="color:${C.soft};text-decoration:none;font-size:12px;font-family:${FONT};">${esc(label)}</a>`;
  const dot = `<span style="padding:0 7px;"></span>`;
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center" style="padding:0 0 22px;">${wordmark(15)}</td>
      </tr>
      <tr>
        <td align="center" style="padding:0 0 14px;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.6;color:${C.soft};">
          Bitte nicht auf diese E-Mail antworten – sie wurde automatisch versendet.
        </td>
      </tr>
      <tr>
        <td align="center" style="padding:0 0 8px;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.7;color:${C.soft};">
          ${link(APP, "myulo.de")}${dot}${link(`${APP}/datenschutz`, "Datenschutz")}${dot}${link(`${APP}/impressum`, "Impressum")}
        </td>
      </tr>
      <tr>
        <td align="center" style="padding:0;font-family:${FONT};font-weight:500;letter-spacing:0;font-size:12px;line-height:1.6;color:${C.soft};">
          Myulo · Ein Projekt von forma.si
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
<html lang="de"><head>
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
              <tr><td style="padding:0 0 22px;">${wordmark(15)}</td></tr>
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
    ${p(`Hallo ${esc(firstName)},`)}
    ${p("du bist auf der Warteliste von Myulo. Wir melden uns, sobald dein Beta-Platz frei wird.")}
    ${p("Myulo findet die Projekte, die wirklich zu dir passen – und schreibt die Bewerbung gleich mit. Du gibst nur noch frei.")}
    <div style="margin:4px 0 24px;">${button(APP, "Myulo entdecken")}</div>
    ${p("Bis bald<br>Dein Myulo-Team", "0")}
  `;
  const html = layout({
    preheader: "Du bist auf der Warteliste – wir melden uns, sobald dein Beta-Platz frei wird.",
    chip: "Warteliste",
    title: "Du bist auf der Warteliste",
    subtitle: "Willkommen bei Myulo.",
    body,
  });
  const text = `Hallo ${firstName},

du bist auf der Warteliste von Myulo. Wir melden uns, sobald dein Beta-Platz frei wird.

Myulo findet die Projekte, die wirklich zu dir passen – und schreibt die Bewerbung gleich mit. Du gibst nur noch frei.

Myulo entdecken: ${APP}

Bis bald
Dein Myulo-Team

Bitte nicht auf diese E-Mail antworten – sie wurde automatisch versendet.
Myulo · Ein Projekt von forma.si`;
  return { html, text };
}
