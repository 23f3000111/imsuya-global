"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { assistants, type AssistantId } from "@/data/assistants";
import { AskYara } from "@/components/assistants/AskYara";
import { CallDemo } from "@/components/assistants/CallDemo";
import { Channels } from "@/components/assistants/Channels";
import { Compare } from "@/components/assistants/Compare";
import { Dashboard } from "@/components/assistants/Dashboard";
import { Film } from "@/components/assistants/Film";
import { Button } from "@/components/ui/Button";
import { FaqList } from "@/components/ui/FaqList";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { PlayIcon, StopIcon } from "@/components/ui/Icons";
import { scrollToElement } from "@/components/providers/SmoothScroll";
import { useVoice } from "@/lib/useVoice";
import { useStill } from "@/lib/motion";
import { useLang, useT } from "@/i18n";
import type { Flow } from "@/components/three/scenes/Tide";

const Tide = dynamic(() => import("@/components/three/scenes/Tide").then((m) => m.Tide), { ssr: false });

/** Each assistant's liquid: her colour, and the side of the page she fills. */
const FLOWS: Record<AssistantId, Flow> = {
  zuri: { side: "start", color: "#f04e23", light: "#ff8257", deep: "#d23a0d", orb: "pearl" },
  maya: { side: "end", color: "#081d38", light: "#174477", deep: "#030f21", orb: "ember" },
  yara: { side: "full", color: "#081d38", light: "#143a68", deep: "#030d1d", orb: "night" },
};

/** Where each one's words go: the part of the page her liquid leaves clear. */
const SIDES: Record<AssistantId, string> = {
  zuri: "lg:left-1/2 lg:right-0",
  maya: "lg:left-0 lg:right-1/2",
  yara: "lg:left-0 lg:right-[44%]",
};

const COPY = {
  en: {
    h1: "AI assistants that answer for your business",
    pick: "Choose an assistant",
    soon: "Soon",
    demo: "Book a free demo",
    call: "Hear her take a call",
    hear: "Hear Maya",
    stop: "Stop",
    ready: "Tell me when she's ready",
    ask: "Ask her something",
    faq: ["Before you", "take one on."],
    end: ["Stop missing", "calls."],
    endBody: "We'll set up a demo with your own services and prices, so you can ring your new receptionist and hear how she does.",
  },
  ms: {
    h1: "Pembantu AI yang menjawab bagi pihak perniagaan anda",
    pick: "Pilih seorang pembantu",
    soon: "Akan datang",
    demo: "Tempah demo percuma",
    call: "Dengar dia menjawab",
    hear: "Dengar Maya",
    stop: "Berhenti",
    ready: "Beritahu saya bila dia siap",
    ask: "Tanya dia sesuatu",
    faq: ["Sebelum anda", "mengambilnya."],
    end: ["Jangan terlepas", "panggilan lagi."],
    endBody: "Kami sediakan demo dengan perkhidmatan dan harga anda sendiri, supaya anda boleh menelefon penyambut tetamu baharu anda dan mendengarnya.",
  },
};

export function AssistantsBody() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const words = useRef<(HTMLDivElement | null)[]>([]);
  /** On a phone the liquid stops just above the tallest of the two texts. */
  const split = useRef(0.5);
  const [id, setId] = useState<AssistantId>("zuri");
  /** Whose words are on the page. They change once the liquid has covered it. */
  const [shown, setShown] = useState<AssistantId>("zuri");
  const voice = useVoice("/assistants/maya-hello.mp3");
  const settled = shown === id;
  const now = assistants.find((a) => a.id === shown)!;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      const tops = words.current.slice(0, 2).map((w) => w?.offsetTop ?? el.clientHeight);
      split.current = Math.min(0.56, Math.max(0.3, (Math.min(...tops) - 22) / Math.max(1, el.clientHeight)));
      el.style.setProperty("--split", String(split.current));
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    words.current.forEach((w) => w && watch.observe(w));
    return () => watch.disconnect();
  }, []);

  // A link such as /ai-assistants#maya opens on that assistant.
  useEffect(() => {
    const wanted = window.location.hash.slice(1);
    if (wanted === "zuri" || wanted === "maya") setId(wanted);
  }, []);

  // If the liquid isn't there to say when, the words change anyway.
  useEffect(() => {
    if (shown === id) return;
    const timer = window.setTimeout(() => setShown(id), 1500);
    return () => window.clearTimeout(timer);
  }, [id, shown]);

  const choose = (next: AssistantId) => {
    if (next !== "maya") voice.stop();
    setId(next);
  };
  const go = (target: string) => {
    const el = document.getElementById(target);
    if (el) scrollToElement(el);
  };

  return (
    <>
      <section ref={host} className="stage-host relative isolate h-svh min-h-[600px] overflow-hidden bg-white max-lg:[@media(max-height:660px)]:min-h-[44rem]">
        <Tide
          host={host}
          flow={FLOWS[id]}
          still={still}
          level={voice.level}
          split={split}
          onTurn={() => setShown(id)}
          fallback={<SceneStill name={id} fill />}
          onTap={() => {
            if (id === "maya") void (voice.playing ? voice.stop() : voice.play());
            else go(id === "zuri" ? "call" : "yara");
          }}
        />

        <h1 className="sr-only">{copy.h1}</h1>

        {assistants.map((a, i) => {
          const on = settled && a.id === id;
          const light = a.id === "yara";
          return (
            <div
              key={a.id}
              ref={(el) => {
                words.current[i] = el;
              }}
              inert={!on}
              className={`absolute inset-x-0 bottom-[6.5rem] z-10 transition-[opacity,transform] lg:bottom-auto lg:top-1/2 lg:-translate-y-[47%] ${SIDES[a.id]} ${
                on
                  ? "opacity-100 delay-200 duration-500 ease-out-expo"
                  : `pointer-events-none opacity-0 duration-200 ${a.id === "maya" ? "lg:-translate-x-8" : "lg:translate-x-8"}`
              } ${light ? "text-white" : "text-navy"}`}
            >
              <div
                className={`px-5 lg:px-0 ${
                  a.id === "zuri" ? "lg:pl-[7vw] lg:pr-[3.6vw]" : "lg:pl-[max(3.6vw,calc((100vw-1560px)/2+3.5rem))] lg:pr-[5vw]"
                }`}
              >
                <Headline
                  as="p"
                  lines={a.title[lang]}
                  className="text-[clamp(2.1rem,min(4.4vw,9.4vh),5.25rem)] font-semibold leading-[0.98] tracking-[-0.05em]"
                />
                <p className={`mt-4 max-w-[31rem] text-pretty text-[1.0625rem] leading-normal lg:mt-5 lg:text-[1.1875rem] ${light ? "text-white/85" : "text-muted"}`}>
                  {t(a.body)}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-2.5 lg:mt-7">
                  <Button href="/contact?about=assistants" tone={light ? "white" : "coral"}>
                    {a.soon ? copy.ready : copy.demo}
                  </Button>
                  {a.id === "zuri" && (
                    <button type="button" onClick={() => go("call")} className="btn btn-line bg-white max-sm:hidden">
                      {copy.call}
                    </button>
                  )}
                  {a.id === "maya" && (
                    <button type="button" onClick={voice.playing ? voice.stop : voice.play} className="btn btn-line bg-white max-sm:!w-14 max-sm:!px-0">
                      {voice.playing ? <StopIcon /> : <PlayIcon />}
                      <span className="max-sm:sr-only">{voice.playing ? copy.stop : copy.hear}</span>
                    </button>
                  )}
                  {a.id === "yara" && (
                    <button type="button" onClick={() => go("yara")} className="btn btn-line-white max-sm:hidden">
                      {copy.ask}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Her name, on the liquid with her. */}
        <p
          aria-hidden
          className={`pointer-events-none absolute z-10 font-semibold leading-none tracking-[-0.06em] text-white transition-opacity duration-300 max-lg:left-5 max-lg:top-[5.75rem] max-lg:text-[2.75rem] lg:bottom-[7.5rem] lg:w-1/2 lg:text-center lg:text-[clamp(4rem,min(8vw,15vh),8.5rem)] ${
            shown === "zuri" ? "lg:left-0" : "lg:left-1/2"
          } ${!settled ? "opacity-0" : shown === "yara" ? "lg:opacity-0" : "opacity-100 delay-150"}`}
        >
          {now.name}
        </p>

        <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center px-4 max-sm:justify-start lg:bottom-8">
          <div
            role="tablist"
            aria-label={copy.pick}
            className="flex gap-1 rounded-full bg-white p-1.5 shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_24px_50px_-18px_rgba(8,29,56,0.55)]"
          >
            {assistants.map((a, i) => (
              <button
                key={a.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                type="button"
                role="tab"
                aria-selected={a.id === id}
                tabIndex={a.id === id ? 0 : -1}
                onClick={() => choose(a.id)}
                onKeyDown={(e) => {
                  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!step) return;
                  const next = (i + step + assistants.length) % assistants.length;
                  choose(assistants[next].id);
                  tabs.current[next]?.focus();
                }}
                className={`flex min-h-12 items-center gap-2 rounded-full px-5 text-[1.125rem] font-semibold tracking-[-0.02em] transition-colors duration-200 lg:min-h-14 lg:px-8 lg:text-[1.25rem] ${
                  a.id === id ? "bg-navy text-white" : "text-navy hover:bg-navy/[0.07]"
                }`}
              >
                {a.name}
                {a.soon && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[0.8125rem] font-semibold leading-tight tracking-normal text-navy max-sm:hidden ${
                      a.id === id ? "bg-coral" : "bg-coral/25"
                    }`}
                  >
                    {copy.soon}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      <CallDemo />
      <Channels />
      <Dashboard />
      <Compare />
      <AskYara />
      <Film />

      <section id="faq" className="shell grid scroll-mt-28 gap-10 pb-24 lg:grid-cols-12 lg:gap-16 lg:pb-36">
        <Headline lines={copy.faq} className="display-3 lg:col-span-5" />
        <div className="lg:col-span-7">
          <FaqList topic="assistants" />
        </div>
      </section>

      <section data-ground="coral" className="bg-coral">
        <div className="shell grid items-end gap-8 py-20 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-14 lg:py-28">
          <Headline lines={copy.end} plain className="display-1 text-white" />
          <div className="lg:pb-4">
            <p className="max-w-[28rem] text-[1.1875rem] font-medium leading-normal text-navy">{copy.endBody}</p>
            <Button href="/contact?about=assistants" tone="navy" className="mt-6">
              {copy.demo}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
