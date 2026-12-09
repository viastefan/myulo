"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLang } from "@/components/Lang";
import type { AssistantDraft } from "@/lib/claude-actions";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Assistenten-Entwürfe in der Bewerbungs-Übersicht (Stufe D):
 * Was Claude über die API vorbereitet hat, ist hier sichtbar —
 * keine unsichtbaren Aktionen (Kap. 11.2). Offene Entwürfe lassen
 * sich direkt hier freigeben & senden; der Klick ist die Freigabe.
 * Gesendete Aktionen tragen ihre Kanal-Markierung („Via Claude").
 */
export default function AssistantDrafts({
  drafts,
}: {
  drafts: AssistantDraft[];
}) {
  const { lang } = useLang();
  const de = lang === "de";
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (drafts.length === 0) return null;

  const pending = drafts.filter((d) => d.status === "draft");
  const sent = drafts.filter((d) => d.status === "sent");

  async function approveAndSend(id: string) {
    setBusyId(id);
    setErrors((e) => ({ ...e, [id]: "" }));
    try {
      const res = await fetch("/api/claude-actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId: id }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!data.ok) {
        setErrors((e) => ({
          ...e,
          [id]: data.error ?? (de ? "Senden fehlgeschlagen." : "Sending failed."),
        }));
      } else {
        router.refresh();
      }
    } catch {
      setErrors((e) => ({
        ...e,
        [id]: de ? "Senden fehlgeschlagen." : "Sending failed.",
      }));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="mb-12">
      <h1 className="font-display t-h2 font-medium text-ink">
        {de ? "Vom Assistenten vorbereitet" : "Prepared by your assistant"}
      </h1>
      <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-ink/65">
        {de
          ? "Entwürfe, die Claude über deine Works-with-Claude-Schnittstelle erstellt hat. Nichts geht ohne deine Freigabe raus — und jede gesendete Aktion steht hier mit Kanal-Vermerk."
          : "Drafts Claude created through your Works with Claude interface. Nothing goes out without your approval — and every sent action is listed here with its channel noted."}
      </p>

      {pending.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
          {pending.map((d) => (
            <div
              key={d.id}
              className="rounded-[24px] bg-panel p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-display text-[15px] font-medium text-ink">
                  {d.jobTitle}
                  <span className="ml-2 text-sm font-normal text-ink/55">
                    {d.company} · {d.platform} · {de ? "Score" : "score"}{" "}
                    {d.score}
                  </span>
                </p>
                <span className="rounded-full bg-accent/15 px-3 py-1.5 text-xs font-semibold text-accent">
                  {d.approved
                    ? de
                      ? "Freigegeben — bereit zum Senden"
                      : "Approved — ready to send"
                    : de
                      ? "Wartet auf deine Freigabe"
                      : "Waiting for your approval"}
                </span>
              </div>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink/80">
                {d.message}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => approveAndSend(d.id)}
                  disabled={busyId === d.id}
                  className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-night transition disabled:opacity-50"
                >
                  {busyId === d.id
                    ? de
                      ? "Wird gesendet …"
                      : "Sending …"
                    : d.approved
                      ? de
                        ? "Jetzt senden"
                        : "Send now"
                      : de
                        ? "Freigeben & senden"
                        : "Approve & send"}
                </button>
                <span className="text-sm text-ink/55">
                  {de ? "Entwurf vom" : "Draft from"} {formatDate(d.createdAt)}{" "}
                  · via Claude
                </span>
              </div>
              {errors[d.id] && (
                <p className="mt-3 text-sm text-error">{errors[d.id]}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {sent.length > 0 && (
        <div className="mt-6 flex flex-col gap-3">
          {sent.map((d) => (
            <div
              key={d.id}
              className="flex flex-wrap items-baseline justify-between gap-2 rounded-[24px] bg-panel p-5 sm:p-6"
            >
              <div className="min-w-0">
                <p className="font-display text-[15px] font-medium text-ink">
                  {d.jobTitle}
                </p>
                <p className="mt-0.5 text-sm text-ink/55">
                  {d.company} · {d.platform} ·{" "}
                  {de ? "gesendet am" : "sent"}{" "}
                  {d.sentAt ? formatDate(d.sentAt) : "–"}
                </p>
              </div>
              <span className="rounded-full bg-[#0a5c63] px-3 py-1.5 text-xs font-semibold text-white">
                {de ? "Gesendet · via Claude" : "Sent · via Claude"}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
