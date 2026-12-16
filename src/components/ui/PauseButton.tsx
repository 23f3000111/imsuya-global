"use client";

import { setPaused, useStill } from "@/lib/motion";
import { useLang } from "@/i18n";

const COPY = {
  en: { pause: "Pause the motion", play: "Play the motion" },
  ms: { pause: "Jeda gerakan", play: "Mainkan gerakan" },
};

/** Anything that moves by itself can be stopped. */
export function PauseButton({ className = "" }: { className?: string }) {
  const still = useStill();
  const { lang } = useLang();
  return (
    <button
      type="button"
      onClick={() => setPaused(!still)}
      aria-label={still ? COPY[lang].play : COPY[lang].pause}
      title={still ? COPY[lang].play : COPY[lang].pause}
      className={`flex size-11 shrink-0 items-center justify-center rounded-full text-paper shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.22)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--navy)] ${className}`}
    >
      <svg viewBox="0 0 16 16" aria-hidden className="size-4 fill-current">
        {still ? <path d="M4 2.2v11.6c0 .6.7 1 1.2.6l8.4-5.8a.7.7 0 0 0 0-1.2L5.200 1.600C4.700 1.200 4 1.600 4 2.200Z" /> : <path d="M3.500 2.500h3v11h-3zM9.500 2.500h3v11h-3z" />}
      </svg>
    </button>
  );
}
