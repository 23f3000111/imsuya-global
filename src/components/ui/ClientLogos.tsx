"use client";

import Image from "next/image";
import { clients, logoBox } from "@/data/clients";
import { useLang } from "@/i18n";

const COPY = {
  en: {
    line: (n: number) => `From Kuala Lumpur to Mombasa: ${n} brands we have designed, built and produced for.`,
    list: "Brands Imsuya Global has worked with",
  },
  ms: {
    line: (n: number) => `Dari Kuala Lumpur ke Mombasa: ${n} jenama yang telah kami reka, bina dan hasilkan.`,
    list: "Jenama yang pernah bekerja dengan Imsuya Global",
  },
};

/**
 * The logo band: every brand the studio has worked with, running as a slow
 * marquee. Logos sit in a darkened monochrome at rest so ten different
 * palettes read as one quiet row, and take their own colour back under the
 * pointer (see .client-logo).
 *
 * The list is rendered twice so the loop has no seam; the second copy is
 * hidden from assistive tech. Under reduced motion there is no loop at all —
 * a single copy wraps onto as many centred rows as it needs.
 */
export function ClientLogos({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const copy = COPY[lang];

  const row = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : copy.list}
      className={`flex shrink-0 items-center gap-14 pr-14 lg:gap-20 lg:pr-20 motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-10 motion-reduce:pr-0 ${
        hidden ? "motion-reduce:hidden" : ""
      }`}
    >
      {clients.map((c) => {
        const box = logoBox(c);
        return (
          <li key={c.slug} className="flex shrink-0 items-center">
            <Image
              src={`/clients/${c.slug}.${c.ext ?? "png"}`}
              alt={hidden ? "" : c.name}
              width={box.width}
              height={box.height}
              sizes={`${box.width * 2}px`}
              className="client-logo object-contain"
              style={{ width: box.width, height: box.height }}
            />
          </li>
        );
      })}
    </ul>
  );

  return (
    <section className={`overflow-hidden py-14 lg:py-20 ${className}`}>
      <p className="shell mb-10 text-center text-[1.0625rem] text-muted lg:mb-12">{copy.line(clients.length)}</p>
      {/* Feathered at both ends, so a logo slides in and out instead of being
          cut off by the window. */}
      <div className="group [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] motion-reduce:[mask-image:none]">
        <div className="flex w-max motion-safe:animate-[marquee_52s_linear_infinite] motion-safe:group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:justify-center motion-reduce:px-6">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
