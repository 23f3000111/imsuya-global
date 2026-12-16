"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLang } from "@/i18n";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** A word, an orange word, or a piece of the work itself set among them. */
type Piece = string | { lit: string } | { show: string; from?: string };

const COPY: Record<"en" | "ms", { pieces: Piece[]; plain: string; body: string; stats: { value: string; label: string }[] }> = {
  en: {
    plain: "We don't just build websites. We build systems, brands, software and growth engines.",
    pieces: [
      "We", "don't", "just", "build", "websites.", { show: "/work/twinkle-kidz.jpg", from: "0% 0%" },
      "We", "build", { lit: "systems," }, { show: "/services/demos/safeeds-auto-transport.jpg", from: "90% 30%" },
      { lit: "brands," }, { show: "/merchandise/evas-racing-team.jpg", from: "28% 20%" },
      { lit: "software" }, { show: "/assistants/maya-overview.webp", from: "46% 34%" },
      "and", { lit: "growth" }, "engines.",
    ],
    body: "Imsuya Global is an AI creative agency and website development studio in Malaysia. We have experts covering every aspect of the company from strategy, design, engineering, production, development and more.",
    stats: [
      { value: "15+", label: "projects shipped" },
      { value: "4", label: "service lines" },
      { value: "3", label: "countries served" },
      { value: "100%", label: "in-house team" },
    ],
  },
  ms: {
    plain: "Kami bukan sekadar membina laman web. Kami membina sistem, jenama, perisian dan enjin pertumbuhan.",
    pieces: [
      "Kami", "bukan", "sekadar", "membina", "laman", "web.", { show: "/work/twinkle-kidz.jpg", from: "0% 0%" },
      "Kami", "membina", { lit: "sistem," }, { show: "/services/demos/safeeds-auto-transport.jpg", from: "90% 30%" },
      { lit: "jenama," }, { show: "/merchandise/evas-racing-team.jpg", from: "28% 20%" },
      { lit: "perisian" }, { show: "/assistants/maya-overview.webp", from: "46% 34%" },
      "dan", "enjin", { lit: "pertumbuhan." },
    ],
    body: "Imsuya Global ialah agensi kreatif AI dan studio pembangunan laman web di Malaysia. Kami mempunyai pakar merangkumi setiap aspek syarikat dari strategi, reka bentuk, kejuruteraan, produksi, pembangunan dan banyak lagi.",
    stats: [
      { value: "15+", label: "projek disiapkan" },
      { value: "4", label: "barisan perkhidmatan" },
      { value: "3", label: "negara dilayani" },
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
        // The sentence is read out by the scroll: each word comes up to full
        // ink, and each piece of work opens as its word is reached.
        const line = gsap.timeline({
          scrollTrigger: { trigger: ".story-line", start: "top 78%", end: "bottom 52%", scrub: 0.4 },
        });
        gsap.utils.toArray<HTMLElement>(".story-piece").forEach((el, i) => {
          if (el.dataset.show) line.fromTo(el, { width: "0em", marginRight: "0em" }, { width: "1.75em", marginRight: "0.22em", ease: "power2.out", duration: 2.4 }, i);
          else line.fromTo(el, { opacity: 0.16 }, { opacity: 1, ease: "none", duration: 1.4 }, i);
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
        {copy.pieces.map((p, i) =>
          typeof p === "object" && "show" in p ? (
            <span
              key={`${lang}-${i}`}
              data-show="1"
              className="story-piece relative mr-[0.22em] inline-block h-[0.82em] w-[1.75em] overflow-hidden rounded-full bg-mist align-[-0.1em]"
            >
              <Image src={p.show} alt="" fill sizes="240px" className="object-cover" style={{ objectPosition: p.from }} />
            </span>
          ) : (
            <span key={`${lang}-${i}`} className={`story-piece mr-[0.22em] inline-block ${typeof p === "object" ? "text-coral" : ""}`}>
              {typeof p === "object" ? p.lit : p}
            </span>
          )
        )}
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
