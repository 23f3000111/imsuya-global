"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { channels, tools } from "@/data/assistants";
import { ChannelIcon } from "@/components/ui/ChannelIcon";
import { CheckIcon } from "@/components/ui/Icons";
import { Headline } from "@/components/ui/Headline";
import { useLang, useT } from "@/i18n";

const COPY = {
  en: {
    lines: ["Wherever they write,", "Maya writes back."],
    pick: "Choose a channel",
    paperwork: "Then she does the paperwork",
    works: "She works with",
    hook: "Anything else connects through a webhook.",
    review: "Reply from the business",
  },
  ms: {
    lines: ["Di mana pun mereka menulis,", "Maya membalas."],
    pick: "Pilih satu saluran",
    paperwork: "Kemudian dia uruskan kerja pejabat",
    works: "Dia berfungsi dengan",
    hook: "Yang lain bersambung melalui webhook.",
    review: "Balasan daripada perniagaan",
  },
};

export function Channels() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const now = channels[index];

  return (
    <section className="shell py-20 lg:py-24">
      <Headline lines={copy.lines} className="display-2" />

      <div role="tablist" aria-label={copy.pick} className="-mx-5 mt-9 flex gap-2.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] lg:mx-0 lg:mt-12 lg:px-0">
        {channels.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`channel-${c.id}`}
            aria-selected={i === index}
            aria-controls="channel-panel"
            tabIndex={i === index ? 0 : -1}
            onClick={() => setIndex(i)}
            onKeyDown={(e) => {
              const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!step) return;
              const next = (i + step + channels.length) % channels.length;
              setIndex(next);
              tabs.current[next]?.focus();
            }}
            className={`flex min-h-14 shrink-0 items-center gap-3 rounded-full py-2 pl-2 pr-5 text-[1.0625rem] font-medium transition-colors duration-200 ${
              i === index ? "bg-navy text-white" : "bg-white shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.18)] hover:shadow-[inset_0_0_0_1.5px_var(--navy)]"
            }`}
          >
            <ChannelIcon id={c.id} className="size-10" />
            {t(c.name)}
          </button>
        ))}
      </div>

      <div
        id="channel-panel"
        role="tabpanel"
        aria-labelledby={`channel-${now.id}`}
        className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14"
      >
        <div className="flex min-h-[26rem] flex-col overflow-hidden rounded-[32px] bg-mist lg:min-h-[30rem] lg:rounded-[40px]">
          <div className="flex items-center gap-3 px-6 pt-6">
            <ChannelIcon id={now.id} className="size-9" />
            <p className="text-[1.0625rem] font-semibold">{now.who}</p>
            {now.stars && (
              <p className="ml-auto text-[1.125rem] tracking-[0.08em] text-coral" aria-label={`${now.stars} / 5`}>
                {"★".repeat(now.stars)}
              </p>
            )}
          </div>
          <ul key={now.id} className="flex flex-1 flex-col justify-end gap-3 p-6">
            {now.lines.map((l, i) => (
              <motion.li
                key={i}
                initial={reduce ? false : { opacity: 0, y: 14, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: 0.1 + i * 0.42, type: "spring", bounce: 0.2, duration: 0.45 }}
                style={{ transformOrigin: l.from === "client" ? "0% 100%" : "100% 100%" }}
                className={`max-w-[84%] rounded-[24px] px-5 py-3.5 text-[1.0625rem] leading-snug ${
                  l.from === "client" ? "self-start rounded-bl-md bg-white" : "self-end rounded-br-md bg-navy text-white"
                }`}
              >
                <span className="sr-only">{l.from === "client" ? now.who : "Maya"}: </span>
                {l.text}
              </motion.li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col justify-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={now.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
              {now.sent.length > 0 ? (
                <>
                  <h3 className="display-4">{copy.paperwork}</h3>
                  <ul className="mt-6 flex flex-col">
                    {now.sent.map((s, i) => (
                      <motion.li
                        key={s.tool}
                        initial={reduce ? false : { opacity: 0, x: -14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + i * 0.16, duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                        className="flex gap-4 border-t border-line py-4"
                      >
                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-coral text-white">
                          <CheckIcon className="!size-4 ![stroke-width:3]" />
                        </span>
                        <span>
                          <span className="block text-[1.0625rem] font-semibold leading-snug">{s.tool}</span>
                          <span className="block text-[1rem] leading-snug text-muted">{s.text}</span>
                        </span>
                      </motion.li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="display-4 max-w-[24rem] text-balance">{now.note ? t(now.note) : null}</p>
              )}
            </motion.div>
          </AnimatePresence>
          <p className="mt-8 border-t border-line pt-5 text-[1rem] leading-relaxed text-muted">
            {copy.works} {tools.slice(0, -1).join(", ")} {lang === "en" ? "and" : "dan"} {tools[tools.length - 1]}. {copy.hook}
          </p>
        </div>
      </div>
    </section>
  );
}
