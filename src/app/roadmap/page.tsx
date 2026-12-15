import type { Metadata } from "next";
import SiteHeader from "@/components/SiteHeader";
import SiteEnd from "@/components/SiteEnd";
import { pageMeta } from "@/lib/seo";
import { getLang, type Bi, type Lang } from "@/lib/i18n";
import WaitlistForm from "@/components/WaitlistForm";

export const metadata: Metadata = pageMeta({
  title: "Roadmap",
  description:
    "Where Myulo is going: the lean launch core first, then the direct marketplace, platform agreements and working with your AI assistant.",
  path: "/roadmap",
});

function phasesFor(lang: Lang) {
  const L = (bi: Bi) => bi[lang];
  return [
    {
      title: L({ de: "Phase 1 — Der Launch-Kern", en: "Phase 1 — The launch core" }),
      when: L({ de: "Jetzt", en: "Now" }),
      text: L({
        de: "Plattform-Aggregation und Bewerbungen: jede Plattform in einer Ansicht, bewertete Matches, Entwürfe, der Agent in deiner eigenen Sitzung mit Budget- und Score-Leitplanken. Bewusst schlank — das ist es, was startet.",
        en: "Platform aggregation and applications: every platform in one view, scored matches, drafts, the agent in your own session with budget and score guardrails. Deliberately lean — this is what launches.",
      }),
      state: L({ de: "In der Beta", en: "In beta" }),
    },
    {
      title: L({ de: "Trust Record — erste Datensätze", en: "Trust Record — first records" }),
      when: "Q1 2027",
      text: L({
        de: "Die verifizierte, tragbare Projekt-Historie geht live: erste verifizierte Datensätze, der Verified Check für 79 € für Clients und das Beweis-Quartal mit Pilot-Kunden.",
        en: "The verified, portable project history goes live: first verified records, the €79 Verified Check for clients, and the proof quarter with pilot customers.",
      }),
      state: L({ de: "In Vorbereitung", en: "In preparation" }),
    },
    {
      title: L({ de: "Phase 2 — Der direkte Marktplatz", en: "Phase 2 — The direct marketplace" }),
      when: L({ de: "Ab Q2 2027", en: "From Q2 2027" }),
      text: L({
        de: "Clients posten direkt auf Myulo — auch kleine, schnelle Jobs — und Freelancer bewerben sich mit einem Klick. Die Fundamente (Rollen, Postings, Quick Jobs, eine gemeinsame Ansicht) sind bereits gebaut; der Marktplatz öffnet, sobald Phase 1 trägt.",
        en: "Clients post directly on Myulo — also small, quick jobs — and freelancers apply in one click. The foundations (roles, postings, quick jobs, one shared view) are already built; the marketplace opens once Phase 1 carries.",
      }),
      state: L({ de: "Fundamente gebaut", en: "Foundations built" }),
    },
    {
      title: L({ de: "Plattform-Vereinbarungen", en: "Platform agreements" }),
      when: "2027",
      text: L({
        de: "Partnerschafts- und Empfehlungs-Vereinbarungen mit den Plattformen, zuerst Malt und freelancermap: qualifizierte Bewerbungen für sie, offizielle Wege für Myulo. Dazu die rechtliche Basis für den Marktplatz — Bedingungen, Verträge, Zahlungsfragen — als eigene Phase.",
        en: "Partnership and referral agreements with the platforms, Malt and freelancermap first: qualified applications for them, official routes for Myulo. Plus the legal basis for the marketplace — terms, contracts, payment questions — as its own phase.",
      }),
      state: L({ de: "Gespräche ab Januar", en: "Talks from January" }),
    },
    {
      title: "Works with Claude",
      when: L({ de: "Nach dem Launch-Kern", en: "After the launch core" }),
      text: L({
        de: "Nutze Myulo aus deinem eigenen KI-Assistenten: Hole deine Matches und Anfragen in deinen Claude-Chat, bekomme Entwürfe, gib Aktionen dort frei. Dieselben Budgets, dieselben Score-Grenzen, dieselben Freigaben — Myulo bleibt das Register, der Assistent ist eine weitere Tür.",
        en: "Use Myulo from your own AI assistant: fetch your matches and requests in your Claude chat, get drafts, approve actions there. Same budgets, same score limits, same approvals — Myulo stays the record, the assistant is another door.",
      }),
      state: L({ de: "Geplant", en: "Planned" }),
    },
  ];
}

export default async function RoadmapPage() {
  const lang = await getLang();
  const de = lang === "de";
  return (
    <main id="main-content" className="min-h-screen bg-night">
      <SiteHeader />

      <section className="shell pt-20 pb-24 sm:pt-32">
        <div className="max-w-3xl">
          <h1 className="font-display t-page font-medium text-ink">
            {de
              ? "Roadmap. Zuerst der schlanke Launch-Kern — danach der Marktplatz, die Plattform-Vereinbarungen und Works with Claude."
              : "Roadmap. The lean launch core first — then the marketplace, platform agreements and Works with Claude."}
          </h1>
        </div>

        <div className="mt-12 flex max-w-3xl flex-col gap-3">
          {phasesFor(lang).map((phase, i) => (
            <article key={phase.title} className="card p-6 sm:p-7">
              <div className="flex items-start gap-5">
                <span
                  aria-hidden="true"
                  className="font-display shrink-0 text-[26px] leading-none font-medium text-berry"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-lg font-medium text-ink">
                      {phase.title}
                    </h2>
                    <span className="chip-petrol px-3 py-1 text-xs">
                      {phase.state}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-fog">
                    {phase.when}
                  </p>
                  <p className="mt-3 leading-relaxed text-mist">{phase.text}</p>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Abschluss mit nächstem Schritt statt Sackgasse (9. Dez. 2026):
            Die Roadmap endete bisher kommentarlos im Footer. Der Anker
            „warteliste" macht den Block zum Ziel des Header-CTAs auf
            dieser Seite (UX-Fix 9. Dez. 2026, zweite Runde). */}
        <div id="warteliste" className="mt-20 max-w-3xl scroll-mt-24">
          <h2 className="font-display t-h2 text-ink">
            {de
              ? "Phase 1 startet mit der Beta — auf der Warteliste bist du dabei, sobald die ersten Plätze frei werden."
              : "Phase 1 starts with the beta — join the waitlist and you are in as soon as the first spots open up."}
          </h2>
          <div className="mt-8">
            <WaitlistForm />
          </div>
        </div>
      </section>

      <SiteEnd />
    </main>
  );
}
