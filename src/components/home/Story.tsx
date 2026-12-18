"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/i18n";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A word, or an orange word. */
type Piece = string | { lit: string };

const COPY: Record<"en" | "ms", { pieces: Piece[]; plain: string; body: string; stats: { value: string; label: string }[] }> = {
  en: {
    plain: "We don't just build websites. We build systems, brands, software and growth engines.",
    pieces: [
      "We", "don't", "just", "build", "websites.",
      "We", "build", { lit: "systems," },
      { lit: "brands," },
      { lit: "software" },
      "and", { lit: "growth" }, "engines.",
    ],
    body: "The experts behind the developments at Imsuya Global cover every aspect of the company, from strategising and engineering to developing and much more, for the web, software and AI solutions we offer.",
    stats: [
      { value: "50+", label: "projects designed" },
      { value: "4", label: "service lines" },
      { value: "3", label: "continents" },
      { value: "100%", label: "in-house team" },
    ],
  },
  ms: {
    plain: "Kami bukan sekadar membina laman web. Kami membina sistem, jenama, perisian dan enjin pertumbuhan.",
    pieces: [
      "Kami", "bukan", "sekadar", "membina", "laman", "web.",
      "Kami", "membina", { lit: "sistem," },
      { lit: "jenama," },
      { lit: "perisian" },
      "dan", "enjin", { lit: "pertumbuhan." },
    ],
    body: "Pakar di sebalik setiap pembangunan di Imsuya Global merangkumi setiap aspek syarikat, daripada strategi dan kejuruteraan hingga pembangunan dan banyak lagi, untuk penyelesaian web, perisian dan AI yang kami tawarkan.",
    stats: [
      { value: "50+", label: "projek direka" },
      { value: "4", label: "barisan perkhidmatan" },
      { value: "3", label: "benua" },
      { value: "100%", label: "pasukan dalaman" },
    ],
  },
};

export function Story() {
  const ref = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const copy = COPY[lang];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // The sentence is read out by the scroll: each word comes up to full ink.
        const line = gsap.timeline({
          scrollTrigger: { trigger: ".story-line", start: "top 78%", end: "bottom 52%", scrub: 0.4 },
        });
        gsap.utils.toArray<HTMLElement>(".story-piece").forEach((el, i) => {
          line.fromTo(el, { opacity: 0.16 }, { opacity: 1, ease: "none", duration: 1.4 }, i);
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <section ref={ref} className="shell py-24 lg:py-40">
      <p className="sr-only">{copy.plain}</p>
      <p
        aria-hidden
        className="story-line text-[clamp(2.2rem,6.3vw,6.75rem)] font-semibold leading-[1.06] tracking-[-0.05em]"
      >
        {copy.pieces.map((p, i) => (
          <span key={`${lang}-${i}`} className={`story-piece mr-[0.22em] inline-block ${typeof p === "object" ? "text-coral" : ""}`}>
            {typeof p === "object" ? p.lit : p}
          </span>
        ))}
      </p>

      <div className="mt-14 grid gap-12 lg:mt-24 lg:grid-cols-12 lg:gap-10">
        <p className="lede lg:col-span-5">{copy.body}</p>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-9 lg:col-span-6 lg:col-start-7">
          {copy.stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse border-t-[3px] border-navy pt-4">
              <dt className="text-[1.0625rem] text-muted">{s.label}</dt>
              <dd className="display-3">{s.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
