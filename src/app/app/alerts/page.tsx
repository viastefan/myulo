import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import AlertsPanel from "@/components/AlertsPanel";

export default async function AlertsPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };

  return (
    <>
      <h1 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
        Alerts verbinden
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        So kommen deine Projekte zu Myulo – durch die Vordertür: Deine
        Plattformen schicken dir ohnehin Alert-Mails. Myulo wertet sie mit
        deiner ausdrücklichen Einwilligung aus und legt die Projekte
        bewertet in deine Ansicht. Kein Scraping, kein Passwort, kein
        Auto-Versand.
      </p>

      <AlertsPanel
        initialConsent={store.consent}
        initialMatches={store.matches}
      />
    </>
  );
}
