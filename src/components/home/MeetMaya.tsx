"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Headline } from "@/components/ui/Headline";
import { BotStill } from "@/components/ui/Stills";
import { PlayIcon, StopIcon } from "@/components/ui/Icons";
import { useStill } from "@/lib/motion";
import { useNear } from "@/lib/useNear";
import { useVoice } from "@/lib/useVoice";
import { useFlat } from "@/lib/webgl";
import { useLang } from "@/i18n";

const Bot = dynamic(() => import("@/components/three/scenes/Bot").then((m) => m.Bot), { ssr: false });

const COPY = {
  en: {
    lines: ["11:48 PM.", "The phone rings.", "Maya answers."],
    body: "Zuri and Maya are our AI receptionists. They take your calls and chats around the clock, book the appointment, and put it in your calendar before you've seen the message.",
    meet: "Meet the AI assistants",
    hear: "Hear Maya",
    stop: "Stop",
  },
  ms: {
    lines: ["11:48 malam.", "Telefon berdering.", "Maya menjawab."],
    body: "Zuri dan Maya ialah penyambut tetamu AI kami. Mereka menerima panggilan dan chat anda sepanjang masa, menempah janji temu, dan memasukkannya ke dalam kalendar sebelum anda sempat melihat mesejnya.",
    meet: "Kenali pembantu AI",
    hear: "Dengar Maya",
    stop: "Berhenti",
  },
};

export function MeetMaya() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const flat = useFlat();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const near = useNear(host);
  const voice = useVoice("/assistants/maya-hello.mp3");

  return (
    // The panel before this one is navy, and this slides up over it.
    <section ref={host} className="stage-host relative z-10 -mt-10 overflow-hidden rounded-t-[40px] bg-white lg:-mt-16 lg:rounded-t-[64px]">
      <div className="shell relative grid items-center gap-10 py-20 lg:min-h-[min(100svh,52rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:gap-16 lg:py-20">
        <div ref={spot} aria-hidden className="relative mx-auto aspect-square w-[min(72vw,19rem)] lg:w-[min(100%,66svh,34rem)]">
          {flat && <BotStill tone="ember" />}
        </div>
        <div className="relative z-10">
          <Headline lines={copy.lines} accent={lang === "en" ? ["answers"] : ["menjawab"]} className="text-[clamp(2.4rem,min(4.6vw,9.5vh),5.25rem)] font-semibold leading-[0.97] tracking-[-0.05em]" />
          <p className="lede mt-6 max-w-[34rem]">{copy.body}</p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            <Button href="/ai-assistants" tone="coral">
              {copy.meet}
            </Button>
            <button type="button" onClick={voice.playing ? voice.stop : voice.play} className="btn btn-line">
              {voice.playing ? <StopIcon /> : <PlayIcon />}
              {voice.playing ? copy.stop : copy.hear}
            </button>
          </div>
        </div>
      </div>
      {near && (
        <Bot
          host={host}
          spot={spot}
          tone="ember"
          level={voice.level}
          still={still}
          wall
          onTap={() => void (voice.playing ? voice.stop() : voice.play())}
        />
      )}
    </section>
  );
}
