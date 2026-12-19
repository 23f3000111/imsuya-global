"use client";

import { useRef } from "react";
import type { ShapeId } from "@/components/three/kit/pixelArt";
import dynamic from "next/dynamic";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/Button";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";

const Swarm = dynamic(() => import("@/components/three/scenes/Swarm").then((m) => m.Swarm), { ssr: false });

const COPY = {
  en: { lines: ["This page", "isn't here."], body: "The link may be old, or the address mistyped. Scatter the logo, then head back.", home: "Go to the home page", work: "See our work" },
  ms: { lines: ["Halaman ini", "tiada di sini."], body: "Pautannya mungkin lama, atau alamatnya tersilap taip. Serakkan logo ini, kemudian kembali.", home: "Ke laman utama", work: "Lihat kerja kami" },
};

const SHAPES: ShapeId[] = ["brands"];

export function NotFoundBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const mark = useRef<ShapeId>("brands");

  return (
    <section ref={host} className="stage-host relative overflow-hidden lg:h-[min(100svh,52rem)] lg:min-h-[580px]">
      <div className="shell relative grid content-start gap-6 pb-20 pt-[6.5rem] lg:h-full lg:grid-cols-2 lg:content-center lg:items-center lg:gap-12 lg:pb-10 lg:pt-20">
        <div ref={spot} aria-hidden className="mx-auto aspect-[1/0.8] w-full max-w-[26rem] lg:order-2 lg:aspect-auto lg:h-[min(60svh,32rem)] lg:max-w-none" />
        <div className="relative z-10 lg:order-1">
          <Headline as="h1" lines={copy.lines} className="display-2" />
          <p className="lede mt-6 max-w-[30rem]">{copy.body}</p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Button href="/" tone="coral">
              {copy.home}
            </Button>
            <Button href="/portfolio" tone="line" className="bg-white/70">
              {copy.work}
            </Button>
          </div>
        </div>
      </div>
      <Swarm host={host} spot={spot} shapes={SHAPES} active={mark} ready still={still} />
    </section>
  );
}
