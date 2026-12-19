"use client";

import { useMemo } from "react";
import { CALL_LENGTH, callLines, callResults } from "@/data/assistants";
import { CheckIcon, PhoneIcon, PlayIcon, StopIcon } from "@/components/ui/Icons";
import { Headline } from "@/components/ui/Headline";
import { useVoice } from "@/lib/useVoice";
import { useLang, useT } from "@/i18n";

const COPY = {
  en: {
    lines: ["Listen to a", "booking happen."],
    body: "A recorded demo, in Maya's own voice. The phone rings, she answers, and the appointment is in the calendar before the caller has hung up.",
    play: "Play the call",
    stop: "Stop",
    again: "Play it again",
    incoming: "Incoming call",
    live: "Maya is on the line",
    ended: "Call ended",
    caller: "Caller",
    waiting: "11:48 PM. The shop is closed.",
  },
  ms: {
    lines: ["Dengar satu", "tempahan berlaku."],
    body: "Demo rakaman, dengan suara Maya sendiri dalam bahasa Inggeris. Telefon berdering, dia menjawab, dan janji temu sudah ada dalam kalendar sebelum pemanggil meletakkan telefon.",
    play: "Mainkan panggilan",
    stop: "Berhenti",
    again: "Mainkan semula",
    incoming: "Panggilan masuk",
    live: "Maya di talian",
    ended: "Panggilan tamat",
    caller: "Pemanggil",
    waiting: "11:48 MLM. Kedai sudah tutup.",
  },
};

/** The call's loudness over time, so the line has a shape before it is played. */
const BARS = 56;

export function CallDemo() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const { playing, time, play, stop } = useVoice("/assistants/maya-call.mp3");
  const over = !playing && time > CALL_LENGTH - 1;
  const answered = time > 5.8;

  const shape = useMemo(
    () =>
      Array.from({ length: BARS }, (_, i) => {
        const s = (i / BARS) * CALL_LENGTH;
        const speaking = callLines.some((l) => l.words.some((w) => s >= w.s - 0.12 && s <= w.e + 0.16));
        const ringing = s < 1 || (s > 1.3 && s < 2.3);
        const wobble = 0.5 + 0.5 * Math.abs(Math.sin(i * 1.93) * Math.cos(i * 0.71));
        return speaking ? 0.35 + wobble * 0.65 : ringing ? 0.22 + (i % 2) * 0.16 : 0.07;
      }),
    []
  );

  return (
    <section id="call" className="scroll-mt-24 bg-navy text-white">
      <div className="shell grid items-center gap-12 py-20 lg:grid-cols-12 lg:gap-10 lg:py-20">
        <div className="lg:col-span-5">
          <Headline lines={copy.lines} className="display-2" />
          <p className="mt-6 max-w-[30rem] text-[1.125rem] leading-normal text-white/80">{copy.body}</p>
          <button type="button" onClick={playing ? stop : play} className="btn btn-coral mt-8">
            {playing ? <StopIcon /> : <PlayIcon />}
            {playing ? copy.stop : over ? copy.again : copy.play}
          </button>
        </div>

        <div className="grid gap-4 lg:col-span-7 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-5 lg:pl-8">
          <div className="flex min-h-[25rem] flex-col rounded-[32px] bg-white p-6 text-navy lg:min-h-[29rem] lg:p-7">
            <div className="flex items-center gap-4">
              <span
                className={`flex size-14 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-300 ${
                  answered ? "bg-navy" : "bg-coral"
                } ${playing && !answered ? "motion-safe:animate-[ring_0.5s_ease-in-out_infinite]" : ""}`}
              >
                <PhoneIcon className="!size-6" />
              </span>
              <div className="min-w-0">
                <p className="text-[1.1875rem] font-semibold leading-tight tracking-[-0.02em]">
                  {over ? copy.ended : answered ? copy.live : copy.incoming}
                </p>
                <p className="text-[0.9375rem] tabular-nums text-muted">+60 16-418 9052</p>
              </div>
              <p className="ml-auto text-[1.0625rem] font-medium tabular-nums">
                0:{String(Math.floor(Math.max(0, time - 2.4))).padStart(2, "0")}
              </p>
            </div>

            <div aria-hidden className="mt-6 flex h-14 items-center gap-[3px]">
              {shape.map((h, i) => {
                const past = time > 0 && (i / BARS) * CALL_LENGTH <= time;
                return (
                  <span
                    key={i}
                    className={`min-w-0 flex-1 rounded-full transition-colors duration-150 ${past ? "bg-coral" : "bg-navy/15"}`}
                    style={{ height: `${Math.round(h * 100)}%` }}
                  />
                );
              })}
            </div>

            <div className="mt-6 flex flex-1 flex-col justify-end gap-3">
              {time <= 2.6 && !over && <p className="text-[1.0625rem] text-muted">{copy.waiting}</p>}
              {callLines.map((l, n) => {
                const shown = time >= l.words[0].s - 0.1;
                if (!shown) return null;
                const mine = l.who === "caller";
                return (
                  <p
                    key={n}
                    className={`max-w-[92%] rounded-[22px] px-4 py-3 text-[1.0625rem] leading-snug motion-safe:animate-[pop_0.25s_ease-out] ${
                      mine ? "self-end rounded-br-md bg-mist" : "self-start rounded-bl-md bg-navy text-white"
                    }`}
                  >
                    <span className="sr-only">{mine ? copy.caller : "Maya"}: </span>
                    {l.words.map((w, i) => (
                      <span key={i} className={`transition-opacity duration-150 ${time >= w.s - 0.06 ? "opacity-100" : "opacity-25"}`}>
                        {w.w}{" "}
                      </span>
                    ))}
                  </p>
                );
              })}
            </div>
          </div>

          <ul className="flex flex-col gap-3 lg:justify-center">
            {callResults.map((r) => {
              const done = time >= r.at;
              return (
                <li
                  key={r.title.en}
                  className={`flex items-start gap-3.5 rounded-[24px] p-4 transition-colors duration-300 lg:p-5 ${done ? "bg-coral text-navy" : "bg-white/[0.08]"}`}
                >
                  <span
                    className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                      done ? "bg-navy text-white" : "shadow-[inset_0_0_0_2px_rgba(255,255,255,0.35)]"
                    }`}
                  >
                    <CheckIcon className={`!size-4 ![stroke-width:3] transition-opacity duration-200 ${done ? "opacity-100" : "opacity-0"}`} />
                  </span>
                  <span>
                    <span className="block text-[1.0625rem] font-semibold leading-snug">{t(r.title)}</span>
                    <span className={`block text-[0.9375rem] leading-snug ${done ? "text-navy" : "text-white/75"}`}>{t(r.detail)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
