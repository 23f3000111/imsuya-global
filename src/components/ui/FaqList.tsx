"use client";

import { useState } from "react";
import { faqs, faqsFor, type FaqTopic } from "@/data/faqs";
import { useT } from "@/i18n";

/**
 * The standing questions. `limit` trims the list for the footer. `topic` picks
 * the set that belongs to a page, the same split the FAQPage markup uses, so
 * what is marked up is always exactly what is on screen.
 */
export function FaqList({ limit, topic, tone = "light" }: { limit?: number; topic?: FaqTopic; tone?: "light" | "dark" }) {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const pool = topic ? faqsFor(topic) : faqs;
  const items = limit ? pool.slice(0, limit) : pool;
  const dark = tone === "dark";

  return (
    <div className={`flex flex-col border-t ${dark ? "border-white/20" : "border-line"}`}>
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.q.en} className={`border-b ${dark ? "border-white/20" : "border-line"}`}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className={`flex w-full items-center justify-between gap-6 text-left font-medium leading-snug tracking-[-0.015em] ${
                limit ? "py-4 text-[1.0625rem]" : "py-5 text-[1.125rem] lg:py-6 lg:text-[1.3125rem]"
              }`}
            >
              {t(f.q)}
              <span aria-hidden className="relative size-4 shrink-0">
                <span className="absolute inset-x-0 top-1/2 h-[2.5px] -translate-y-1/2 rounded-full bg-coral" />
                <span className={`absolute inset-x-0 top-1/2 h-[2.5px] -translate-y-1/2 rounded-full bg-coral transition-transform duration-300 ${isOpen ? "" : "rotate-90"}`} />
              </span>
            </button>
            {/* Opens to the answer's own height, with no measuring in script. */}
            <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out-expo ${isOpen ? "grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0"}`}>
              <div className="overflow-hidden">
                <p className={`max-w-[44rem] pb-6 pr-8 text-[1.0625rem] leading-relaxed ${dark ? "text-white/80" : "text-muted"}`}>{t(f.a)}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
