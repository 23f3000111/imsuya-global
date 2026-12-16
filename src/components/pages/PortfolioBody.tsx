"use client";

import { useMemo, useRef } from "react";
import dynamic from "next/dynamic";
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

const ProofLine = dynamic(() => import("@/components/three/scenes/ProofLine").then((m) => m.ProofLine), { ssr: false });

const COPY = {
  en: {
    lines: ["Proof,", "not promises."],
    // The client asked for the first word to carry the brand orange.
    accent: ["Proof"],
    intro: (n: number) =>
      `${n} projects, every one live and working for a real business. Pull the line along, or open any of them to see the full story.`,
    prev: "Pull the line back",
    next: "Pull the line along",
    all: "Every project",
    ctaHeading: ["Your project belongs", "on this page."],
    cta: "Start your project",
  },
  ms: {
    lines: ["Bukti,", "bukan janji."],
    accent: ["Bukti"],
    intro: (n: number) =>
      `${n} projek, setiap satu hidup dan bekerja untuk perniagaan sebenar. Tarik talinya, atau buka mana-mana untuk melihat kisah penuhnya.`,
    prev: "Tarik tali ke belakang",
    next: "Tarik tali ke hadapan",
    all: "Semua projek",
    ctaHeading: ["Projek anda layak", "berada di halaman ini."],
    cta: "Mulakan projek anda",
  },
};

export function PortfolioBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const router = useRouter();
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const travel = useRef(0);

  const sheets = useMemo(
    () => projects.map((p) => ({ slug: p.slug, name: p.name, sector: p.sector[lang], image: p.image })),
    [lang]
  );

  return (
    <>
      <section ref={host} className="stage-host relative flex h-svh min-h-[580px] flex-col justify-end overflow-hidden">
        <div className="shell relative pb-7 lg:pb-10">
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between md:gap-10">
            <Headline as="h1" lines={copy.lines} accent={copy.accent} className="display-2 md:whitespace-nowrap" />
            <div className="relative z-20 max-w-[27rem] max-md:pr-16 md:mb-2 lg:mr-44">
              <p className="lede !text-[1.0625rem]">{copy.intro(projects.length)}</p>
              <div className="mt-4 flex gap-2.5">
                {[1, -1].map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => (travel.current += dir)}
                    aria-label={dir > 0 ? copy.prev : copy.next}
                    className="btn btn-line !min-h-12 !w-12 bg-white !px-0"
                  >
                    <ArrowIcon className={dir > 0 ? "rotate-180" : ""} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <ProofLine host={host} sheets={sheets} still={still} top={3.25} travel={travel} onPick={(slug) => router.push(`/portfolio/${slug}`)} fallback={<SceneStill name="work" />} />
      </section>

      <section className="shell pb-24 pt-16 lg:pb-32 lg:pt-24">
        <h2 className="sr-only">{copy.all}</h2>
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10 lg:gap-y-16">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </section>

      <ClientLogos />

      <section className="shell py-24 text-center lg:py-36">
        <Headline lines={copy.ctaHeading} className="display-2" />
        <Button href="/contact" tone="coral" className="mt-10">
          {copy.cta}
        </Button>
      </section>
    </>
  );
}
