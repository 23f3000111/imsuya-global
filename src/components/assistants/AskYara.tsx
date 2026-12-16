"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { yaraAnswers } from "@/data/assistants";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/Headline";
import { OrbStill } from "@/components/ui/Stills";
import { useStill } from "@/lib/motion";
import { useNear } from "@/lib/useNear";
import { useFlat } from "@/lib/webgl";
import { useLang } from "@/i18n";

const Presence = dynamic(() => import("@/components/three/scenes/Presence").then((m) => m.Presence), { ssr: false });

const COPY = {
  en: {
    soon: "Coming soon",
    lines: ["Meet Yara.", "Ask her anything."],
    body: "Yara is the next version of Maya, with one new page in the dashboard: the one you talk to. No menus and no reports. You ask, she checks your records, and she tells you.",
    try: "Try a question",
    sample: "A preview, answered from the sample salon above.",
    cta: "Tell me when Yara is ready",
  },
  ms: {
    soon: "Akan datang",
    lines: ["Kenali Yara.", "Tanya dia apa sahaja."],
    body: "Yara ialah versi seterusnya bagi Maya, dengan satu halaman baharu dalam papan pemuka: halaman yang anda ajak berbual. Tiada menu dan tiada laporan. Anda bertanya, dia menyemak rekod anda, dan dia memberitahu anda.",
    try: "Cuba satu soalan",
    sample: "Pratonton, dijawab daripada salon contoh di atas.",
    cta: "Beritahu saya bila Yara siap",
  },
};

/** Words a second when she answers, close to how Maya speaks. */
const PACE = 3.6;

export function AskYara() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const flat = useFlat();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const near = useNear(host);
  const level = useRef(0);
  const frame = useRef(0);
  const [asked, setAsked] = useState<number | null>(null);
  const [heard, setHeard] = useState(0);

  const answer = asked === null ? "" : yaraAnswers[asked].answer[lang];
  const words = answer ? answer.split(" ") : [];

  const ask = (i: number) => {
    setAsked(i);
    setHeard(0);
  };

  // She thinks for a moment, then says it a word at a time.
  useEffect(() => {
    if (asked === null) return;
    const total = yaraAnswers[asked].answer[lang].split(" ").length;
    if (still) {
      setHeard(total);
      return;
    }
    const start = performance.now() + 750;
    let shown = 0;
    const tick = (now: number) => {
      const s = (now - start) / 1000;
      const n = Math.max(0, Math.min(total, Math.floor(s * PACE) + (s > 0 ? 1 : 0)));
      level.current =
        s < 0
          ? 0.14 + 0.1 * Math.sin(now / 90)
          : n >= total
            ? 0
            : 0.42 + 0.3 * Math.sin(now / 61) * Math.sin(now / 173) + 0.16 * Math.sin(now / 37);
      if (n !== shown) {
        shown = n;
        setHeard(n);
      }
      if (n < total) frame.current = requestAnimationFrame(tick);
      else level.current = 0;
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame.current);
      level.current = 0;
    };
  }, [asked, lang, still]);

  return (
    <section ref={host} id="yara" className="stage-host relative overflow-hidden bg-navy text-white">
      <div className="shell relative grid min-h-[max(38rem,100svh)] items-center gap-x-10 py-20 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:py-24">
        <div className="relative z-10">
          <p className="inline-flex rounded-full bg-coral px-4 py-1.5 text-[1rem] font-semibold text-navy">{copy.soon}</p>
          <Headline lines={copy.lines} className="display-2 mt-5" />
          <p className="mt-6 max-w-[34rem] text-[1.125rem] leading-normal text-white/80">{copy.body}</p>

          <div className="mt-8 flex flex-wrap gap-2.5" role="group" aria-label={copy.try}>
            {yaraAnswers.map((q, i) => (
              <button
                key={q.ask.en}
                type="button"
                onClick={() => ask(i)}
                aria-pressed={asked === i}
                className={`min-h-12 rounded-full px-5 py-2.5 text-[1.0625rem] font-medium leading-tight transition-colors duration-200 ${
                  asked === i ? "bg-white text-navy" : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {q.ask[lang]}
              </button>
            ))}
          </div>

          <div className="mt-7 min-h-[10.5rem] max-w-[36rem] lg:min-h-[8.5rem]" aria-live="polite">
            {asked !== null && (
              <p className="text-[clamp(1.3rem,1.9vw,1.75rem)] font-medium leading-snug tracking-[-0.02em]">
                <span className="sr-only">{answer}</span>
                <span aria-hidden>
                  {words.map((w, i) => (
                    <span key={`${asked}-${i}`} className={`transition-opacity duration-200 ${i < heard ? "opacity-100" : "opacity-0"}`}>
                      {w}{" "}
                    </span>
                  ))}
                </span>
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button href="/contact?about=assistants" tone="white">
              {copy.cta}
            </Button>
            <p className="max-w-[17rem] text-[0.9375rem] leading-snug text-white/70">{copy.sample}</p>
          </div>
        </div>
        <div
          ref={spot}
          aria-hidden
          className="relative aspect-square w-full max-lg:order-first max-lg:mx-auto max-lg:mb-8 max-lg:max-w-[20rem] lg:max-h-[78svh] lg:self-center"
        >
          {flat && <OrbStill />}
        </div>
      </div>
      {near && (
        <Presence
          host={host}
          spot={spot}
          tone="night"
          level={level}
          rings
          still={still}
          onTap={() => ask(asked === null ? 0 : (asked + 1) % yaraAnswers.length)}
        />
      )}
    </section>
  );
}
