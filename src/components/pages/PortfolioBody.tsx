"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { projects } from "@/data/projects";
import { ClientLogos } from "@/components/ui/ClientLogos";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { Button } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/Icons";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";

const Mosaic = dynamic(() => import("@/components/three/scenes/Mosaic").then((m) => m.Mosaic), { ssr: false });

const COPY = {
  en: {
    lines: ["Proof,", "not promises."],
    // The client asked for the first word to carry the brand orange.
    accent: ["Proof"],
    intro: "Websites and systems we have designed and built for real businesses. Open any of them to see the full story.",
    prev: "Previous project",
    next: "Next project",
    open: (name: string) => `Open ${name}`,
    all: "Every project",
    ctaHeading: ["Your project belongs", "on this page."],
    cta: "Start your project",
  },
  ms: {
    lines: ["Bukti,", "bukan janji."],
    accent: ["Bukti"],
    intro: "Laman web dan sistem yang kami reka dan bina untuk perniagaan sebenar. Buka mana-mana untuk melihat kisah penuhnya.",
    prev: "Projek sebelumnya",
    next: "Projek seterusnya",
    open: (name: string) => `Buka ${name}`,
    all: "Semua projek",
    ctaHeading: ["Projek anda layak", "berada di halaman ini."],
    cta: "Mulakan projek anda",
  },
};

const pictured = projects.filter((p) => p.image);
/** How long each project stays up before the next one turns over. */
const HOLD = 5200;

export function PortfolioBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const router = useRouter();
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const resting = useRef(false);
  const pictures = useMemo(() => pictured.map((p) => p.image!), []);
  const now = pictured[at];
  const step = (by: number) => setAt((i) => (i + by + pictured.length) % pictured.length);

  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px)");
    const set = () => setNarrow(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);

  // One project after another, while someone can see it and isn't pointing at it.
  useEffect(() => {
    if (still) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.35 });
    if (host.current) io.observe(host.current);
    const timer = window.setInterval(() => {
      if (onScreen && !resting.current && !document.hidden) setAt((i) => (i + 1) % pictured.length);
    }, HOLD);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [still]);

  return (
    <>
      <section
        ref={host}
        onPointerEnter={(e) => e.pointerType === "mouse" && (resting.current = true)}
        onPointerLeave={() => (resting.current = false)}
        className="stage-host relative overflow-hidden"
      >
        <div className="shell relative grid gap-y-4 pb-7 pt-[5.75rem] lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:items-start lg:gap-x-12 lg:pb-10 lg:pt-[calc(4.5rem+6vh)]">
          <div className="lg:order-2">
            {/* The picture, made of tiles, turns over to the next project. */}
            <div ref={spot} aria-hidden className="relative aspect-[1600/748] w-full" />
            <p aria-live="polite" className="relative z-10 mt-3 flex min-h-11 flex-wrap items-baseline justify-center gap-x-3 text-center">
              <Link href={`/portfolio/${now.slug}`} className="link text-[1.125rem] font-semibold tracking-[-0.02em] lg:text-[1.25rem]">
                {now.name}
                <span className="sr-only">: {copy.open(now.name)}</span>
              </Link>
              <span className="text-[1rem] text-muted">{now.sector[lang]}</span>
            </p>
          </div>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10 lg:order-1 lg:flex-col lg:items-start lg:gap-7">
            <Headline as="h1" lines={copy.lines} accent={copy.accent} className="display-2 md:max-lg:whitespace-nowrap" />
            <div className="relative z-20 max-w-[27rem] max-md:pr-16 md:mb-2 lg:mb-0">
              <p className="lede !text-[1.0625rem]">{copy.intro}</p>
              <div className="mt-5 flex gap-2.5">
                {[-1, 1].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => step(dir)}
                    aria-label={dir < 0 ? copy.prev : copy.next}
                    className="btn btn-line !min-h-12 !w-12 bg-white !px-0"
                  >
                    <ArrowIcon className={dir < 0 ? "rotate-180" : ""} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <Mosaic
          host={host}
          spot={spot}
          pictures={pictures}
          index={at}
          cols={narrow ? 22 : 36}
          still={still}
          onPick={() => router.push(`/portfolio/${now.slug}`)}
          fallback={<SceneStill name="work" />}
        />
      </section>

      <section className="shell pb-20 pt-16 lg:pb-24 lg:pt-24">
        <h2 className="sr-only">{copy.all}</h2>
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-8 lg:gap-y-12 xl:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" />
          ))}
        </div>
      </section>

      <ClientLogos />

      <section className="shell py-20 text-center lg:py-24">
        <Headline lines={copy.ctaHeading} className="display-2" />
        <Button href="/contact" tone="coral" className="mt-10">
          {copy.cta}
        </Button>
      </section>
    </>
  );
}
