import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken, isAdminEmail } from "@/lib/auth";
import { loadAdminData } from "@/lib/admin";
import { formatSourceLine } from "@/lib/source";
import { getLang } from "@/lib/i18n";

export const dynamic = "force-dynamic";

const sectionClass = "mt-10 pt-2";
const fmt = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function fmtDate(iso: string | null): string {
  if (!iso) return "–";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "–" : fmt.format(d);
}

/**
 * Admin area — only for Stefan's account. One quiet overview of everything
 * that flows together: waitlist signups, registered users and the alert
 * activity (consents + matches) from the same Blob store.
 */
export default async function AdminPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!user) redirect("/login");
  if (!isAdminEmail(user.email)) redirect("/app");

  const lang = await getLang();
  const de = lang === "de";
  const data = await loadAdminData();
  const totalAlertMatches = data.alerts.reduce((n, a) => n + a.matchCount, 0);

  return (
    <div>
      <h1 className="font-display t-h2 font-medium text-ink">Admin</h1>
      <p className="mt-2 text-mist">
        {de ? "Warteliste, Nutzer und Alert-Aktivität — eine Datenbasis, keine Inseln." : "Waitlist, users and alert activity — one data basis, no islands."}
      </p>

      {!data.storageConnected && (
        <div className="mt-8 card p-5 sm:p-6">
          <h2 className="font-display text-lg font-medium text-ink">
            {de ? "Speicher noch nicht verbunden" : "Storage not connected yet"}
          </h2>
          <p className="mt-2 leading-relaxed text-mist">
            {de ? (
              <>
                Der Blob-Store ist noch nicht mit diesem Projekt verbunden,
                deshalb können Einträge und Registrierungen nicht gespeichert
                oder gelistet werden. Verbinde den vorhandenen Blob-Store mit
                dem Vercel-Projekt{" "}
                <span className="font-medium text-ink">myulo-r48e</span>{" "}
                (Storage → Connect) — das setzt{" "}
                <span className="font-medium text-ink">
                  BLOB_READ_WRITE_TOKEN
                </span>{" "}
                automatisch. Die eingebauten Konten (Demo + dein Testkonto)
                funktionieren schon ohne ihn.
              </>
            ) : (
              <>
                The Blob store is not connected to this project yet, so signups
                and registrations cannot be stored or listed. Connect the
                existing Blob store to the Vercel project{" "}
                <span className="font-medium text-ink">myulo-r48e</span>{" "}
                (Storage → Connect) — that sets{" "}
                <span className="font-medium text-ink">
                  BLOB_READ_WRITE_TOKEN
                </span>{" "}
                automatically. The built-in accounts (demo + your test account)
                already work without it.
              </>
            )}
          </p>
        </div>
      )}

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          { label: de ? "Wartelisten-Einträge" : "Waitlist signups", value: data.waitlist.length },
          { label: de ? "Registrierte Nutzer" : "Registered users", value: data.users.length },
          { label: de ? "Alert-Matches" : "Alert matches", value: totalAlertMatches },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="card p-5 sm:p-6"
          >
            <p className="font-display text-4xl font-medium tracking-tight text-ink">
              {kpi.value}
            </p>
            <p className="mt-2 text-sm font-medium text-ink">{kpi.label}</p>
          </div>
        ))}
      </div>

      <section className={sectionClass}>
        <h2 className="font-display text-lg font-medium text-ink">
          {de ? "Warteliste" : "Waitlist"}
        </h2>
        {data.waitlist.length === 0 ? (
          <p className="mt-3 text-mist">{de ? "Noch keine Einträge gespeichert." : "No signups stored yet."}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1.5">
            {data.waitlist.map((e) => (
              <li
                key={`${e.email}-${e.ts}`}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
              >
                <span className="min-w-0">
                  <span className="font-medium text-ink">{e.name}</span>{" "}
                  <span className="text-mist">{e.email}</span>
                  {e.source && (
                    <span className="block text-sm text-fog">
                      {formatSourceLine(e.source)}
                    </span>
                  )}
                </span>
                <span className="text-sm text-fog">{fmtDate(e.ts)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-lg font-medium text-ink">
          {de ? "Registrierte Nutzer" : "Registered users"}
        </h2>
        <p className="mt-2 text-sm text-mist">
          {de
            ? "Plus die eingebauten Konten: demo@myulo.de (öffentliche Demo) und dein Testkonto."
            : "Plus the built-in accounts: demo@myulo.de (public demo) and your test account."}
        </p>
        {data.users.length === 0 ? (
          <p className="mt-3 text-mist">{de ? "Noch keine registrierten Nutzer gespeichert." : "No registered users stored yet."}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-1.5">
            {data.users.map((u) => (
              <li
                key={u.email}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
              >
                <span className="min-w-0">
                  <span className="font-medium text-ink">{u.name}</span>{" "}
                  <span className="text-mist">{u.email}</span>
                </span>
                <span className="text-sm text-fog">
                  {de ? "seit" : "since"} {fmtDate(u.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={sectionClass}>
        <h2 className="font-display text-lg font-medium text-ink">
          {de ? "Alerts & Anfragen" : "Alerts & inquiries"}
        </h2>
        {data.alerts.length === 0 ? (
          <p className="mt-3 text-mist">
            {de
              ? "Noch keine Alert-Aktivität — Einwilligungen und Matches aus weitergeleiteten Plattform-Alerts erscheinen hier pro Nutzer."
              : "No alert activity yet — consents and matches from forwarded platform alerts will appear here per user."}
          </p>
        ) : (
          <ul className="mt-4 flex flex-col gap-5">
            {data.alerts.map((a) => (
              <li key={a.email}>
                <p className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
                  <span className="font-medium text-ink">{a.email}</span>
                  <span className="text-sm text-fog">
                    {de ? "Einwilligung" : "Consent"}: {a.consentActive ? (de ? "aktiv" : "active") : de ? "inaktiv" : "inactive"}
                    {a.consentAt ? ` · ${de ? "seit" : "since"} ${fmtDate(a.consentAt)}` : ""} ·{" "}
                    {a.matchCount} Matches
                  </span>
                </p>
                {a.latestTitles.length > 0 && (
                  <p className="mt-1 text-sm text-mist">
                    {de ? "Neueste" : "Latest"}: {a.latestTitles.join(" · ")}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
