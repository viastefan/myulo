"use client";

import { useState } from "react";
import { demoApplications } from "@/lib/data";
import { useLang } from "@/components/Lang";
import { EmptyState } from "@/components/ui";
import type { Lang } from "@/lib/i18n";

const statusClass: Record<string, string> = {
  "Draft ready": "bg-ink text-night",
  Sent: "bg-ink/10 text-ink",
  "Reply received": "bg-accent/15 text-accent",
  Rejected: "bg-ink/8 text-error",
};

const statusLabel: Record<string, Record<Lang, string>> = {
  "Draft ready": { de: "Entwurf bereit", en: "Draft ready" },
  Sent: { de: "Gesendet", en: "Sent" },
  "Reply received": { de: "Antwort erhalten", en: "Reply received" },
  Rejected: { de: "Abgelehnt", en: "Rejected" },
};

export default function DemoApplications() {
  const { lang } = useLang();
  const de = lang === "de";
  const [openId, setOpenId] = useState<string | null>(
    demoApplications.find((a) => a.draft)?.id ?? null,
  );

  return (
    <section className="mt-12">
      <h2 className="font-display text-[22px] font-medium tracking-[-0.01em] text-ink">
        {de ? "Bewerbungen auf den Plattformen" : "Applications on the platforms"}
      </h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        {de
          ? "Jede Bewerbung an einem Ort — im Freigabe-Modus warten Entwürfe auf dein Okay. Demo-Daten."
          : "Every application in one place — in approval mode, drafts wait for your go-ahead. Demo data."}
      </p>

      <div className="mt-6">
        {demoApplications.length === 0 && (
          <EmptyState
            text={
              de
                ? "Noch keine Bewerbungen — deine Entwürfe und Sendungen erscheinen hier."
                : "No applications yet — your drafts and sends will appear here."
            }
          />
        )}
        {demoApplications.length > 0 && (
        <div className="flex flex-col gap-3">
          {demoApplications.map((a) => {
            const isOpen = openId === a.id;
            return (
              <div key={a.id} className="card p-5 sm:p-6">
                <div className="grid gap-2 sm:grid-cols-[1fr_140px_150px_170px] sm:gap-4">
                  <p className="font-display font-medium text-ink">{a.project}</p>
                  <p className="text-sm text-mist">{a.platform}</p>
                  <p className="text-sm text-mist">{a.sentAt}</p>
                  <p>
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap ${statusClass[a.status]}`}
                    >
                      {statusLabel[a.status]?.[lang] ?? a.status}
                    </span>
                  </p>
                </div>
                <p className="mt-2 text-sm text-fog">{a.note}</p>

                {a.draft && (
                  <>
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : a.id)}
                      aria-expanded={isOpen}
                      className="glass-btn mt-3 inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium"
                    >
                      {isOpen
                        ? de
                          ? "Entwurf einklappen"
                          : "Collapse draft"
                        : de
                          ? "Entwurf lesen"
                          : "Read draft"}
                    </button>
                    {isOpen && (
                      <div className="mt-4 rounded-xl bg-panel p-5 sm:p-6">
                        <p className="text-xs font-medium tracking-wider text-fog uppercase">
                          {de ? "Bewerbungsentwurf — Beispiel" : "Application draft — sample"}
                        </p>
                        <div className="mt-3 text-[15px] leading-relaxed whitespace-pre-line text-mist">
                          {a.draft}
                        </div>
                        <div className="mt-5 flex flex-wrap gap-3">
                          <span className="glass-btn inline-flex min-h-9 items-center rounded-full px-4 py-2 text-sm font-medium">
                            {de ? "Freigeben & senden" : "Approve & send"}
                          </span>
                          <span className="inline-flex min-h-9 items-center rounded-full bg-ink/6 px-4 py-2 text-sm font-medium text-mist">
                            {de ? "Entwurf anpassen" : "Adjust draft"}
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
