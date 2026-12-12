import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { allTeamRequests, loadMarketStore } from "@/lib/market";
import TeamRequestForm from "@/components/TeamRequestForm";
import { getLang } from "@/lib/i18n";

/**
 * Team-Bereich (Masterplan Kap. 20.8, Phase 1): die ehrliche Grundlage
 * der Team-Aufträge. Der Client koordiniert ein Projekt, ohne selbst
 * mitzuarbeiten; Freelancer wirken als Mitwirkende mit. In Phase 1
 * werden Team-Anfragen nur vorgemerkt (echt gespeichert) — die
 * automatische Zusammenstellung folgt auf den Marktplatz.
 */
export default async function TeamPage() {
  const lang = await getLang();
  const de = lang === "de";
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const role = user?.role ?? "freelancer";
  const isClient = role === "client";
  const store = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const mine = allTeamRequests(store).filter((t) => t.email === email);

  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Ein Auftrag. Ein Team." : "One job. One team."}
      </h1>
      <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">
        {de
          ? "Manche Vorhaben brauchen keine Einzelperson, sondern ein Team. Du beschreibst, was entstehen soll — Myulo stellt dir ein Team aus geprüften Freelancern zusammen. Du koordinierst das Projekt, das Team liefert."
          : "Some projects don't need one person — they need a team. You describe what needs to be built — Myulo assembles a team of vetted freelancers for you. You coordinate the project, the team delivers."}
      </p>

      {/* Rollen: scharf getrennt — Client koordiniert, Freelancer wirken mit */}
      <div className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
        <div className="card px-5 py-5">
          <p className="font-display text-[15px] font-semibold text-ink">
            {de ? "Client — koordiniert" : "Client — coordinates"}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-mist">
            {de
              ? "Du planst, entscheidest und nimmst ab. Du arbeitest nicht mit — und wirst im Projekt nicht als Mitglied gezählt."
              : "You plan, decide and sign off. You don't work along — and you're not counted as a member of the project."}
          </p>
        </div>
        <div className="card px-5 py-5">
          <p className="font-display text-[15px] font-semibold text-ink">
            {de ? "Freelancer — wirken mit" : "Freelancers — contribute"}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-mist">
            {de
              ? "Jeder mit eigenem Konto, eigener Rolle und aktiver Zusage. Niemand wird still in ein Team gebucht."
              : "Each with their own account, their own role and an active confirmation. Nobody is booked into a team silently."}
          </p>
        </div>
      </div>

      <div className="mt-10 max-w-xl rounded-[20px] bg-berry/10 px-5 py-4 ring-1 ring-berry/25">
        <p className="text-sm leading-relaxed text-ink">
          {de
            ? "Team-Aufträge sind in Entwicklung und folgen auf den direkten Marktplatz. Deine Anfrage wird echt vorgemerkt — wir schreiben dir, sobald die ersten Teams zusammengestellt werden."
            : "Team jobs are in development and follow the direct marketplace. Your request is genuinely saved — we'll email you as soon as the first teams are being assembled."}
        </p>
      </div>

      <h2 className="font-display mt-12 text-lg font-medium text-ink">
        {isClient
          ? de
            ? "Team-Anfrage vormerken"
            : "Save a team request"
          : de
            ? "Als Mitwirkende:r vormerken"
            : "Register as a contributor"}
      </h2>
      <TeamRequestForm role={role} />

      {mine.length > 0 && (
        <>
          <h2 className="font-display mt-14 text-lg font-medium text-ink">
            {de ? "Deine Vormerkungen" : "Your saved requests"}
          </h2>
          <div className="mt-5 flex max-w-3xl flex-col gap-3">
            {mine.map((t) => (
              <div key={t.id} className="card px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-display text-[15px] font-medium text-ink">
                    {t.kind === "client"
                      ? t.project.length > 90
                        ? `${t.project.slice(0, 90)}…`
                        : t.project
                      : t.roles}
                  </p>
                  <span className="rounded-full bg-ink/10 px-2.5 py-1 text-xs font-medium text-mist">
                    {de ? "Vorgemerkt — in Entwicklung" : "Saved — in development"}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] text-fog">
                  {[
                    t.kind === "client" && t.teamSize > 0
                      ? `${t.teamSize} ${de ? "Personen" : "people"}`
                      : null,
                    t.kind === "client" && t.roles ? t.roles : null,
                    t.start || null,
                    new Date(t.createdAt).toLocaleDateString(de ? "de-DE" : "en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
