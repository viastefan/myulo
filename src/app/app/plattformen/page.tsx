import Link from "next/link";
import platformsData from "@/data/platforms.json";

type Platform = {
  id: string;
  name: string;
  group: string;
  category: string;
  description: string;
  volume: string;
  priority: string;
  wave?: number;
  alert: boolean;
  api: boolean;
  logo?: string;
};

const groups: { key: string; title: string; hint: string }[] = [
  {
    key: "dach",
    title: "DACH",
    hint: "The project boards and marketplaces from Germany, Austria and Switzerland.",
  },
  {
    key: "international",
    title: "International",
    hint: "Worldwide platforms — filtered by Myulo to DACH clients and remote projects.",
  },
  {
    key: "nische",
    title: "Niches",
    hint: "Specialised platforms for specific skills, industries or working models.",
  },
];

const platforms = platformsData.platforms as Platform[];

function PlatformCard({ platform }: { platform: Platform }) {
  const isActive = platform.wave === 1 || platform.wave === 2;
  const isApiPlatform =
    platform.id === "freelancer-com" || platform.id === "remoteok";
  return (
    <article className="flex flex-col rounded-2xl bg-panel p-6 ring-1 ring-ink/8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {platform.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={platform.logo}
              alt=""
              className="h-6 w-auto max-w-28 shrink-0 object-contain partner-logo-strong"
            />
          ) : null}
          <h3 className="font-display truncate text-xl font-semibold text-ink">
            {platform.name}
          </h3>
        </div>
        {isActive ? (
          <span className="shrink-0 rounded-full bg-ink text-night px-3 py-1 text-xs font-bold">
            {isApiPlatform ? "API connection" : "Alert connection"}
          </span>
        ) : (
          <span className="shrink-0 rounded-full bg-ink/8 px-3 py-1 text-xs font-semibold text-mist ring-1 ring-ink/10">
            coming soon
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs font-semibold tracking-wider text-fog uppercase">
        {platform.category}
      </p>
      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-mist">
        {platform.description}
      </p>
      <p className="mt-3 text-sm text-fog">{platform.volume}</p>

      {isActive ? (
        <>
          {isApiPlatform ? (
            <button
              type="button"
              className="glass-btn mt-5 inline-flex min-h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold"
            >
              Connect via API
            </button>
          ) : (
            <Link
              href="/app/alerts"
              className="glass-btn mt-5 inline-flex min-h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-semibold"
            >
              Connect via alert
            </Link>
          )}
          <p className="mt-3 text-xs leading-relaxed text-fog">
            {isApiPlatform ? (
              <>
                The connection is planned via the official API of{" "}
                {platform.name} — new projects will then appear
                in your match list, with no alert forwarding at all.
              </>
            ) : (
              <>
                You set up a project alert on {platform.name} and
                forward it to your personal Myulo address. Myulo does
                the rest.
                {platform.api
                  ? " An official API exists and will be connected next."
                  : ""}
              </>
            )}
          </p>
        </>
      ) : (
        <>
          <button
            type="button"
            disabled
            className="mt-5 inline-flex min-h-9 cursor-not-allowed items-center justify-center rounded-full bg-ink/8 px-4 py-2 text-sm font-semibold text-fog ring-1 ring-ink/10"
          >
            Connection coming soon
          </button>
          <p className="mt-3 text-xs leading-relaxed text-fog">
            This platform is on the list but not connected yet.
            We will let you know as soon as it is available.
          </p>
        </>
      )}
    </article>
  );
}

export default function PlattformenPage() {
  const activeCount = platforms.filter(
    (p) => p.wave === 1 || p.wave === 2,
  ).length;
  return (
    <>
      <h1 className="font-display t-h2 font-semibold text-ink">
        Your platforms
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        This is how the connection is meant to work: you connect your platforms
        once, new projects come from your own project alerts.
        No scraping, no sharing passwords. Everything on this page is
        demo data.
      </p>
      <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-ink text-night px-4 py-2 text-sm font-semibold ring-1 ring-ink/40">
        <span className="h-2 w-2 rounded-full bg-ink" />
        {activeCount} of {platforms.length} platforms actively connected
      </p>

      {groups.map((group) => {
        const items = platforms.filter((p) => p.group === group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
                {group.title}
              </h2>
              <span className="text-sm text-fog">
                {items.length}{" "}
                {items.length === 1 ? "platform" : "platforms"}
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-fog">
              {group.hint}
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {items.map((platform) => (
                <PlatformCard key={platform.id} platform={platform} />
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
