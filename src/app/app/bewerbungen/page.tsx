import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { allApplications, loadMarketStore } from "@/lib/market";
import DemoApplications from "@/components/DemoApplications";
import { getLang } from "@/lib/i18n";

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Bewerbungen: oben die echten Direkt-Bewerbungen des Marktplatzes
 * (Phase 2), darunter die Plattform-Bewerbungen (Demo-Daten).
 */
export default async function BewerbungenPage() {
  const lang = await getLang();
  const de = lang === "de";
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const own = allApplications(store).filter(
    (a) => a.freelancerEmail === email,
  );

  return (
    <>
      {own.length > 0 && (
        <section className="mb-12">
          <h1 className="font-display t-h2 font-medium text-ink">
            {de ? "Direkt-Bewerbungen auf Myulo" : "Direct applications on Myulo"}
          </h1>
          <div className="mt-6 flex flex-col gap-3">
            {own.map((a) => (
              <div key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 rounded-[24px] bg-panel p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-medium text-ink">
                    {a.jobTitle}
                  </p>
                  <p className="mt-0.5 text-sm text-ink/55">
                    {a.company} · {de ? "gesendet am" : "sent"} {formatDate(a.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-ink/10 px-3 py-1.5 text-xs font-medium text-ink">
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
      <DemoApplications />
    </>
  );
}
