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

const groups: { key: string; title: string }[] = [
  { key: "dach", title: "DACH" },
  { key: "international", title: "International" },
  { key: "nische", title: "Niches" },
];

const platforms = platformsData.platforms as Platform[];

function PlatformRow({ platform }: { platform: Platform }) {
  const isActive = platform.wave === 1 || platform.wave === 2;
  const isApiPlatform =
    platform.id === "freelancer-com" || platform.id === "remoteok";
  return (
    <li className="flex flex-col rounded-[24px] bg-panel p-5 sm:p-6">
      {/* Logo gross und frei stehend — kein Hintergrund, Originalfarben. */}
      <div className="flex min-h-[36px] items-center">
        {platform.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={platform.logo}
            alt={platform.name}
            className="max-h-9 w-auto max-w-[150px] object-contain partner-logo-strong"
          />
        ) : (
          <h3 className="font-display text-xl font-semibold text-ink">
            {platform.name}
          </h3>
        )}
      </div>
      {platform.logo ? (
        <h3 className="font-display mt-3 text-[15px] font-medium text-ink">
          {platform.name}
        </h3>
      ) : null}
      <p className="mt-1.5 text-sm leading-relaxed text-ink/70">
        {platform.description}
      </p>
      <p className="mt-1.5 text-[13px] text-ink/50">
        {platform.category} · {platform.volume}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
        {isActive ? (
          <>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
              {isApiPlatform ? "API connection" : "Alert connection"}
            </span>
            {isApiPlatform ? (
              <Link
                href="/app/agent"
                className="glass-btn inline-flex min-h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-medium"
              >
                Connect via API
              </Link>
            ) : (
              <Link
                href="/app/alerts"
                className="glass-btn inline-flex min-h-9 items-center justify-center rounded-full px-4 py-2 text-sm font-medium"
              >
                Connect via alert
              </Link>
            )}
          </>
        ) : (
          <>
            <span className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs font-medium text-ink/55">
              Coming soon
            </span>
            <button
              type="button"
              disabled
              className="inline-flex min-h-9 cursor-not-allowed items-center justify-center rounded-full bg-ink/[0.06] px-4 py-2 text-sm font-medium text-ink/40"
            >
              Connection coming soon
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default function PlattformenPage() {
  const activeCount = platforms.filter(
    (p) => p.wave === 1 || p.wave === 2,
  ).length;
  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        Your platforms
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        Connect once — new projects arrive via your own alerts. No
        scraping, no passwords.
      </p>
      <p className="mt-5 flex items-center gap-2 text-sm font-medium text-ink">
        <span className="h-2 w-2 rounded-full bg-accent" />
        {activeCount} of {platforms.length} platforms actively connected
      </p>

      {groups.map((group) => {
        const items = platforms.filter((p) => p.group === group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="mt-12">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-medium tracking-tight text-ink">
                {group.title}
              </h2>
              <span className="text-[13px] text-ink/50">
                {items.length}{" "}
                {items.length === 1 ? "platform" : "platforms"}
              </span>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {items.map((platform) => (
                <PlatformRow key={platform.id} platform={platform} />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
