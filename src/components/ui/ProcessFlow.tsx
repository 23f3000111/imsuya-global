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
 * "How we run it, and what you get", drawn as a diagram instead of listed as a
 * grid of cards. Sits on navy.
 *
 * One DOM, two shapes. Up to xl it is a vertical line with the stages to the
 * right of it. From xl it turns ninety degrees: the line runs across the page
 * and the six stages hang off it alternately above and below, the shape the
 * client's reference infographics use. Scrolling draws the line, and each
 * stage lights as the line reaches it.
 *
 * At xl each <li> drops to `display: contents`, so its two children, the words
 * and the node, become cells of the parent grid on different rows. That avoids
 * shipping the six stages twice.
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
            ? { trigger: ref.current, start: "top 72%", end: "center 42%", scrub: 0.5 }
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
    <div ref={ref} className="relative">
      <span aria-hidden className="absolute bottom-6 left-7 top-2 w-1 -translate-x-1/2 rounded-full bg-white/15 xl:hidden" />
      <span aria-hidden className="flow-down absolute bottom-6 left-7 top-2 w-1 -translate-x-1/2 origin-top rounded-full bg-coral xl:hidden" />

      <ol className="relative flex flex-col gap-12 xl:grid xl:grid-cols-7 xl:grid-rows-[1fr_auto_1fr] xl:gap-x-6 xl:gap-y-8">
        {/* The line across, in the middle row behind the nodes. Seven columns
            for six stages, so the last one has room for its words too. */}
        <li aria-hidden role="presentation" className="pointer-events-none relative col-start-1 col-end-6 row-start-2 -mr-6 hidden h-1 self-center rounded-full bg-white/15 xl:block">
          <span className="flow-across absolute inset-0 origin-left rounded-full bg-coral" />
        </li>
        {process.map((p, i) => {
          const gain = deliverableFor(i);
          const above = i % 2 === 0;
          return (
            <li key={p.step.en} className="relative pl-[5.5rem] xl:contents">
              <div
                style={{ gridColumn: `${i + 1} / span 2` }}
                className={`flow-words xl:pr-6 ${above ? "xl:row-start-1 xl:self-end" : "xl:row-start-3"}`}
              >
                <h3 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.035em]">{t(p.step)}</h3>
                <p className="mt-2 text-[1.0625rem] leading-normal text-white/80">{t(p.detail)}</p>
                {gain && (
                  <p className="mt-4 rounded-[20px] bg-white px-5 py-4 text-[1rem] leading-normal text-navy">
                    <span className="block text-[1.125rem] font-semibold leading-snug tracking-[-0.02em]">
                      <span className="font-normal text-muted">{youGetLabel}:</span> {t(gain.name)}
                    </span>
                    <span className="mt-1 block text-muted">{t(gain.detail)}</span>
                  </p>
                )}
              </div>
              <span
                style={{ gridColumn: i + 1 }}
                className="flow-node absolute left-0 top-0 flex size-14 items-center justify-center rounded-full bg-coral text-[1.375rem] font-bold tabular-nums text-white xl:relative xl:row-start-2"
              >
                {i + 1}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
