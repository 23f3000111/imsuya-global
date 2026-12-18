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

      {/* Where the squares gather: above the words on a phone, to the right of them on a wide screen. */}
      <div
        ref={spot}
        aria-hidden
        className="pointer-events-none absolute inset-x-[6%] top-[12%] h-[37%] lg:left-auto lg:right-[4%] lg:top-[13%] lg:h-[50%] lg:w-[50%]"
      />
      <Swarm host={host} spot={spot} shapes={ORDER} active={active} ready={ready} still={still} fallback={<SceneStill name="home" />} />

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
          <div className="min-w-0 max-w-[41rem] flex-1 leading-snug max-lg:sm:pr-16">
            <h1 className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-paper lg:text-[1.125rem]">{copy.h1}</h1>
            <p className="mt-1 hidden text-pretty text-[0.9375rem] text-muted lg:block">{copy.sub}</p>
          </div>
          <div className="ml-auto hidden shrink-0 items-center pr-48 xl:flex">
            <PauseButton />
          </div>
        </div>
      </div>
    </section>
  );
}
