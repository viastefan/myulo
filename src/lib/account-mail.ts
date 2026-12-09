import { createAuthToken, createLoginCode } from "./auth-tokens";
import { noteMailStatus, type StoredUser } from "./auth";
import { appBase, loginCodeMail, sendMail, verifyMail, type MailStatus } from "./mail";

/**
 * Konto-Mails erzeugen + versenden (Bestätigung & Login-Code).
 * Token/Code werden IMMER erzeugt und gespeichert — auch wenn der
 * Versand „pending" ist (kein gültiger RESEND_API_KEY): Sobald der
 * Versand eingerichtet ist, kann der Nutzer die Mail erneut
 * anfordern; bis dahin wird der Zustand ehrlich geführt.
 */

const VERIFY_TTL_MS = 7 * 24 * 60 * 60_000; // 7 Tage

function firstName(user: StoredUser): string {
  return user.name.split(" ")[0] || user.name;
}

export async function sendVerificationMail(
  user: StoredUser,
): Promise<MailStatus> {
  const token = await createAuthToken(user.email, "verify", VERIFY_TTL_MS);
  const link = `${appBase()}/verify?token=${token}`;
  const mail = verifyMail(firstName(user), link);
  const status = await sendMail({ to: user.email, ...mail });
  await noteMailStatus(user.email, status);
  return status;
}

/**
 * Login-Code für den passwortlosen Login erzeugen und versenden.
 * Der Klartext-Code steht ausschließlich in der Mail; gespeichert
 * wird nur sein Hash (lib/auth-tokens.ts). Der Versandstatus wird
 * ehrlich zurückgegeben — „pending" heißt: Code erzeugt, aber der
 * Versand ist serverseitig noch nicht aktiv (RESEND_API_KEY).
 */
export async function sendLoginCodeMail(email: string): Promise<MailStatus> {
  const code = await createLoginCode(email);
  const mail = loginCodeMail(code);
  const status = await sendMail({ to: email.trim().toLowerCase(), ...mail });
  await noteMailStatus(email, status);
  return status;
}
