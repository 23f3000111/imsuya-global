"use client";

import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { Button } from "@/components/ui/Button";
import { sized } from "@/lib/images";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";
import { team } from "@/data/team";

const Lanyards = dynamic(() => import("@/components/three/scenes/Lanyards").then((m) => m.Lanyards), { ssr: false });

/** Where each face is in its photograph, so every badge is framed alike. */
const FRAMING: Record<string, { focusX: number; focusY: number; zoom: number }> = {
  Imran: { focusX: 0.44, focusY: 0.16, zoom: 1 },
  Rishikesh: { focusX: 0.5, focusY: 0.1, zoom: 1.08 },
  // Raised in Part 5 so her face sits where the others' do.
  Sumaiya: { focusX: 0.5, focusY: 0.27, zoom: 1 },
};

const COPY = {
  en: {
    lines: ["People you can", "actually reach."],
    intro: "Our team has years' worth of experience in turning your ideas into reality, and in helping solve your company's most challenging pain points.",
    hint: "Go on, grab a badge. Tap it to turn it over.",
    ask: "Ask me about",
    want: ["Want us on", "your project?"],
    cta: "Work with the team",
  },
  ms: {
    lines: ["Insan yang benar-benar", "boleh dihubungi."],
    intro: "Pasukan kami mempunyai pengalaman bertahun-tahun dalam merealisasikan idea anda, dan membantu menyelesaikan masalah paling mencabar syarikat anda.",
    hint: "Silakan, pegang satu pas. Ketik untuk membalikkannya.",
    ask: "Tanya saya tentang",
    want: ["Mahu kami dalam", "projek anda?"],
    cta: "Bekerja dengan pasukan",
  },
};

export function TeamBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  const people = useMemo(
    () =>
      team.map((m) => ({
        name: m.name,
        role: m.role[lang],
        years: m.years[lang],
        focus: m.focus[lang],
        photo: sized(m.image, 1080),
        askLabel: COPY[lang].ask,
        ...(FRAMING[m.name] ?? { focusX: 0.5, focusY: 0.15, zoom: 1 }),
      })),
    [lang]
  );

  return (
    <>
      <section ref={host} className="stage-host relative flex min-h-[max(580px,100svh)] flex-col overflow-hidden lg:h-[min(100svh,52rem)] lg:min-h-[580px]">
        <div className="shell relative grid flex-1 grid-cols-1 content-end gap-y-4 pb-8 pt-[5.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)] lg:content-center lg:gap-x-8 lg:pb-6">
          <div className="max-lg:order-2 max-lg:pr-14 lg:self-start lg:pt-[6vh]">
            <Headline
              as="h1"
              lines={copy.lines}
              className="text-[clamp(2.4rem,min(4.6vw,10.5vh),5.25rem)] font-semibold leading-[0.96] tracking-[-0.05em]"
            />
            <p className="mt-4 max-w-[31rem] text-pretty text-[1.0625rem] leading-normal text-muted lg:mt-6">{copy.intro}</p>
            <p className="mt-3 text-[0.9375rem] text-soft lg:mt-6">{copy.hint}</p>
          </div>
          {/* The badges hang here. */}
          <div ref={spot} aria-hidden className="h-[min(50svh,26rem)] w-full max-lg:order-1 lg:h-[calc(min(100svh,52rem)-9rem)] lg:self-center" />
        </div>
        <Lanyards host={host} spot={spot} people={people} still={still} fallback={<SceneStill name="badges" />} />
      </section>

      <div className="shell flex flex-col gap-20 pb-20 pt-16 lg:gap-20 lg:pb-24 lg:pt-20">
        {team.map((m, i) => (
          <section key={m.name} className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
            <div className={`relative aspect-[4/5] overflow-hidden rounded-[28px] bg-mist lg:col-span-4 lg:rounded-[36px] ${i % 2 === 1 ? "lg:order-2 lg:col-start-9" : ""}`}>
              <Image
                src={m.image}
                alt={`${m.name}, ${m.role[lang]}, Imsuya Global`}
                fill
                sizes="(max-width: 1024px) 100vw, 33vw"
                className={`object-cover ${m.position}`}
              />
            </div>
            <div className={i % 2 === 1 ? "lg:order-1 lg:col-span-6 lg:col-start-2" : "lg:col-span-6 lg:col-start-6"}>
              <h2 className="display-2">{m.name}</h2>
              <p className="mt-4 text-[1.1875rem] font-medium">
                {m.role[lang]}, {m.focus[lang].toLowerCase().replace(/\bit\b/, "IT")}
              </p>
              <p className="text-[1.0625rem] text-muted">{m.years[lang]}</p>
              <p className="lede mt-6 max-w-[36rem]">{m.bio[lang]}</p>
            </div>
          </section>
        ))}
      </div>

      <section className="bg-navy text-white">
        <div className="shell flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-20">
          <Headline lines={copy.want} className="display-2" />
          <Button href="/contact" tone="coral">
            {copy.cta}
          </Button>
        </div>
      </section>
    </>
  );
}
