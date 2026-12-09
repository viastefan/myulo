import { createAuthToken } from "./auth-tokens";
import { noteMailStatus, type StoredUser } from "./auth";
import { appBase, resetMail, sendMail, verifyMail, type MailStatus } from "./mail";

/**
 * Konto-Mails erzeugen + versenden (Bestätigung & Passwort-Reset).
 * Der Token wird IMMER erzeugt und gespeichert — auch wenn der
 * Versand „pending" ist (kein gültiger RESEND_API_KEY): Sobald der
 * Versand eingerichtet ist, kann der Nutzer die Mail erneut
 * anfordern; bis dahin wird der Zustand ehrlich geführt.
 */

const VERIFY_TTL_MS = 7 * 24 * 60 * 60_000; // 7 Tage
const RESET_TTL_MS = 60 * 60_000; // 60 Minuten (Vorgabe)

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

export async function sendResetMail(user: StoredUser): Promise<MailStatus> {
  const token = await createAuthToken(user.email, "reset", RESET_TTL_MS);
  const link = `${appBase()}/reset?token=${token}`;
  const mail = resetMail(firstName(user), link);
  const status = await sendMail({ to: user.email, ...mail });
  await noteMailStatus(user.email, status);
  return status;
}
