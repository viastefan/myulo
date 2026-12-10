/**
 * Inhaber-Konto (Stefan): Sein Master-Profil wird beim ersten
 * eingeloggten Aufruf aus den hinterlegten Angaben erzeugt
 * (owner-seed), damit er nach der Konto-Aktivierung sofort echte,
 * auf ihn bewertete Jobs sieht — ohne dass er die Registrierungs-
 * Form selbst ausfüllen muss.
 *
 * Die Angaben sind seine echten Fakten (dieselben, die als
 * sampleProfile in lib/ai.ts stehen). Das Geburtsdatum ist NICHT
 * hinterlegt — es wird nicht erfunden und bleibt leer.
 */

import { isAdminEmail, findUser, saveUser, type SessionUser } from "./auth";
import { sampleProfile } from "./ai";
import {
  loadMasterProfile,
  saveMasterProfile,
  type MasterProfile,
  type RegistrationInput,
} from "./profiles";

export const OWNER_REGISTRATION: RegistrationInput = {
  name: "Stefan Dirnberger",
  birthDate: "",
  whoAmI:
    "Ich bin Stefan Dirnberger, freier Webentwickler und Designer aus Kumhausen bei Landshut, selbstständig seit Juli 2023 und nur remote tätig.",
  whatIDo:
    "Ich baue Websites und Web-Apps für Unternehmen – von der ersten Idee bis zum Livegang.",
  whatICan:
    "Ich kann Next.js, React, TypeScript, Node.js und UI-Design, mit rund 7 Jahren Erfahrung.",
  whatIWant:
    "Ich will Remote-Freelance-Projekte ab Januar 2027 zu meinem Tagessatz von 160 €.",
};

/**
 * Stellt sicher, dass ein Admin-Konto (Stefan) ein Master-Profil
 * hat. Idempotent: Ein vorhandenes Profil wird nie überschrieben.
 * Gibt das Profil zurück (oder null für Nicht-Admins / bei Fehlern —
 * die App läuft dann mit dem bisherigen Verhalten weiter).
 */
export async function ensureOwnerProfile(
  user: SessionUser,
): Promise<MasterProfile | null> {
  if (!isAdminEmail(user.email)) return null;
  try {
    const existing = await loadMasterProfile(user.email);
    if (existing) return existing;
    const now = new Date().toISOString();
    const mp: MasterProfile = {
      ...OWNER_REGISTRATION,
      email: user.email.trim().toLowerCase(),
      // Sein echtes Profil (lib/ai.ts: „the founder's real profile").
      profile: { ...sampleProfile, name: OWNER_REGISTRATION.name },
      generatedBy: "owner-seed",
      createdAt: now,
      updatedAt: now,
    };
    await saveMasterProfile(mp);
    // Anzeigenamen des Kontos auf den echten Namen ziehen, wenn das
    // Konto per Code-Login mit E-Mail-Namen angelegt wurde (eingebaute
    // Konten ausgenommen — sie haben keine speicherbare Ablage).
    const stored = await findUser(user.email);
    if (stored && stored.name !== OWNER_REGISTRATION.name) {
      await saveUser({ ...stored, name: OWNER_REGISTRATION.name }).catch(
        () => undefined,
      );
    }
    return mp;
  } catch {
    return null;
  }
}
