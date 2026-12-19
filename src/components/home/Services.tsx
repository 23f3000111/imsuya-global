"use client";

import { useRef, type ReactNode } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { services } from "@/data/services";
import { channels } from "@/data/assistants";
import { Button, type ButtonTone } from "@/components/ui/Button";
import { Headline } from "@/components/ui/Headline";
import { useLang, useT } from "@/i18n";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const COPY = {
  en: { lines: ["Four disciplines.", "One team."], see: "See how we run it" },
  ms: { lines: ["Empat disiplin.", "Satu pasukan."], see: "Lihat cara kami" },
};

type Look = { ground: string; tag: "navy" | "coral" | "white"; body: string; rule: string; title: string; button: ButtonTone };

/** One ground after another, so each panel covers the last one cleanly. */
const LOOKS: Look[] = [
  { ground: "bg-navy text-white", tag: "navy", body: "text-white/80", rule: "border-white/20", title: "text-white", button: "white" },
  { ground: "bg-coral text-navy", tag: "coral", body: "text-navy", rule: "border-navy/25", title: "text-white", button: "navy" },
  { ground: "bg-white text-navy", tag: "white", body: "text-muted", rule: "border-line", title: "text-navy", button: "navy" },
  { ground: "bg-navy text-white", tag: "navy", body: "text-white/80", rule: "border-white/20", title: "text-white", button: "white" },
];

/** A window with a real page in it. */
function Frame({ src, alt, className = "", ratio = "1600/748" }: { src: string; alt: string; className?: string; ratio?: string }) {
  return (
    <div className={`overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_40px_80px_-30px_rgba(4,16,32,0.6)] lg:rounded-[18px] ${className}`}>
      <div aria-hidden className="flex h-6 items-center gap-1.5 px-3 lg:h-7">
        {["bg-coral", "bg-navy", "bg-navy/25"].map((c) => (
          <span key={c} className={`size-2 rounded-full ${c}`} />
        ))}
      </div>
      <div className="relative" style={{ aspectRatio: ratio }}>
        <Image src={src} alt={alt} fill sizes="(max-width: 1024px) 90vw, 46vw" className="object-cover object-top" />
      </div>
    </div>
  );
}

/** What each discipline has actually made, fanned out by the scroll. */
const SHOWS: Record<string, ReactNode> = {
  "website-design-development": (
    <>
      <div data-fan="-1" className="absolute left-[2%] top-[4%] w-[78%]"><Frame src="/work/px98.jpg" alt="PX98 website by Imsuya Global" /></div>
      <div data-fan="0" className="absolute left-[12%] top-[30%] w-[80%]"><Frame src="/work/twinkle-kidz.jpg" alt="Twinkle Kidz website by Imsuya Global" /></div>
      <div data-fan="1" className="absolute left-[20%] top-[56%] w-[80%]"><Frame src="/work/roadtainers.jpg" alt="Roadtainers website by Imsuya Global" /></div>
    </>
  ),
  "custom-web-applications": (
    <>
      <div data-fan="-1" className="absolute left-0 top-[8%] w-[86%]"><Frame src="/services/demos/gigyard.jpg" alt="GigYard band booking platform" ratio="1600/859" /></div>
      <div data-fan="1" className="absolute right-0 top-[46%] w-[82%]"><Frame src="/services/demos/safeeds-auto-transport.jpg" alt="Safeeds Auto Transport instant quote and chatbot" ratio="1600/734" /></div>
    </>
  ),
  "ai-products": <Maya />,
  "custom-digital-design": (
    <>
      <div data-fan="-1" className="absolute left-0 top-[5%] w-[64%] overflow-hidden rounded-[18px] shadow-[0_40px_80px_-30px_rgba(4,16,32,0.8)]"><Image src="/merchandise/house-of-pickle.jpg" alt="House of Pickle team kit designed by Imsuya Global" width={1500} height={1000} sizes="(max-width: 1024px) 60vw, 32vw" className="h-auto w-full" /></div>
      <div data-fan="0.4" className="absolute right-0 top-[27%] w-[66%] overflow-hidden rounded-[18px] shadow-[0_40px_80px_-30px_rgba(4,16,32,0.8)]"><Image src="/merchandise/sws-sprint-cup.jpg" alt="SWS Sprint Cup merchandise designed by Imsuya Global" width={1500} height={1000} sizes="(max-width: 1024px) 60vw, 32vw" className="h-auto w-full" /></div>
      <div data-fan="1" className="absolute left-[9%] top-[55%] w-[62%] overflow-hidden rounded-[18px] shadow-[0_40px_80px_-30px_rgba(4,16,32,0.8)]"><Image src="/merchandise/legion-tactical.jpg" alt="Legion Tactical apparel designed by Imsuya Global" width={1500} height={1000} sizes="(max-width: 1024px) 60vw, 32vw" className="h-auto w-full" /></div>
    </>
  ),
};

/** Maya's dashboard, with a booking she took coming in over it. */
function Maya() {
  const chat = channels[0].lines;
  return (
    <>
      <div data-fan="-1" className="absolute left-0 top-[6%] w-[92%]"><Frame src="/assistants/maya-overview.webp" alt="Maya's dashboard for a sample salon" ratio="1600/1000" /></div>
      <ul aria-label="WhatsApp" className="absolute bottom-[2%] right-0 flex w-[70%] flex-col gap-2 text-[0.875rem] leading-snug lg:text-[1.0625rem]">
        {[chat[0], chat[2], chat[3]].map((l, i) => (
          <li
            key={i}
            data-fan={0.5 + i * 0.35}
            className={`max-w-[90%] rounded-[20px] px-4 py-3 shadow-[0_24px_44px_-22px_rgba(4,16,32,0.55)] ${
              l.from === "client" ? "self-end rounded-br-md bg-coral font-medium text-navy" : "self-start rounded-bl-md bg-navy text-white"
            }`}
          >
            {l.text}
          </li>
        ))}
      </ul>
    </>
  );
}

export function Services() {
  const ref = useRef<HTMLElement>(null);
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray<HTMLElement>(".service-panel").forEach((panel) => {
          panel.querySelectorAll<HTMLElement>("[data-fan]").forEach((el) => {
            const n = Number(el.dataset.fan);
            gsap.fromTo(
              el,
              { y: 150 + n * 70, rotate: n * 7, scale: 0.9 },
              { y: 0, rotate: n * 1.6, scale: 1, ease: "power2.out", scrollTrigger: { trigger: panel, start: "top 88%", end: "top 8%", scrub: 0.5 } }
            );
          });
        });
      });

      // On a wide screen each panel holds while the next one slides over it,
      // and settles back a little as it is covered.
      mm.add("(min-width: 1024px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)", () => {
        const panels = gsap.utils.toArray<HTMLElement>(".service-panel");
        panels.slice(0, -1).forEach((panel, i) => {
          gsap.to(panel.querySelector(".service-inner"), {
            scale: 0.94,
            opacity: 0.35,
            ease: "none",
            scrollTrigger: { trigger: panels[i + 1], start: "top bottom", end: "top top", scrub: true },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: ref, dependencies: [lang], revertOnUpdate: true }
  );

  return (
    <section ref={ref}>
      <div className="shell pb-12 lg:pb-16">
        <Headline lines={copy.lines} className="display-1" />
      </div>

      <div className="relative">
        {services.map((s, i) => {
          const look = LOOKS[i];
          return (
            <article
              key={s.slug}
              data-ground={look.tag}
              className={`service-panel overflow-hidden rounded-t-[40px] lg:sticky lg:top-0 lg:mt-0 lg:min-h-[35rem] lg:rounded-t-[64px] ${look.ground} ${
                i > 0 ? "-mt-10" : ""
              } ${
                // The next section's rounded top lies over the foot of the last panel.
                i === services.length - 1 ? "lg:h-[calc(100svh+4rem)] lg:pb-16" : "lg:h-svh"
              }`}
            >
              <div className="service-inner shell grid h-full items-center gap-10 pb-20 pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:gap-14 lg:pb-10 lg:pt-[5.5rem]">
                <div>
                  <h3 className={`text-[clamp(2.1rem,min(3.8vw,8vh),4.25rem)] font-semibold leading-[0.97] tracking-[-0.05em] ${look.title}`}>{t(s.short)}</h3>
                  <p className={`mt-5 max-w-[29rem] text-balance text-[1.1875rem] font-medium leading-snug lg:text-[1.3125rem] ${look.body}`}>{t(s.tagline)}</p>
                  <ul className={`mt-7 grid max-w-[31rem] grid-cols-2 gap-x-6 text-[1rem] leading-snug lg:mt-8 ${look.body}`}>
                    {s.features.map((f) => (
                      <li key={f.name.en} className={`border-t py-2.5 ${look.rule}`}>
                        {t(f.name)}
                      </li>
                    ))}
                  </ul>
                  {/* The link names where it goes, for anyone hearing a list of links. */}
                  <Button href={`/services/${s.slug}`} tone={look.button} className="mt-7 lg:mt-8">
                    {copy.see}
                    <span className="sr-only">: {t(s.title)}</span>
                  </Button>
                </div>
                <div className="relative aspect-[1/0.86] w-full lg:aspect-auto lg:h-[min(76svh,44rem)]">{SHOWS[s.slug]}</div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
