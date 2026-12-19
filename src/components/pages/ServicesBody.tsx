"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { services } from "@/data/services";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { Button } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/Icons";
import { FaqList } from "@/components/ui/FaqList";
import { useStill } from "@/lib/motion";
import { useLang, useT } from "@/i18n";

const Dial = dynamic(() => import("@/components/three/scenes/Dial").then((m) => m.Dial), { ssr: false });

const COPY = {
  en: {
    // Three lines, stacked, with the middle one in the brand orange.
    lines: ["Everything", "digital", "a business needs."],
    accent: ["digital"],
    intro: "Strategy, design, engineering and growth under one roof. Turn the dial to pick a discipline.",
    pick: "Pick a service",
    see: "See how we run it",
    all: ["All four,", "one team."],
    unsure: ["Not sure which", "one you need?"],
    cta: "Talk it through with us",
    faqHeading: ["What clients ask", "about the four."],
  },
  ms: {
    lines: ["Semua keperluan", "digital", "perniagaan anda."],
    accent: ["digital"],
    intro: "Strategi, reka bentuk, kejuruteraan dan pertumbuhan di bawah satu bumbung. Pusingkan dail untuk memilih satu disiplin.",
    pick: "Pilih satu perkhidmatan",
    see: "Lihat cara kami melaksanakannya",
    all: ["Keempat-empatnya,", "satu pasukan."],
    unsure: ["Tidak pasti yang mana", "anda perlukan?"],
    cta: "Bincang dengan kami",
    faqHeading: ["Soalan pelanggan", "tentang empat disiplin."],
  },
};

export function ServicesBody() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const slugs = useMemo(() => services.map((s) => s.slug), []);
  const picked = services[index];

  return (
    <>
      <section ref={host} className="stage-host relative flex min-h-[max(580px,100svh)] flex-col overflow-hidden lg:h-[min(100svh,52rem)] lg:min-h-[580px]">
        <div className="shell relative z-10 grid flex-1 grid-cols-1 content-start pb-8 pt-[6.5rem] lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)] lg:content-center lg:gap-x-6 lg:pb-5 lg:pt-[5rem]">
          <div className="self-center">
            <Headline
              as="h1"
              lines={copy.lines}
              accent={copy.accent}
              className="text-[clamp(2.3rem,min(4.4vw,9.5vh),4.9rem)] font-semibold leading-[0.96] tracking-[-0.05em]"
            />
            <p className="mt-4 max-w-[36rem] text-pretty text-[1.0625rem] leading-normal text-muted lg:mt-5">{copy.intro}</p>
          </div>

          {/* Where the dial goes: between the words on a phone, beside them on
              a wide screen. */}
          <div ref={spot} aria-hidden className="mx-auto my-5 aspect-square w-[min(78vw,44svh)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:my-0 lg:w-[min(100%,calc(min(100svh,52rem)-7.5rem))] lg:self-center" />

          <div className="max-lg:pr-16 lg:mt-7">
            <div aria-live="polite" className="min-h-[5.6rem] lg:min-h-[4.6rem]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${lang}-${picked.slug}`}
                  initial={{ opacity: 0, filter: "blur(6px)" }}
                  animate={{ opacity: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, filter: "blur(6px)" }}
                  transition={{ duration: 0.22 }}
                >
                  <p className="display-4">{t(picked.short)}</p>
                  <p className="mt-1 text-[1.0625rem] leading-snug text-muted">{t(picked.tagline)}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div role="radiogroup" aria-label={copy.pick} className="flex gap-2">
                {services.map((s, i) => (
                  <button
                    key={s.slug}
                    type="button"
                    role="radio"
                    aria-checked={i === index}
                    tabIndex={i === index ? 0 : -1}
                    aria-label={t(s.short)}
                    title={t(s.short)}
                    onClick={() => setIndex(i)}
                    onKeyDown={(e) => {
                      const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                      if (!step) return;
                      e.preventDefault();
                      const next = (i + step + services.length) % services.length;
                      setIndex(next);
                      (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                    }}
                    className={`flex size-[3.25rem] items-center justify-center rounded-full transition-colors duration-200 ${
                      i === index ? "bg-navy text-white" : "bg-white text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.2)] hover:shadow-[inset_0_0_0_1.5px_var(--navy)]"
                    }`}
                  >
                    <ServiceIcon slug={s.slug} className="size-7" />
                  </button>
                ))}
              </div>
              <Link href={`/services/${picked.slug}`} className="link ml-3 inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
                {copy.see}
                <span className="sr-only">: {t(picked.short)}</span>
              </Link>
            </div>
          </div>
        </div>

        <Dial host={host} spot={spot} slugs={slugs} index={index} still={still} onTurn={setIndex} fallback={<SceneStill name="dial" />} />
      </section>

      <section className="shell pb-20 pt-14 lg:pb-24 lg:pt-24">
        <Headline lines={copy.all} className="display-2 mb-10 lg:mb-12" />
        <div className="flex flex-col border-t border-line">
          {services.map((s) => (
            <Link
              key={s.slug}
              href={`/services/${s.slug}`}
              className="group relative isolate grid items-center gap-x-8 gap-y-2 border-b border-line py-7 transition-colors duration-200 hover:text-white lg:grid-cols-[auto_1fr_minmax(0,26rem)_auto] lg:py-9"
            >
              {/* The ground comes in from the side the pointer is reading from. */}
              <span aria-hidden className="absolute -inset-x-4 -inset-y-px -z-10 origin-left scale-x-0 rounded-[24px] bg-navy transition-transform duration-300 ease-out-expo group-hover:scale-x-100 lg:-inset-x-7" />
              <ServiceIcon slug={s.slug} className="size-10 text-coral lg:size-14" />
              {/* The same name each service page carries as its heading, so the
                  list and the page you land on never disagree. */}
              <h3 className="text-[clamp(1.5rem,2.6vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.04em]">{t(s.short)}</h3>
              <p className="text-[1.0625rem] leading-normal text-muted transition-colors duration-200 group-hover:text-white/80">{t(s.tagline)}</p>
              <ArrowIcon className="hidden !size-7 transition-transform duration-300 ease-out-expo group-hover:translate-x-1.5 lg:block" />
            </Link>
          ))}
        </div>
      </section>

      {/* What we do, answered on the page that sells it. These are the
          questions marked up as FAQPage here. */}
      <section className="shell grid gap-10 pb-20 lg:grid-cols-12 lg:gap-16 lg:pb-24">
        <Headline lines={copy.faqHeading} className="display-3 lg:col-span-5" />
        <div className="lg:col-span-7">
          <FaqList topic="services" />
        </div>
      </section>

      <section data-ground="coral" className="bg-coral">
        <div className="shell flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-20">
          <Headline lines={copy.unsure} plain className="display-2 text-white" />
          <Button href="/contact" tone="navy">
            {copy.cta}
          </Button>
        </div>
      </section>
    </>
  );
}
