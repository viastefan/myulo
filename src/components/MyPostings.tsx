"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { DirectApplication, DirectJob } from "@/lib/market";
import { Button, EmptyState } from "@/components/ui";
import { ScoreRing, ScoreSheet } from "@/components/ScoreRing";
import TrustRecordList from "@/components/TrustRecord";
import { trustRecordFor, trustSummary } from "@/lib/trust-record";
import { ScoreDetail } from "@/components/ScoreDetail";
import { useLang } from "@/components/Lang";
import {
  demoMarketFreelancer,
  flowOrder,
  newFreelancerRecord,
  scoreFreelancerForJob,
  type ScoreBreakdown,
} from "@/lib/score";
import {
  computeAiEfficiency,
  type AiEfficiencyBreakdown,
} from "@/lib/ai-efficiency";
import {
  AiEfficiencyBadge,
  AiEfficiencySheet,
} from "@/components/AiEfficiency";

/** Datensatz zu einer Bewerbung: Demo-Freelancer mit Historie, sonst neutraler Neueinstieg. */
function recordFor(email: string) {
  return email.trim().toLowerCase() === demoMarketFreelancer.email
    ? demoMarketFreelancer
    : { ...newFreelancerRecord, name: "", email };
}

type ScoredApplication = {
  application: DirectApplication;
  breakdown: ScoreBreakdown;
  score: number;
  flowRequests: number;
  /** AI Efficiency Score des Freelancers (Kap. 19) — eigenständiger
   *  Wert neben der Passung, für Clients bei jeder Bewerbung sichtbar. */
  efficiency: AiEfficiencyBreakdown;
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function PostingBlock({
  job,
  applications,
}: {
  job: DirectJob;
  applications: DirectApplication[];
}) {
  const router = useRouter();
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sheetApp, setSheetApp] = useState<ScoredApplication | null>(null);
  const [effApp, setEffApp] = useState<ScoredApplication | null>(null);
  const [trustOpen, setTrustOpen] = useState<string | null>(null);
  const [detailApp, setDetailApp] = useState<ScoredApplication | null>(null);

  // Freelancer-Score je Bewerbung (dieselbe Engine, gespiegelt) und
  // faire Reihenfolge: Unter Gleichauf-Liegenden (Band ±5) steht
  // vorne, wer zuletzt weniger Anfragen bekam (konstanter Flow).
  const scored: ScoredApplication[] = flowOrder(
    applications.map((a) => {
      const record = recordFor(a.freelancerEmail);
      const breakdown = scoreFreelancerForJob(job, record);
      return {
        application: a,
        breakdown,
        score: breakdown.total,
        flowRequests: record.requestsLast7Days,
        efficiency: computeAiEfficiency(record.aiUsage),
      };
    }),
  );

  async function toggleStatus() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/market/jobs", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          id: job.id,
          status: job.status === "open" ? "closed" : "open",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "That didn't work.");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "That didn't work.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="animate-row-in card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-lg font-medium text-ink sm:text-xl">
            {job.title}
          </h2>
          <p className="mt-1 text-sm text-fog">
            {job.remote} · {job.duration} · €{job.budgetMin}–€{job.budgetMax} / day
            {job.category === "quick" ? " · Quick job" : ""}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1.5 text-xs font-medium ${
            job.status === "open"
              ? "bg-accent/15 text-accent"
              : "bg-ink/8 text-mist"
          }`}
        >
          {job.status === "open" ? "Open" : "Closed"}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="inline-flex min-h-[44px] items-center rounded-full bg-ink px-5 text-sm font-medium text-night transition hover:bg-ink/85"
        >
          {applications.length}{" "}
          {applications.length === 1 ? "application" : "applications"}
        </button>
        <button
          type="button"
          onClick={toggleStatus}
          disabled={busy}
          className="inline-flex min-h-[44px] items-center rounded-full bg-ink/6 px-5 text-sm font-medium text-ink transition hover:bg-ink/10 disabled:opacity-50"
        >
          {busy ? "One moment …" : job.status === "open" ? "Close posting" : "Reopen posting"}
        </button>
      </div>
      {error && (
        <p className="mt-3 text-sm text-error" role="alert">
          {error}
        </p>
      )}

      {open && (
        <div className="mt-5 flex flex-col gap-1.5 rounded-2xl bg-ink/[0.03] px-5 py-2">
          {scored.length === 0 && (
            <p className="py-5 text-[15px] text-mist">
              {lang === "de" ? "Noch keine Bewerbungen." : "No applications yet."}
            </p>
          )}
          {scored.map(({ application: a, breakdown, efficiency }) => (
            <div key={a.id} className="flex items-start gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-[15px] font-medium text-ink">
                  {a.freelancerName}
                  <span className="ml-2 text-sm font-normal text-fog">
                    {formatDate(a.createdAt)}
                  </span>
                </p>
                <p className="mt-1 text-sm leading-relaxed text-mist">{a.message}</p>
                {(() => {
                  const record = trustRecordFor(a.freelancerEmail);
                  const sum = trustSummary(record);
                  if (record.projects.length === 0) return null;
                  const expanded = trustOpen === a.id;
                  return (
                    <div className="mt-2.5">
                      <button
                        type="button"
                        onClick={() => setTrustOpen(expanded ? null : a.id)}
                        className="inline-flex min-h-[36px] items-center gap-2 rounded-full bg-petrol/[0.08] px-3.5 text-[13px] font-semibold text-petrol transition hover:bg-petrol/[0.14]"
                      >
                        {lang === "de"
                          ? `Trust Record · ${sum.verified} verifiziert`
                          : `Trust Record · ${sum.verified} verified`}
                        <span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
                      </button>
                      {expanded && (
                        <div className="mt-3">
                          <TrustRecordList projects={record.projects} de={lang === "de"} compact />
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              <span className="flex shrink-0 flex-col items-center gap-1">
                <ScoreRing
                  score={breakdown.total}
                  onTap={() =>
                    setSheetApp({
                      application: a,
                      breakdown,
                      score: breakdown.total,
                      flowRequests: recordFor(a.freelancerEmail).requestsLast7Days,
                      efficiency,
                    })
                  }
                />
                <span className="text-[11px] font-medium tracking-wide text-fog uppercase">
                  {lang === "de" ? "Passung" : "Fit"}
                </span>
                <span className="mt-1.5">
                  <AiEfficiencyBadge
                    total={efficiency.total}
                    compact
                    onTap={() =>
                      setEffApp({
                        application: a,
                        breakdown,
                        score: breakdown.total,
                        flowRequests: recordFor(a.freelancerEmail)
                          .requestsLast7Days,
                        efficiency,
                      })
                    }
                  />
                </span>
                <span className="text-[11px] font-medium tracking-wide text-fog uppercase">
                  {lang === "de" ? "KI-Effizienz" : "AI efficiency"}
                </span>
              </span>
            </div>
          ))}
          {scored.length > 1 && (
            <p className="pb-4 text-[13px] leading-relaxed text-fog">
              {lang === "de"
                ? "Reihenfolge: Score zuerst — unter Gleichauf-Liegenden verteilt der konstante Flow fair, wer zuletzt weniger Anfragen bekam, steht vorne."
                : "Order: score first — among equals, the constant flow shares fairly: whoever received fewer requests lately comes first."}
            </p>
          )}
        </div>
      )}

      {sheetApp && (
        <ScoreSheet
          title={sheetApp.application.freelancerName}
          subtitle={job.title}
          breakdown={sheetApp.breakdown}
          onClose={() => setSheetApp(null)}
          onShowDetail={() => {
            setDetailApp(sheetApp);
            setSheetApp(null);
          }}
        />
      )}
      {detailApp && (
        <ScoreDetail
          title={detailApp.application.freelancerName}
          subtitle={job.title}
          breakdown={detailApp.breakdown}
          flowRequests={detailApp.flowRequests}
          onClose={() => setDetailApp(null)}
        />
      )}
      {effApp && (
        <AiEfficiencySheet
          title={effApp.application.freelancerName}
          breakdown={effApp.efficiency}
          onClose={() => setEffApp(null)}
        />
      )}
    </article>
  );
}

export default function MyPostings({
  jobs,
  applications,
}: {
  jobs: DirectJob[];
  applications: DirectApplication[];
}) {
  if (jobs.length === 0) {
    return (
      <EmptyState
        className="mt-8"
        text="Nothing posted yet — your first job takes a minute, also a small quick one."
        action={
          <Button href="/app/posten" variant="petrol">
            Post a job
          </Button>
        }
      />
    );
  }
  return (
    <div className="mt-6 flex flex-col gap-3">
      {jobs.map((job) => (
        <PostingBlock
          key={job.id}
          job={job}
          applications={applications.filter((a) => a.jobId === job.id)}
        />
      ))}
    </div>
  );
}
