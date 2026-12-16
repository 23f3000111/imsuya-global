"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { PauseButton } from "@/components/ui/PauseButton";
import { SceneStill } from "@/components/ui/Stills";
import { onPreloaderLift } from "@/lib/preloader";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";
import type { MobileId } from "@/components/three/scenes/Mobile";

const Mobile = dynamic(() => import("@/components/three/scenes/Mobile").then((m) => m.Mobile), { ssr: false });

/** What each thing on the mobile is, in the order the headline names them. */
const ORDER: MobileId[] = ["websites", "assistants", "software", "brands"];
const GOES: Record<MobileId, string> = {
  websites: "/services/website-design-development",
  assistants: "/ai-assistants",
  software: "/services/custom-web-applications",
  brands: "/services/custom-digital-design",
};

const COPY = {
  en: {
    h1: "AI creative agency & website development studio in Malaysia",
    weBuild: "We build",
    things: { websites: "websites.", assistants: "AI assistants.", software: "software.", brands: "brands." },
    whole: "We build websites, AI assistants, software and brands.",
    sub: "The dream team that takes an idea and converts it into your digital reality. Based in Malaysia, servicing a global audience.",
    start: "Start a project",
    work: "See our work",
    hint: "Grab one. Throw it.",
    labels: { websites: "Website design", assistants: "Meet the AI assistants", software: "Web apps & software", brands: "Brand & design" },
  },
  ms: {
    h1: "Agensi kreatif AI & studio pembangunan laman web di Malaysia",
    weBuild: "Kami bina",
    things: { websites: "laman web.", assistants: "pembantu AI.", software: "perisian.", brands: "jenama." },
    whole: "Kami bina laman web, pembantu AI, perisian dan jenama.",
    sub: "Pasukan idaman yang menjadikan idea anda realiti digital. Berpangkalan di Malaysia, melayani dunia.",
    start: "Mulakan projek",
    work: "Lihat kerja kami",
    hint: "Pegang satu. Lontar.",
    labels: { websites: "Reka bentuk laman web", assistants: "Kenali pembantu AI", software: "Aplikasi web & perisian", brands: "Jenama & reka bentuk" },
  },
};

/** How long the headline names each thing. */
const HOLD = 3600;

export function Hero() {
  const host = useRef<HTMLElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const { lang } = useLang();
  const copy = COPY[lang];
  const router = useRouter();
  const still = useStill();

  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const active = useRef<MobileId>(ORDER[0]);

  useEffect(() => onPreloaderLift(() => setReady(true)), []);

  useEffect(() => {
    active.current = ORDER[index];
  }, [index]);

  // The headline moves on only while someone can see it.
  useEffect(() => {
    if (!ready || still) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.35 });
    if (host.current) io.observe(host.current);
    const timer = window.setInterval(() => {
      if (onScreen && !document.hidden) setIndex((i) => (i + 1) % ORDER.length);
    }, HOLD);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [ready, still]);

  const labels = useMemo(() => copy.labels, [copy]);

  return (
    <section ref={host} className="stage-host relative flex h-svh min-h-[580px] flex-col justify-end overflow-hidden bg-void">
      <div className="shell relative pb-[10.4rem] sm:pb-36 md:pb-32 lg:pb-[7.75rem]">
        <p className="sr-only">{copy.whole}</p>
        <p aria-hidden className="display-1">
          <span className="block">{copy.weBuild}</span>
          <span className="relative -mx-[0.1em] -mb-[0.16em] block h-[1.12em] overflow-hidden px-[0.1em] text-coral">
            {ORDER.map((id, i) => {
              const state = i === index ? 0 : i === (index + ORDER.length - 1) % ORDER.length ? -1 : 1;
              return (
                <span
                  key={id}
                  className="absolute inset-x-[0.1em] top-0 whitespace-nowrap"
                  style={{
                    transform: `translateY(${state * 1.3}em)`,
                    // The next word waits below without being seen to travel there.
                    transition: state === 1 ? "none" : `transform 0.75s cubic-bezier(0.16,1,0.3,1) ${state === 0 ? "0.12s" : "0s"}`,
                  }}
                >
                  {copy.things[id]}
                </span>
              );
            })}
          </span>
        </p>
      </div>

      <Mobile
        host={host}
        active={active}
        ready={ready}
        still={still}
        label={label}
        labels={labels}
        onPick={(id) => router.push(GOES[id])}
        fallback={<SceneStill name="home" />}
      />

      <span
        ref={label}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0 z-20 whitespace-nowrap rounded-full bg-navy px-4 py-2 text-[0.9375rem] font-medium text-white opacity-0 transition-opacity duration-200"
      />

      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="shell flex flex-col-reverse gap-5 pb-6 sm:flex-row sm:items-center sm:gap-7 lg:gap-9 lg:pb-9">
          {/* On a phone the corner belongs to the chat button. */}
          <div className="flex items-center gap-2.5 max-sm:pr-[4.75rem]">
            <Button href="/contact" tone="coral" className="max-sm:flex-1">
              {copy.start}
            </Button>
            <Button href="/portfolio" tone="line" className="bg-white/70 max-sm:hidden">
              {copy.work}
            </Button>
          </div>
          {/* The page's heading is the line people search for. The big words
              above make the same promise, one thing at a time. */}
          <div className="max-w-[33rem] text-[0.9375rem] leading-snug max-lg:sm:pr-16">
            <h1 className="font-medium text-paper">{copy.h1}</h1>
            <p className="mt-1 hidden text-muted lg:block">{copy.sub}</p>
          </div>
          <div className="ml-auto hidden items-center gap-3 pr-48 text-[0.9375rem] text-muted xl:flex">
            <span className="whitespace-nowrap">{copy.hint}</span>
            <PauseButton />
          </div>
        </div>
      </div>
    </section>
  );
}
