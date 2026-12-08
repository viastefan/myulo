import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import { demoMatches } from "@/lib/data";
import MatchList from "@/components/MatchList";

export default async function MatchesPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const ownMatches = store.matches;
  const allMatches = [...ownMatches, ...demoMatches];

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="font-display t-h2 font-semibold text-ink">
          Your matches today
        </h1>
        <p className="text-sm text-fog">
          {ownMatches.length > 0
            ? `${ownMatches.length} from your alerts · plus demo data`
            : "4 of 128 projects match you"}
        </p>
      </div>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {ownMatches.length > 0 ? (
          <>
            At the top are the projects from your own alerts (badge “From
            your alert”), below them demo data as an example of what your one
            view looks like.
          </>
        ) : (
          <>
            Demo data: this is what your one view looks like. Later, the real
            projects from your platform alerts will arrive here — filtered,
            scored and with a reason.{" "}
            <a
              href="/app/alerts"
              className="font-semibold text-ink underline decoration-ink/30 underline-offset-4 transition hover:decoration-ink"
            >
              Connect alerts now
            </a>
          </>
        )}
      </p>

      <MatchList matches={allMatches} />
    </>
  );
}
