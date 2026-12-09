import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import AlertsPanel from "@/components/AlertsPanel";
import { getLang } from "@/lib/i18n";

export default async function AlertsPage() {
  const lang = await getLang();
  const de = lang === "de";
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };

  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Alerts verbinden" : "Connect alerts"}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de
          ? "Deine Plattformen senden dir ohnehin Alert-Mails. Mit deiner Zustimmung liest Myulo sie und legt die Projekte — bewertet — in deine Ansicht. Kein Scraping, kein Passwort."
          : "Your platforms send you alert emails anyway. With your consent, Myulo reads them and puts the projects — scored — into your view. No scraping, no password."}
      </p>

      <AlertsPanel
        initialConsent={store.consent}
        initialMatches={store.matches}
      />
    </>
  );
}
