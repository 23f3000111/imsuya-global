"use client";

import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { projects, type Project } from "@/data/projects";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Headline } from "@/components/ui/Headline";
import { Button } from "@/components/ui/Button";
import { OutIcon } from "@/components/ui/Icons";
import { useStill } from "@/lib/motion";
import { useLang, useT } from "@/i18n";
import type { Hung } from "@/components/three/scenes/Hang";

const Hang = dynamic(() => import("@/components/three/scenes/Hang").then((m) => m.Hang), { ssr: false });

const COPY = {
  en: {
    visit: "Visit the live site",
    linkSoon: "Live link coming soon",
    all: "All our work",
    about: ["About this", "project."],
    aboutSoon:
      "The full case study for this project is being written. Scope, process and results will live here soon.",
    sector: "Sector",
    by: "Delivered by",
    more: ["More", "work."],
    allProjects: "See all projects",
    ctaHeading: ["Want results", "like this?"],
    cta: "Start your project",
  },
  ms: {
    visit: "Lawati laman sebenar",
    linkSoon: "Pautan akan datang",
    all: "Semua kerja kami",
    about: ["Tentang projek", "ini."],
    aboutSoon:
      "Kajian kes penuh untuk projek ini sedang ditulis. Skop, proses dan hasil akan dipaparkan di sini tidak lama lagi.",
    sector: "Sektor",
    by: "Dihasilkan oleh",
    more: ["Kerja", "lain."],
    allProjects: "Lihat semua projek",
    ctaHeading: ["Mahu hasil", "seperti ini?"],
    cta: "Mulakan projek anda",
  },
};

/** What the window's address bar says: the client's own domain, or their name while the site is still on ours. */
function address(p: Project) {
  try {
    const host = new URL(p.url).hostname.replace(/^www\./, "");
    if (!/github\.io$|vercel\.app$/.test(host)) return host;
  } catch {}
  return p.name;
}

export function ProjectBody({ project }: { project: Project }) {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  const items = useMemo(
    (): Hung[] =>
      project.image
        ? [{ id: project.slug, kind: "browser", sites: [{ image: project.image, address: address(project) }], x: 0, y: 0, size: 0.98 }]
        : [{ id: project.slug, kind: "mark", x: 0, y: 0, size: 0.6 }],
    [project]
  );

  // The next two in the client's own order, so each page leads somewhere new.
  const at = projects.findIndex((p) => p.slug === project.slug);
  const others = [1, 2].map((n) => projects[(at + n) % projects.length]);
  const live = project.url !== "#";

  return (
    <>
      <section ref={host} className="stage-host relative overflow-hidden lg:h-svh lg:min-h-[580px]">
        <div className="shell relative grid content-start gap-6 pb-14 pt-[6.5rem] lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:content-center lg:items-center lg:gap-12 lg:pb-10 lg:pt-24">
          <div ref={spot} aria-hidden className="mx-auto aspect-[1/0.66] w-full max-w-[30rem] lg:order-2 lg:aspect-auto lg:h-[min(70svh,44rem)] lg:max-w-none" />
          <div className="relative z-10 lg:order-1">
            <Headline
              as="h1"
              lines={[project.name]}
              className="text-balance text-[clamp(2.8rem,min(6.4vw,13vh),7.25rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
            />
            <p className="lede mt-6 max-w-[31rem]">{t(project.summary)}</p>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              {live ? (
                <Button href={project.url} external tone="coral">
                  {copy.visit}
                  <OutIcon />
                </Button>
              ) : (
                <p className="text-[1.0625rem] text-muted">{copy.linkSoon}</p>
              )}
              <Button href="/portfolio" tone="line" className="bg-white/70">
                {copy.all}
              </Button>
            </div>
          </div>
        </div>
        <Hang key={project.slug} host={host} spot={spot} items={items} still={still} />
      </section>

      {/* The capture at its own proportions: contained, never cropped. */}
      {project.image && (
        <div className="shell">
          <div className="relative aspect-[1600/748] w-full overflow-hidden rounded-[20px] bg-mist shadow-[0_0_0_1px_rgba(8,29,56,0.1)] lg:rounded-[36px]">
            <Image src={project.image} alt={`${project.name} website by Imsuya Global`} fill sizes="(max-width: 1560px) 100vw, 1560px" className="object-contain" />
          </div>
        </div>
      )}

      <section className="shell grid gap-10 py-20 lg:grid-cols-12 lg:gap-16 lg:py-32">
        <Headline lines={copy.about} className="display-3 lg:col-span-5" />
        <div className="lg:col-span-7">
          {/* Placeholder until the real case-study copy is provided. */}
          <p className="text-pretty text-[1.25rem] leading-normal lg:text-[1.5rem]">{copy.aboutSoon}</p>
          <dl className="mt-10 text-[1.125rem]">
            {[
              [copy.sector, project.variant ? `${t(project.sector)}, ${t(project.variant)}` : t(project.sector)],
              [copy.by, "Imsuya Global"],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-between gap-6 border-t border-line py-4 last:border-b">
                <dt className="text-muted">{term}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell pb-24 lg:pb-36">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-14">
          <Headline lines={[copy.more.join(" ")]} className="display-2" />
          <Link href="/portfolio" className="link inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
            {copy.allProjects}
          </Link>
        </div>
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10">
          {others.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>

      <section data-ground="navy" className="bg-navy text-white">
        <div className="shell flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <Headline lines={copy.ctaHeading} className="display-1" />
          <Button href="/contact" tone="coral" className="lg:mb-3">
            {copy.cta}
          </Button>
        </div>
      </section>
    </>
  );
}
