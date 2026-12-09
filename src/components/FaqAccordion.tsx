"use client";

import { useState } from "react";
import type { Faq } from "@/lib/faqs";

/**
 * Ruhiges FAQ-Akkordeon: immer nur ein Eintrag offen, sanfte
 * Höhen-Animation über das Grid-Rows-Verfahren, Plus-Zeichen rotiert
 * zum Schließen-Symbol. Erster Eintrag ist initial offen.
 */
export default function FaqAccordion({
  items,
  large = false,
}: {
  items: Faq[];
  /** Startseite: Fragen eine Stufe größer und besser lesbar. */
  large?: boolean;
}) {
  const [open, setOpen] = useState(0);

  return (
    <div className="flex flex-col gap-2">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q} className="rounded-[22px] bg-panel px-5 sm:px-6">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                id={`faq-button-${i}`}
                className="flex w-full items-center justify-between gap-6 py-5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-ink/40"
              >
                <span
                  className={`font-display font-medium text-ink ${
                    large ? "text-[19px] leading-snug sm:text-[21px]" : "text-[15px]"
                  }`}
                >
                  {f.q}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative h-4 w-4 shrink-0 text-fog transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "rotate-45" : ""}`}
                >
                  <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-current" />
                  <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-current" />
                </span>
              </button>
            </h3>
            <div
              id={`faq-panel-${i}`}
              role="region"
              aria-labelledby={`faq-button-${i}`}
              className={`grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${isOpen ? "[grid-template-rows:1fr]" : "[grid-template-rows:0fr]"}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-6 leading-relaxed text-mist">
                  {f.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
