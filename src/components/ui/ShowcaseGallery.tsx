"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ArrowIcon, CrossIcon } from "@/components/ui/Icons";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import { useT } from "@/i18n";
import type { L10n } from "@/i18n/types";

/** One board or screen in a gallery: the picture plus what to read beside it. */
export type ShowcaseItem = {
  name: string;
  kind: L10n;
  image: string;
  /** Read beside the enlarged picture when a card is opened. */
  blurb: L10n;
  /** The bullet list under the description. */
  items: L10n[];
};

const COPY = {
  en: { close: "Close", prev: "Previous", next: "Next", of: (a: number, b: number) => `${a} of ${b}` },
  ms: { close: "Tutup", prev: "Sebelumnya", next: "Seterusnya", of: (a: number, b: number) => `${a} daripada ${b}` },
};

/**
 * A grid of pictures that each open full size, with a short description beside
 * them: the merchandise boards, and the CRM screens on the AI page.
 *
 * The dialog is hand-rolled rather than a <dialog>: the site runs Lenis smooth
 * scrolling, and the native top layer scrolls the page behind it on every
 * wheel event. Escape, arrow keys, the scroll lock, keeping Tab inside and the
 * focus return are wired up by hand for the same reason. It is portalled to
 * <body> so the fixed navbar and the service rail can't paint over it.
 */
export function ShowcaseGallery({
  items,
  lang,
  listLabel,
  altSuffix,
  columns = 3,
  frame = "board",
}: {
  items: ShowcaseItem[];
  lang: "en" | "ms";
  /** Heading over the bullet list in the dialog. */
  listLabel: string;
  /** Appended to every alt text, e.g. "merchandise designed by Imsuya Global". */
  altSuffix: string;
  columns?: 2 | 3;
  /** "board": whole presentation boards at 3:2. "screen": software screens at their own wide ratio. */
  frame?: "board" | "screen";
}) {
  const t = useT();
  const copy = COPY[lang];
  const [open, setOpen] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isOpen = open !== null;

  const step = useCallback((by: number) => setOpen((i) => (i === null ? i : (i + by + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        const stops = panelRef.current?.querySelectorAll<HTMLElement>("button");
        if (!stops?.length) return;
        const first = stops[0];
        const last = stops[stops.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    // The page must not scroll underneath: both the document and the smooth
    // scroller that animates it.
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    setScrollLocked(true);
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();

    return () => {
      document.documentElement.style.overflow = previous;
      setScrollLocked(false);
      window.removeEventListener("keydown", onKey);
      // Back to the picture that was opened, not to the top of the page.
      openerRef.current?.focus();
    };
  }, [isOpen, step]);

  const current = open === null ? null : items[open];
  const screen = frame === "screen";

  const dialog = current && (
    <div role="dialog" aria-modal="true" aria-label={current.name} className="page-in fixed inset-0 z-[150] flex items-center justify-center bg-navy/90 p-3 lg:p-8" onClick={() => setOpen(null)}>
      <div
        ref={panelRef}
        className="relative flex max-h-full w-full max-w-[1500px] flex-col overflow-y-auto rounded-[24px] bg-white lg:h-[min(88vh,900px)] lg:flex-row lg:overflow-hidden lg:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpen(null)}
          aria-label={copy.close}
          className="absolute right-3 top-3 z-10 flex size-12 items-center justify-center rounded-full bg-navy text-white transition-colors duration-200 hover:bg-coral lg:right-4 lg:top-4"
        >
          <CrossIcon />
        </button>

        <div className="relative aspect-[3/2] w-full shrink-0 bg-mist lg:aspect-auto lg:w-auto lg:flex-1">
          <Image src={current.image} alt={`${current.name}, ${altSuffix}`} fill loading="eager" sizes="(max-width: 1024px) 100vw, 1100px" className={`object-contain ${screen ? "lg:p-5" : ""}`} />
        </div>

        <div className="flex shrink-0 flex-col p-6 lg:w-[25rem] lg:overflow-y-auto lg:p-9 lg:pt-20">
          <p className="text-[0.9375rem] tabular-nums text-soft">{copy.of(open! + 1, items.length)}</p>
          <h3 className="display-4 mt-1">{current.name}</h3>
          <p className="mt-1 text-[1.0625rem] text-muted">{t(current.kind)}</p>
          <p className="mt-5 text-pretty text-[1.0625rem] leading-normal">{t(current.blurb)}</p>
          <p className="mt-6 text-[1.0625rem] font-semibold">{listLabel}</p>
          <ul className="mt-1.5 text-[1.0625rem] leading-snug text-muted">
            {current.items.map((item) => (
              <li key={item.en} className="border-t border-line py-2.5 first:border-t-0">
                {t(item)}
              </li>
            ))}
          </ul>
          <div className="mt-auto flex items-center gap-2.5 pt-6">
            <button type="button" onClick={() => step(-1)} aria-label={copy.prev} className="btn btn-line !min-h-12 !w-12 !px-0">
              <ArrowIcon className="rotate-180" />
            </button>
            <button type="button" onClick={() => step(1)} aria-label={copy.next} className="btn btn-line !min-h-12 !w-12 !px-0">
              <ArrowIcon />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:gap-x-8 lg:gap-y-14 ${columns === 3 ? "lg:grid-cols-3" : ""}`}>
        {items.map((m, i) => (
          <button
            key={m.image}
            type="button"
            onClick={(e) => {
              openerRef.current = e.currentTarget;
              setOpen(i);
            }}
            aria-haspopup="dialog"
            className="group block text-left"
          >
            <span className={`relative block overflow-hidden rounded-[20px] bg-mist shadow-[0_0_0_1px_rgba(8,29,56,0.1)] transition-shadow duration-300 group-hover:shadow-[0_0_0_1px_rgba(8,29,56,0.1),0_30px_60px_-30px_rgba(8,29,56,0.5)] lg:rounded-[28px] ${screen ? "aspect-[91/40]" : "aspect-[3/2]"}`}>
              <Image
                src={m.image}
                alt={`${m.name}, ${altSuffix}`}
                fill
                sizes={columns === 3 ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" : "(max-width: 640px) 100vw, 50vw"}
                className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
              />
            </span>
            {/* Spans, not paragraphs: a button only takes phrasing content. */}
            <span className="mt-4 block text-[1.25rem] font-semibold leading-tight tracking-[-0.025em] lg:text-[1.5rem]">{m.name}</span>
            <span className="mt-1 block text-[1rem] text-muted">{t(m.kind)}</span>
          </button>
        ))}
      </div>

      {/* Null until a picture is opened, so document.body is only touched on
          the client. */}
      {dialog && createPortal(dialog, document.body)}
    </>
  );
}
