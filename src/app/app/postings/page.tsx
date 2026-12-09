import Link from "next/link";
import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { allApplications, allJobs, loadMarketStore } from "@/lib/market";
import MyPostings from "@/components/MyPostings";
import { getLang } from "@/lib/i18n";

export default async function PostingsPage() {
  const lang = await getLang();
  const de = lang === "de";
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const store = await loadMarketStore();
  const email = user?.email.trim().toLowerCase() ?? "";
  const ownJobs = allJobs(store).filter((j) => j.clientEmail === email);
  const ownIds = new Set(ownJobs.map((j) => j.id));
  const received = allApplications(store).filter((a) => ownIds.has(a.jobId));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display t-h2 font-medium text-ink">{de ? "Deine Postings" : "Your postings"}</h1>
        <Link
          href="/app/posten"
          className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-medium text-night transition hover:bg-ink/85"
        >
          {de ? "Job posten" : "Post a job"}
        </Link>
      </div>
      <MyPostings jobs={ownJobs} applications={received} />
    </>
  );
}
