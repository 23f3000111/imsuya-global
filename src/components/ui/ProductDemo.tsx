"use client";

import { useState } from "react";
import Image from "next/image";
import type { AiProduct } from "@/data/aiProducts";
import { OutIcon, PlayIcon } from "@/components/ui/Icons";
import { useT } from "@/i18n";

const COPY = {
  en: { play: "Play the demo", live: "Open the live site", loading: "Loading demo…" },
  ms: { play: "Mainkan demo", live: "Buka laman sebenar", loading: "Memuatkan demo…" },
};

/**
 * A shipped product, shown as the thing itself rather than as a claim: the
 * still of it running, the recording of it working where we have one, and a
 * link straight to the live site so it can be checked.
 *
 * The recording is never fetched until it is asked for: these sit below the
 * fold, and autoplaying videos would cost more than the page they are on.
 */
export function ProductDemo({ product, lang }: { product: AiProduct; lang: "en" | "ms" }) {
  const t = useT();
  const [playing, setPlaying] = useState(false);
  const copy = COPY[lang];

  return (
    <article className="flex flex-col">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-navy lg:rounded-[32px]">
        {product.video && playing ? (
          <video src={product.video} poster={product.poster} controls autoPlay playsInline className="absolute inset-0 h-full w-full object-cover">
            {copy.loading}
          </video>
        ) : (
          <>
            {/* Contained, not cropped: the two captures have different
                proportions, and the chatbot and the booking form both live at
                the edges, which is exactly what a crop cuts off. */}
            <Image
              src={product.poster}
              alt={`${product.name}, ${t(product.kind)} built by Imsuya Global`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain"
            />
            {product.video && (
              <button type="button" onClick={() => setPlaying(true)} className="btn btn-coral absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <PlayIcon />
                {copy.play}
              </button>
            )}
          </>
        )}
      </div>

      <h3 className="display-3 mt-7">{product.name}</h3>
      <p className="mt-1 text-[1.125rem] text-muted">{t(product.kind)}</p>
      <p className="mt-5 max-w-[38rem] text-pretty text-[1.0625rem] leading-normal">{t(product.summary)}</p>
      <ul className="mt-5 text-[1.0625rem] font-medium">
        {product.highlights.map((h) => (
          <li key={h.en} className="border-t border-line py-3">
            {t(h)}
          </li>
        ))}
      </ul>
      <a href={product.url} target="_blank" rel="noopener noreferrer" className="btn btn-navy mt-5 self-start">
        {copy.live}
        <span className="sr-only">: {product.name}</span>
        <OutIcon />
      </a>
    </article>
  );
}
