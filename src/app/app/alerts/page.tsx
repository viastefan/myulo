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
      <h1 className="font-display t-h2 font-medium text-ink">
        Connect alerts
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Your platforms send you alert emails anyway. With your consent,
        Myulo reads them and puts the projects — scored — into your view.
        No scraping, no password.
      </p>

      <AlertsPanel
        initialConsent={store.consent}
        initialMatches={store.matches}
      />
    </>
  );
}
