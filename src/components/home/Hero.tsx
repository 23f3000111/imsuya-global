"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { PauseButton } from "@/components/ui/PauseButton";
import { SceneStill } from "@/components/ui/Stills";
import { onPreloaderLift } from "@/lib/preloader";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";
import type { ShapeId } from "@/components/three/kit/pixelArt";

const Swarm = dynamic(() => import("@/components/three/scenes/Swarm").then((m) => m.Swarm), { ssr: false });

/** What the squares gather into, in the order the headline names them. */
const ORDER: ShapeId[] = ["websites", "assistants", "software", "brands"];

const COPY = {
  en: {
    h1: "Building the Digital Future of Your Business.",
    weBuild: "We build",
    things: { websites: "websites.", assistants: "AI assistants.", software: "software.", brands: "brands." },
    whole: "We build websites, AI assistants, software and brands.",
    sub: "We design and develop powerful websites, intelligent software and custom AI solutions that transform the way businesses operate, connect and grow.",
    start: "Start a project",
    work: "See our work",
  },
  ms: {
    h1: "Membina Masa Depan Digital Perniagaan Anda.",
    weBuild: "Kami bina",
    things: { websites: "laman web.", assistants: "pembantu AI.", software: "perisian.", brands: "jenama." },
    whole: "Kami bina laman web, pembantu AI, perisian dan jenama.",
    sub: "Kami mereka bentuk dan membangunkan laman web yang berkuasa, perisian pintar dan penyelesaian AI tersuai yang mengubah cara perniagaan beroperasi, berhubung dan berkembang.",
    start: "Mulakan projek",
    work: "Lihat kerja kami",
  },
};

/** How long the headline names each thing. */
const HOLD = 3600;

export function Hero() {
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();

  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const active = useRef<ShapeId>(ORDER[0]);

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

  return (
    <section ref={host} className="stage-host relative flex h-svh min-h-[580px] flex-col justify-end overflow-hidden bg-void lg:h-[min(100svh,52rem)] lg:justify-start">
      {/* The words lie over the squares, so a square drifting past goes behind them. */}
      <div className="shell relative z-10 pb-6 lg:pb-0 lg:pt-[calc(4.5rem+9vh)]">
        <div className="lg:w-1/2">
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
          {/* The page's heading is the line people search for. The big words
              above make the same promise, one thing at a time. */}
          <div className="mt-5 max-w-[34rem] leading-snug lg:mt-7">
            <h1 className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-paper lg:text-[1.1875rem]">{copy.h1}</h1>
            <p className="mt-1.5 hidden text-pretty text-[0.9375rem] text-muted sm:block lg:text-[1rem]">{copy.sub}</p>
          </div>
          {/* On a phone the corner belongs to the chat button. */}
          <div className="mt-5 flex items-center gap-2.5 max-sm:pr-[4.75rem] lg:mt-8">
            <Button href="/contact" tone="coral" className="max-sm:flex-1">
              {copy.start}
            </Button>
            <Button href="/portfolio" tone="line" className="bg-white/70 max-sm:hidden">
              {copy.work}
            </Button>
          </div>
        </div>
      </div>

      {/* Where the squares gather: above the words on a phone, beside them on a wide screen. */}
      <div
        ref={spot}
        aria-hidden
        className="pointer-events-none absolute inset-x-[6%] top-[12%] h-[37%] md:top-[10%] md:h-[46%] lg:inset-x-auto lg:bottom-[11%] lg:left-1/2 lg:right-[3%] lg:top-[12%] lg:h-auto"
      />
      <Swarm host={host} spot={spot} shapes={ORDER} active={active} ready={ready} still={still} fallback={<SceneStill name="home" />} />

      <div className="absolute bottom-6 left-1/2 z-20 hidden xl:flex">
        <PauseButton />
      </div>
    </section>
  );
}
