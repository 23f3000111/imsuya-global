"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { animate, motion, useMotionValue, useTransform, type PanInfo } from "framer-motion";
import { projects, type Project } from "@/data/projects";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/Icons";
import { useStill } from "@/lib/motion";
import { useLang, useT } from "@/i18n";

const COPY = {
  en: {
    lines: ["Built by", "Imsuya."],
    hint: "Throw the top one to see the next.",
    open: "See the project",
    all: (n: number) => `See all ${n} projects`,
    next: "Next project",
    prev: "Previous project",
    of: (a: number, b: number) => `${a} of ${b}`,
  },
  ms: {
    lines: ["Dibina oleh", "Imsuya."],
    hint: "Lontar yang teratas untuk melihat yang seterusnya.",
    open: "Lihat projek ini",
    all: (n: number) => `Lihat semua ${n} projek`,
    next: "Projek seterusnya",
    prev: "Projek sebelumnya",
    of: (a: number, b: number) => `${a} daripada ${b}`,
  },
};

const pictured = projects.filter((p) => p.image);
/** How the pile sits: never quite square, the way prints land on a table. */
const LIE = [
  { r: -1.6, x: 0, y: 0 },
  { r: 2.6, x: 14, y: 10 },
  { r: -4.2, x: -16, y: 18 },
  { r: 5.4, x: 22, y: 24 },
];

/** The print on top of the pile: pull it, throw it, or tap it. */
function TopPrint({ project, still, onGone }: { project: Project; still: boolean; onGone: () => void }) {
  const t = useT();
  const router = useRouter();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-500, 500], [-19, 16]);
  const moved = useRef(false);

  const end = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed > 480 || Math.abs(offset.x) > 190 || Math.abs(offset.y) > 170) {
      // It leaves at the speed it left the hand.
      const a = Math.atan2(velocity.y || offset.y, velocity.x || offset.x);
      const far = window.innerWidth * 1.15;
      const took = Math.min(0.55, Math.max(0.24, far / Math.max(speed, 2200)));
      void animate(y, y.get() + Math.sin(a) * far * 0.7, { duration: still ? 0 : took, ease: "easeOut" });
      animate(x, x.get() + Math.cos(a) * far, { duration: still ? 0 : took, ease: "easeOut" }).then(onGone);
    } else {
      animate(x, 0, { type: "spring", bounce: 0.35, duration: 0.5, velocity: velocity.x });
      animate(y, 0, { type: "spring", bounce: 0.35, duration: 0.5, velocity: velocity.y });
    }
  };

  return (
    <motion.div
      drag
      dragMomentum={false}
      style={{ x, y, rotate, touchAction: "pan-y" }}
      initial={false}
      onPointerDown={() => (moved.current = false)}
      onDragStart={() => (moved.current = true)}
      onDragEnd={end}
      onClick={() => {
        if (!moved.current) router.push(`/portfolio/${project.slug}`);
      }}
      whileTap={{ scale: 1.015 }}
      className="absolute inset-0 z-10 cursor-grab select-none active:cursor-grabbing"
    >
      <Print project={project} alt={`${project.name}, ${t(project.sector)}`} eager />
    </motion.div>
  );
}

function Print({ project, alt, eager = false }: { project: Project; alt: string; eager?: boolean }) {
  return (
    <div className="h-full w-full rounded-[10px] bg-white p-2 shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_34px_60px_-26px_rgba(8,29,56,0.5)] lg:rounded-[14px] lg:p-3.5">
      <div className="relative h-full w-full overflow-hidden rounded-[4px] bg-mist">
        <Image
          src={project.image!}
          alt={alt}
          fill
          draggable={false}
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 1024px) 92vw, 60vw"
          className="pointer-events-none object-cover"
        />
      </div>
    </div>
  );
}

export function Work() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const [at, setAt] = useState(0);
  const n = pictured.length;
  const now = pictured[at];
  const step = (by: number) => setAt((i) => (i + by + n) % n);

  return (
    <section className="overflow-hidden py-24 lg:py-36">
      <div className="shell grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:gap-16">
        <div className="max-lg:contents">
          <Headline lines={copy.lines} className="display-2" />
          <div className="max-lg:order-3 lg:mt-16">
            <div aria-live="polite" className="min-h-[8.75rem]">
              <p className="text-[0.9375rem] tabular-nums text-soft">{copy.of(at + 1, n)}</p>
              <p className="display-4 mt-1">{now.name}</p>
              <p className="mt-2 max-w-[24rem] text-[1.0625rem] leading-normal text-muted">{t(now.summary)}</p>
            </div>
            <Link href={`/portfolio/${now.slug}`} className="link mt-3 inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
              {copy.open}
              <span className="sr-only">: {now.name}</span>
            </Link>
            <div className="mt-5 flex items-center gap-2.5">
              <button type="button" onClick={() => step(-1)} aria-label={copy.prev} className="btn btn-line !min-h-12 !w-12 !px-0">
                <ArrowIcon className="rotate-180" />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={copy.next} className="btn btn-line !min-h-12 !w-12 !px-0">
                <ArrowIcon />
              </button>
              <p className="ml-2 max-w-[13rem] text-[0.9375rem] leading-snug text-soft">{copy.hint}</p>
            </div>
          </div>
        </div>

        <div className="relative mx-2 aspect-[1600/790] lg:mx-0 lg:mb-6">
          {[3, 2, 1].map((depth) => {
            const p = pictured[(at + depth) % n];
            const lie = LIE[depth];
            return (
              <motion.div
                key={p.slug}
                aria-hidden
                initial={depth === 3 ? { opacity: 0, rotate: lie.r, x: lie.x, y: lie.y } : false}
                animate={{ opacity: 1, rotate: lie.r, x: lie.x, y: lie.y }}
                transition={{ type: "spring", bounce: 0.2, duration: still ? 0 : 0.5 }}
                className="absolute inset-0"
              >
                <Print project={p} alt="" />
              </motion.div>
            );
          })}
          <motion.div key={now.slug} initial={still ? false : { rotate: LIE[1].r, x: LIE[1].x, y: LIE[1].y }} animate={{ rotate: LIE[0].r, x: 0, y: 0 }} transition={{ type: "spring", bounce: 0.28, duration: 0.5 }} className="absolute inset-0 z-10">
            <TopPrint project={now} still={still} onGone={() => step(1)} />
          </motion.div>
        </div>
      </div>

      <div className="shell mt-12 lg:mt-20">
        <Button href="/portfolio" tone="navy">
          {copy.all(projects.length)}
        </Button>
      </div>
    </section>
  );
}
