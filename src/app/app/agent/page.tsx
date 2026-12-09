import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { loadAgentSettings } from "@/lib/agent";
import { loadAlertStore } from "@/lib/alerts";
import { GUARANTEE_TARGETS, matchesAboveThreshold } from "@/lib/guarantee";
import { demoApplications, demoMatches } from "@/lib/data";
import platformData from "@/data/platforms.json";
import DemoBadge from "@/components/DemoBadge";
import AgentSettings from "@/components/AgentSettings";

export const metadata = { title: "Agent" };

type ActivityItem = {
  kind: "Scored" | "Draft prepared" | "Application sent" | "Reply received";
  text: string;
  accent: boolean;
};

/**
 * Der Agent-Bereich: erklärt und steuert das Sitzungs-Modell.
 * Einstellungen sind echt und persistent (Blob); die Aktivität wird
 * aus den vorhandenen Match-/Bewerbungsdaten abgeleitet (Demo).
 */
export default async function AgentPage() {
  const cookieStore = await cookies();
  const user = verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  const email = user?.email ?? "";
  const [settings, alertStore] = await Promise.all([
    loadAgentSettings(email),
    loadAlertStore(email),
  ]);

  const allPlatforms = platformData.platforms as unknown as Array<{
    id: string;
    name: string;
    logo: string;
    group: string;
  }>;
  const CORE_IDS = ["freelancermap", "gulp-randstad-professional", "malt", "freelance-de", "upwork", "fiverr"];
  const corePlatforms = CORE_IDS.map((id) =>
    allPlatforms.find((pl) => pl.id === id),
  )
    .filter((pl) => pl !== undefined)
    .map((pl) => ({ id: pl.id, name: pl.name, logo: pl.logo }));

  const scored: ActivityItem[] = [...alertStore.matches, ...demoMatches]
    .sort((a, b) => b.score - a.score)
    .map((m) => ({
      kind: "Scored" as const,
      text: `${m.title} — ${m.score}% · ${m.platform}`,
      accent: false,
    }));
  const applied: ActivityItem[] = demoApplications.map((a) => ({
    kind:
      a.status === "Sent"
        ? ("Application sent" as const)
        : a.status === "Reply received"
          ? ("Reply received" as const)
          : ("Draft prepared" as const),
    text: `${a.project} · ${a.platform}`,
    accent: a.status === "Sent" || a.status === "Reply received",
  }));
  const activity = [...applied, ...scored];
  const guaranteeDelivered = matchesAboveThreshold(
    [...alertStore.matches, ...demoMatches],
    settings.minScore,
  );
  const guaranteePct = Math.min(
    100,
    Math.round((guaranteeDelivered / GUARANTEE_TARGETS.pro) * 100),
  );

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display t-page text-ink">
          Your agent works in your session.
        </h1>
        <DemoBadge />
      </div>
      <p className="mt-3 max-w-xl leading-relaxed text-mist">
        Connect each platform once — the agent collects new projects live,
        scores them against your profile and applies directly, inside the
        guardrails you set here.
      </p>

      <div className="mt-8">
        <AgentSettings initial={settings} corePlatforms={corePlatforms} />
      </div>

      <section className="mt-5 rounded-[20px] bg-panel p-5 ring-1 ring-ink/8 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-lg font-medium text-ink">
            Match guarantee
          </h2>
          <span className="text-sm text-fog">Pro target · Demo data</span>
        </div>
        <p className="mt-2 font-display text-xl font-medium text-ink">
          {guaranteeDelivered} of {GUARANTEE_TARGETS.pro} matches above
          your {settings.minScore}% threshold — delivered this month.
        </p>
        <div
          className="mt-4 h-2 overflow-hidden rounded-full bg-ink/10"
          role="img"
          aria-label={`Guarantee: ${guaranteeDelivered} of ${GUARANTEE_TARGETS.pro} matches delivered`}
        >
          <div
            className="h-full rounded-full bg-accent"
            style={{ width: `${guaranteePct}%` }}
          />
        </div>
        <p className="mt-3 text-sm leading-relaxed text-mist">
          If a paid month ends below the target, that month is free — it
          extends at no charge until the matches are there. The guarantee
          covers matches above your threshold, never replies or contracts.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-display text-lg font-medium text-ink">
          Latest activity
        </h2>
        <ul className="mt-3 divide-y divide-ink/6 rounded-[20px] bg-panel px-5 ring-1 ring-ink/8 sm:px-6">
          {activity.map((item, i) => (
            <li key={i} className="flex items-center gap-3 py-3.5">
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  item.accent ? "bg-accent" : "bg-ink/25"
                }`}
              />
              <span className="w-36 shrink-0 text-sm font-medium text-ink">
                {item.kind}
              </span>
              <span className="min-w-0 truncate text-sm text-mist">
                {item.text}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-fog">
          Demo data — your real activity appears here as soon as the agent
          runs in your sessions.
        </p>
      </section>
    </>
  );
}
