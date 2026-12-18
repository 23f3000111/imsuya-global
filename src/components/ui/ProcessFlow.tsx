"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { process } from "@/data/services";
import { useLang, useT } from "@/i18n";
import type { L10n } from "@/i18n/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * "How we run it, and what you get", drawn as a diagram rather than a grid of
 * cards. Sits on navy.
 *
 * On a wide screen the six stages stand in an even, centred row along one
 * line, each with its name, one short line, and what it hands over. On a
 * phone the line runs down the left. Scrolling draws the line, and each stage
 * lights as the line reaches it. The wording is kept short on purpose (Part 5).
 */
export function ProcessFlow({
  deliverableFor,
  youGetLabel,
}: {
  /** Which stage (0-based) hands over which deliverable, or undefined. */
  deliverableFor: (stage: number) => { name: L10n; detail: L10n } | undefined;
  youGetLabel: string;
}) {
  const t = useT();
  const { lang } = useLang();
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ wide: "(min-width: 1280px)", move: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
        const { wide, move } = ctx.conditions as { wide: boolean; move: boolean };
        if (!move) return;
        const line = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: wide
            ? { trigger: ref.current, start: "top 75%", end: "bottom 60%", scrub: 0.5 }
            : { trigger: ref.current, start: "top 70%", end: "bottom 62%", scrub: 0.5 },
        });
        line.fromTo(wide ? ".flow-across" : ".flow-down", wide ? { scaleX: 0 } : { scaleY: 0 }, wide ? { scaleX: 1, duration: 6 } : { scaleY: 1, duration: 6 }, 0);
        gsap.utils.toArray<HTMLElement>(".flow-node").forEach((el, i) => {
          line.fromTo(el, { backgroundColor: "#1b3153", scale: 0.8 }, { backgroundColor: "#f04e23", scale: 1, duration: 0.5 }, i * 1.1 + 0.1);
        });
        gsap.utils.toArray<HTMLElement>(".flow-words").forEach((el, i) => {
          line.fromTo(el, { opacity: 0.4 }, { opacity: 1, duration: 0.7 }, i * 1.1);
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <div ref={ref} className="relative mx-auto max-w-[78rem]">
      {/* Down the left on a phone. */}
      <span aria-hidden className="absolute bottom-6 left-7 top-2 w-1 -translate-x-1/2 rounded-full bg-white/15 xl:hidden" />
      <span aria-hidden className="flow-down absolute bottom-6 left-7 top-2 w-1 -translate-x-1/2 origin-top rounded-full bg-coral xl:hidden" />
      {/* Across, from the first stage's middle to the last's, on a wide screen. */}
      <span aria-hidden className="absolute left-[calc(100%/12)] right-[calc(100%/12)] top-7 hidden h-1 -translate-y-1/2 rounded-full bg-white/15 xl:block">
        <span className="flow-across absolute inset-0 origin-left rounded-full bg-coral" />
      </span>

      <ol className="relative flex flex-col gap-10 xl:grid xl:grid-cols-6 xl:gap-x-6">
        {process.map((p, i) => {
          const gain = deliverableFor(i);
          return (
            <li key={p.step.en} className="relative pl-[5.5rem] xl:flex xl:flex-col xl:items-center xl:pl-0 xl:text-center">
              <span className="flow-node absolute left-0 top-0 flex size-14 items-center justify-center rounded-full bg-coral text-[1.375rem] font-bold tabular-nums text-white ring-8 ring-navy xl:relative">
                {i + 1}
              </span>
              <div className="flow-words xl:mt-6">
                <h3 className="text-[1.625rem] font-semibold leading-tight tracking-[-0.035em]">{t(p.step)}</h3>
                <p className="mt-1.5 text-[1.0625rem] leading-snug text-white/80">{t(p.brief)}</p>
                {gain && (
                  <p className="mt-4 inline-flex rounded-[16px] bg-white px-4 py-2 text-[0.9375rem] font-semibold leading-snug text-navy">
                    <span>
                      <span className="font-normal text-muted">{youGetLabel}: </span>
                      {t(gain.name)}
                    </span>
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
