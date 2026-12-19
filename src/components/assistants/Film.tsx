"use client";

import { useState } from "react";
import Image from "next/image";
import { PlayIcon } from "@/components/ui/Icons";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/Button";
import { useLang } from "@/i18n";

const COPY = {
  en: {
    lines: ["See Maya work,", "in 40 seconds."],
    body: "Calls, chats, bookings and the dashboard, shown on a sample salon. Maya does the talking.",
    play: "Play the film",
    demo: "Book a free demo",
  },
  ms: {
    lines: ["Lihat Maya bekerja,", "dalam 40 saat."],
    body: "Panggilan, chat, tempahan dan papan pemuka, ditunjukkan pada salon contoh. Maya sendiri yang bercakap, dalam bahasa Inggeris.",
    play: "Mainkan filem",
    demo: "Tempah demo percuma",
  },
};

/** The studio's own film of Maya. Nothing is downloaded until it is played. */
export function Film() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const [on, setOn] = useState(false);

  return (
    <section className="shell grid items-center gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-24">
      <div className="lg:col-span-6">
        <Headline lines={copy.lines} className="display-2" />
        <p className="lede mt-6 max-w-[30rem]">{copy.body}</p>
        <Button href="/contact?about=assistants" tone="navy" className="mt-8">
          {copy.demo}
        </Button>
      </div>
      <div className="lg:col-span-6">
        <div className="relative mx-auto aspect-[9/16] w-full max-w-[21rem] overflow-hidden rounded-[44px] bg-navy shadow-[0_0_0_10px_var(--navy),0_50px_90px_-40px_rgba(8,29,56,0.6)]">
          {on ? (
            <video
              src="/assistants/maya-film.mp4"
              poster="/assistants/maya-film-poster.webp"
              controls
              autoPlay
              playsInline
              onEnded={() => setOn(false)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <button type="button" onClick={() => setOn(true)} aria-label={copy.play} className="absolute inset-0">
              <Image src="/assistants/maya-film-poster.webp" alt="" fill sizes="336px" className="object-cover" />
              <span className="absolute inset-x-0 bottom-9 flex justify-center">
                <span className="btn btn-coral pointer-events-none">
                  <PlayIcon />
                  {copy.play}
                </span>
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
