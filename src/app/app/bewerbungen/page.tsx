import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { allApplications, allRequests, loadMarketStore } from "@/lib/market";
import { listDrafts } from "@/lib/claude-actions";
import { categoryLabel, type CategoryKey } from "@/lib/categories";
import DemoApplications from "@/components/DemoApplications";
import AssistantDrafts from "@/components/AssistantDrafts";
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
  const requests = allRequests(store).filter(
    (r) => r.freelancerEmail === email,
  );
  const assistantDrafts = email ? await listDrafts(email) : [];

  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Bewerbungen" : "Applications"}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de
          ? "Direkt-Anfragen, vorbereitete Entwürfe und deine gesendeten Bewerbungen — alles an einem Ort, mit Status."
          : "Direct requests, prepared drafts and your sent applications — everything in one place, with status."}
      </p>
      {requests.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-ink">
            {de ? "Direkt-Anfragen von Auftraggebern" : "Direct requests from clients"}
          </h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-mist">
            {de
              ? "Diese Auftraggeber haben dich über den Client-Chat direkt angefragt — ihre Anfrage ist die umgekehrte Bewerbung."
              : "These clients requested you directly through the client chat — their request is the reversed application."}
          </p>
          <div className="mt-6 flex flex-col gap-3">
            {requests.map((r) => (
              <div key={r.id} className="card p-5 sm:p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-display text-[15px] font-medium text-ink">
                    {r.clientName}
                    <span className="ml-2 text-sm font-normal text-fog">
                      {de ? "gesendet am" : "sent"} {formatDate(r.createdAt)}
                    </span>
                  </p>
                  <span className="flex flex-wrap gap-1.5">
                    {r.briefing && (
                      <span className="rounded-full bg-petrol/10 px-3 py-1.5 text-xs font-semibold text-petrol">
                        {de ? "Strukturiertes Briefing" : "Structured briefing"}
                      </span>
                    )}
                    <span className="rounded-full bg-petrol px-3 py-1.5 text-xs font-semibold text-white">
                      {de ? "Neue Anfrage" : "New request"}
                    </span>
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink">{r.need}</p>
                <p className="mt-1.5 text-sm text-fog">
                  {de
                    ? categoryLabel(r.category as CategoryKey).de
                    : categoryLabel(r.category as CategoryKey).en}
                  {r.budgetMax > 0 ? ` · ${de ? "Budget bis" : "budget up to"} €${r.budgetMax} ${de ? "/ Tag" : "/ day"}` : ""}
                  {r.start ? ` · ${de ? "Start" : "start"}: ${r.start}` : ""}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
      <AssistantDrafts drafts={assistantDrafts} />
      {own.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-ink">
            {de ? "Direkt-Bewerbungen auf Myulo" : "Direct applications on Myulo"}
          </h2>
          <div className="mt-6 flex flex-col gap-3">
            {own.map((a) => (
              <div key={a.id} className="flex flex-wrap items-baseline justify-between gap-2 card p-5 sm:p-6">
                <div className="min-w-0">
                  <p className="font-display text-[15px] font-medium text-ink">
                    {a.jobTitle}
                  </p>
                  <p className="mt-0.5 text-sm text-fog">
                    {a.company} · {de ? "gesendet am" : "sent"} {formatDate(a.createdAt)}
                  </p>
                </div>
                <span className="flex items-center gap-2">
                  {a.via === "claude" && (
                    <span className="rounded-full bg-petrol px-3 py-1.5 text-xs font-semibold text-white">
                      via Claude
                    </span>
                  )}
                  <span className="rounded-full bg-ink/10 px-3 py-1.5 text-xs font-medium text-ink">
                    {a.status}
                  </span>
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
