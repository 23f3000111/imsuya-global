"use client";

import { useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { screens } from "@/data/assistants";
import { Headline } from "@/components/ui/Headline";
import { useStill } from "@/lib/motion";
import { useNear } from "@/lib/useNear";
import { useFlat } from "@/lib/webgl";
import { useLang, useT } from "@/i18n";

const Screens = dynamic(() => import("@/components/three/scenes/Screens").then((m) => m.Screens), { ssr: false });

const COPY = {
  en: {
    lines: ["Everything they did,", "on one screen."],
    who: "Whose dashboard",
    page: "Page of the dashboard",
    sample: "Shown with a sample salon's data.",
    alt: (who: string, page: string) => `${who}'s dashboard, ${page} page, for a sample salon`,
  },
  ms: {
    lines: ["Semua yang mereka buat,", "pada satu skrin."],
    who: "Papan pemuka siapa",
    page: "Halaman papan pemuka",
    sample: "Dipaparkan dengan data salon contoh.",
    alt: (who: string, page: string) => `Papan pemuka ${who}, halaman ${page}, untuk salon contoh`,
  },
};

export function Dashboard() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const flat = useFlat();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const near = useNear(host);
  const [who, setWho] = useState<"zuri" | "maya">("maya");
  const [page, setPage] = useState("overview");
  const pages = screens[who];
  const now = pages.find((s) => s.id === page) ?? pages[0];
  const all = useMemo(() => [...screens.maya, ...screens.zuri].map((s) => s.image), []);

  return (
    <section ref={host} className="stage-host relative overflow-hidden">
      <div className="shell relative z-10 flex flex-col items-center pt-20 text-center lg:pt-28">
        <Headline lines={copy.lines} className="display-2" />
        <div className="mt-8 flex flex-col items-center gap-3 lg:mt-10">
          <div role="group" aria-label={copy.who} className="flex rounded-full bg-navy/[0.07] p-1">
            {(["zuri", "maya"] as const).map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={who === id}
                onClick={() => setWho(id)}
                className={`min-h-12 min-w-28 rounded-full px-6 text-[1.125rem] font-semibold tracking-[-0.02em] transition-colors duration-200 ${
                  who === id ? "bg-navy text-white" : "text-navy hover:bg-white"
                }`}
              >
                {id === "zuri" ? "Zuri" : "Maya"}
              </button>
            ))}
          </div>
          <div role="group" aria-label={copy.page} className="flex flex-wrap justify-center gap-1.5">
            {pages.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={now.id === s.id}
                onClick={() => setPage(s.id)}
                className={`min-h-11 rounded-full px-4 text-[1rem] font-medium transition-colors duration-200 ${
                  now.id === s.id ? "bg-coral text-navy" : "text-muted hover:bg-navy/[0.07] hover:text-paper"
                }`}
              >
                {t(s.label)}
              </button>
            ))}
          </div>
        </div>
        <p aria-live="polite" className="lede mt-5 min-h-[3.2em] max-w-[38rem] lg:min-h-[1.6em] lg:max-w-none">
          {t(now.says)}
        </p>
      </div>

      <div ref={spot} className="relative mx-auto h-[min(74vw,21rem)] w-full max-w-[1200px] lg:h-[min(74svh,46rem)]">
        {/* The laptop is drawn over this; a screen reader gets the picture. */}
        <Image
          src={now.image}
          alt={copy.alt(who === "zuri" ? "Zuri" : "Maya", t(now.label))}
          fill
          sizes="(max-width: 1200px) 100vw, 1200px"
          className={`pointer-events-none object-contain ${flat ? "" : "opacity-0"}`}
        />
      </div>
      <p className="shell relative z-10 pb-20 text-center text-[0.9375rem] text-soft lg:pb-28">{copy.sample}</p>

      {near && <Screens host={host} spot={spot} image={now.image} all={all} still={still} />}
    </section>
  );
}
