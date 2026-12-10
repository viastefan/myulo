import Link from "next/link";
import { cookies } from "next/headers";
import platformsData from "@/data/platforms.json";
import { getLang, type Lang } from "@/lib/i18n";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAlertStore } from "@/lib/alerts";
import {
  connectionGuide,
  connectionState,
  connectionSummary,
  ingestedPlatformKeys,
  platformKeys,
  type ConnectionState,
} from "@/lib/connections";
import { loadLiveJobsStore } from "@/lib/live-jobs";
import AccountAssistant, {
  type AssistPlatform,
} from "@/components/AccountAssistant";
import WhyMyuloCard from "@/components/WhyMyuloCard";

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

function groupsFor(lang: Lang): { key: string; title: string }[] {
  return [
    { key: "dach", title: "DACH" },
    { key: "international", title: "International" },
    { key: "nische", title: lang === "de" ? "Nischen" : "Niches" },
  ];
}

const platforms = platformsData.platforms as Platform[];

const CORE_IDS = [
  "freelancermap",
  "gulp-randstad-professional",
  "malt",
  "freelance-de",
  "upwork",
  "fiverr",
];

function PlatformRow({
  platform,
  lang,
  state,
}: {
  platform: Platform;
  lang: Lang;
  state: ConnectionState;
}) {
  const de = lang === "de";
  const isApiPlatform =
    platform.id === "freelancer-com" || platform.id === "remoteok";
  const guide = connectionGuide(state, platform, de);
  return (
    <li className="flex flex-col card p-5 sm:p-6">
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
      <p className="mt-1.5 text-sm leading-relaxed text-mist">
        {platform.description}
      </p>
      <p className="mt-1.5 text-[13px] text-fog">
        {platform.category} · {platform.volume}
      </p>
      {/* Ehrlicher Verbindungs-Flow (lib/connections.ts): was der
          Nutzer in seiner eigenen Sitzung tut — und was Myulo dann
          übernimmt. Kein Fake-„verbunden": „Verbunden" steht nur,
          wenn von dieser Plattform schon echte Jobs eingegangen sind. */}
      <p className="mt-3 text-[13px] leading-relaxed text-mist">
        {guide.userStep}
      </p>
      <p className="mt-1 text-[13px] leading-relaxed text-fog">
        {guide.agentStep}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
        {state === "connected" ? (
          <>
            <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-medium text-accent">
              {de ? "Verbunden" : "Connected"}
            </span>
            <Link
              href="/app/matches"
              className="glass-btn inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-sm font-medium"
            >
              {de ? "Jobs ansehen" : "View jobs"}
            </Link>
          </>
        ) : state === "ready" ? (
          <>
            <span className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs font-medium text-ink">
              {de ? "Bereit zur Verbindung" : "Ready to connect"}
            </span>
            {isApiPlatform ? (
              <Link
                href="/app/agent"
                className="glass-btn inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-sm font-medium"
              >
                {de ? "Per API verbinden" : "Connect via API"}
              </Link>
            ) : (
              <Link
                href="/app/alerts"
                className="glass-btn inline-flex min-h-[44px] items-center justify-center rounded-full px-4 py-2 text-sm font-medium"
              >
                {de ? "Per Alert verbinden" : "Connect via alert"}
              </Link>
            )}
          </>
        ) : (
          <>
            <span className="rounded-full bg-ink/[0.06] px-3 py-1 text-xs font-medium text-fog">
              {de ? "In Vorbereitung" : "In preparation"}
            </span>
            <button
              type="button"
              disabled
              className="inline-flex min-h-9 cursor-not-allowed items-center justify-center rounded-full bg-ink/[0.06] px-4 py-2 text-sm font-medium text-ink/40"
            >
              {de ? "Verbindung kommt bald" : "Connection coming soon"}
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export default async function PlattformenPage() {
  const lang = await getLang();
  const de = lang === "de";
  const groups = groupsFor(lang);
  // Echter Verbindungs-Stand dieses Nutzers: „verbunden" nur, wenn
  // über seine Alerts/Verbindungen schon Jobs dieser Plattform da sind.
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const alertStore = user
    ? await loadAlertStore(user.email)
    : { consent: { active: false, at: null }, matches: [] };
  const ingested = ingestedPlatformKeys(alertStore.matches);
  // Öffentliche Live-Feeds (Weg 4, lib/connections.ts): Stehen Jobs
  // einer Plattform im Live-Feed, gilt sie als verbunden — sie kommen
  // automatisch, ganz ohne eigene Sitzung des Nutzers.
  const liveStore = await loadLiveJobsStore();
  for (const p of platforms) {
    if (liveStore.jobs.some((j) => j.platformId === p.id)) {
      for (const k of platformKeys(p)) ingested.add(k);
    }
  }
  const summary = connectionSummary(platforms, ingested);
  const corePlatforms: AssistPlatform[] = CORE_IDS.map((id) =>
    platforms.find((p) => p.id === id),
  )
    .filter((p) => p !== undefined)
    .map((p) => ({ id: p.id, name: p.name, logo: p.logo }));
  return (
    <>
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Deine Plattformen" : "Your platforms"}
      </h1>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de
          ? "Einmal verbinden — neue Projekte kommen über deine eigenen Alerts und die öffentlichen Live-Feeds. Kein Scraping, keine Passwörter."
          : "Connect once — new projects arrive via your own alerts and the public live feeds. No scraping, no passwords."}
      </p>

      <AccountAssistant platforms={corePlatforms} />

      <p className="mt-8 flex items-center gap-2 text-sm font-medium text-ink">
        <span className="h-2 w-2 rounded-full bg-accent" />
        {de
          ? `${summary.connected} verbunden · ${summary.ready} bereit zur Verbindung · ${summary.planned} in Vorbereitung — von ${platforms.length} Plattformen`
          : `${summary.connected} connected · ${summary.ready} ready to connect · ${summary.planned} in preparation — of ${platforms.length} platforms`}
      </p>

      {/* Warum Myulo: die Positionierung „bessere Alternative" dezent
          im Produkt — eine Ansicht statt 48 Feeds, Score statt
          Werbung, Entwürfe statt Massenbewerbungen. */}
      <WhyMyuloCard de={de} />

      {groups.map((group) => {
        const items = platforms.filter((p) => p.group === group.key);
        if (items.length === 0) return null;
        return (
          <section key={group.key} className="mt-14">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl font-medium tracking-tight text-ink">
                {group.title}
              </h2>
              <span className="text-[13px] text-fog">
                {items.length}{" "}
                {items.length === 1
                  ? "Plattform"
                  : de
                    ? "Plattformen"
                    : "platforms"}
              </span>
            </div>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {items.map((platform) => (
                <PlatformRow
                  key={platform.id}
                  platform={platform}
                  lang={lang}
                  state={connectionState(platform, ingested)}
                />
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
