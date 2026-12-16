"use client";

import { useMemo, useRef, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { services, type Service } from "@/data/services";
import { projects } from "@/data/projects";
import { aiProducts } from "@/data/aiProducts";
import { merchandise } from "@/data/merchandise";
import { legendaryCrm } from "@/data/crm";
import { ProductDemo } from "@/components/ui/ProductDemo";
import { ShowcaseGallery } from "@/components/ui/ShowcaseGallery";
import { ServiceIcon } from "@/components/ui/ServiceIcon";
import { ServiceRail } from "@/components/ui/ServiceRail";
import { ProcessFlow } from "@/components/ui/ProcessFlow";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { Button } from "@/components/ui/Button";
import { useStill } from "@/lib/motion";
import { useLang, useT } from "@/i18n";
import type { Hung, Site } from "@/components/three/scenes/Hang";

const Hang = dynamic(() => import("@/components/three/scenes/Hang").then((m) => m.Hang), { ssr: false });

const COPY = {
  en: {
    process: ["How we run it,", "and what you get."],
    processIntro:
      "Six stages from first conversation to launch day. The deliverables sit against the stage that produces them.",
    youGet: "You get",
    related: ["In the", "wild."],
    merch: ["Brands we have", "produced for."],
    merchList: "What we produced",
    merchAlt: "merchandise designed by Imsuya Global",
    demos: ["Shipped and", "running."],
    demosIntro:
      "Two builds live in front of real customers right now: a support chatbot and an intelligent booking flow. Both are open, so go and use them.",
    merchIntro: "Full presentation boards. Open one to read it at size, with the brief beside it.",
    crm: ["Legendary", "Retail CRM."],
    crmIntro:
      "A retail operations programme built for Legendary, the Malaysian perfume house: one system from the managing director's morning view down to a promoter closing the day on the shop floor. Open any screen to read it at size.",
    crmList: "What it does",
    crmAlt: "Legendary Retail CRM, built by Imsuya Global",
    allProjects: "See all projects",
    ready: ["Ready when", "you are."],
    cta: "Start this project",
    assistants: "Meet the AI assistants",
    others: "Our other services",
  },
  ms: {
    process: ["Cara kami laksanakan,", "dan apa anda dapat."],
    processIntro:
      "Enam peringkat dari perbualan pertama hingga hari pelancaran. Hasil kerja diletakkan pada peringkat yang menghasilkannya.",
    youGet: "Anda dapat",
    related: ["Dalam dunia", "sebenar."],
    merch: ["Jenama yang", "kami hasilkan."],
    merchList: "Apa yang kami hasilkan",
    merchAlt: "barangan direka oleh Imsuya Global",
    demos: ["Sudah", "dilancarkan."],
    demosIntro:
      "Dua binaan sedang berkhidmat kepada pelanggan sebenar sekarang: chatbot sokongan dan aliran tempahan pintar. Kedua-duanya terbuka, jadi cubalah sendiri.",
    merchIntro: "Papan pembentangan penuh. Buka satu untuk membacanya pada saiz sebenar, dengan taklimatnya di sebelah.",
    crm: ["Legendary", "Retail CRM."],
    crmIntro:
      "Program operasi runcit yang dibina untuk Legendary, rumah minyak wangi Malaysia: satu sistem dari paparan pagi pengarah urusan hingga promoter menutup hari di lantai jualan. Buka mana-mana skrin untuk membacanya pada saiz penuh.",
    crmList: "Apa fungsinya",
    crmAlt: "Legendary Retail CRM, dibina oleh Imsuya Global",
    allProjects: "Lihat semua projek",
    ready: ["Sedia bila", "anda sedia."],
    cta: "Mulakan projek ini",
    assistants: "Kenali pembantu AI",
    others: "Perkhidmatan kami yang lain",
  },
};

/**
 * Which process stage hands over which deliverable. Discovery and Testing are
 * deliberately blank: they are checks on the work, not things you walk away
 * with, and forcing one onto them would be noise.
 */
const STAGE_OF_FEATURE = [1, 2, 3, 5];

const LIVE: Site[] = [
  { image: "/work/roadtainers.jpg", address: "roadtainers.co.ke" },
  { image: "/work/twinkle-kidz.jpg", address: "twinklekidzttdi.com" },
  { image: "/work/px98.jpg", address: "px98lubricants.com" },
  { image: "/work/mir.jpg", address: "myindustrialrealtors.com" },
  { image: "/work/legendary.jpg", address: "legendary.com.my" },
];
const APPS: Site[] = [
  { image: "/services/demos/gigyard.jpg", address: "gigyard.com.au" },
  { image: "/services/demos/safeeds-auto-transport.jpg", address: "safeedsautotransport.com" },
];

export function ServiceBody({ service }: { service: Service }) {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);

  const deliverableFor = (stage: number) => {
    const idx = STAGE_OF_FEATURE.indexOf(stage);
    return idx === -1 ? undefined : service.features[idx];
  };

  const related = service.related
    .map((r) => projects.find((p) => p.slug === r))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  /** What hangs in front of the headline: the thing this service makes. */
  const items = useMemo((): Hung[] => {
    const board = (i: number) => ({ kind: "board" as const, image: merchandise[i].image, name: merchandise[i].name, note: merchandise[i].kind[lang] });
    switch (service.slug) {
      case "website-design-development":
        return [{ id: "site", kind: "browser", sites: LIVE, x: 0, y: 0, size: 0.98 }];
      case "custom-web-applications":
        return [
          { id: "gigyard", kind: "browser", sites: APPS, x: -0.06, y: 0.18, size: 0.84 },
          { id: "safeeds", kind: "browser", sites: [APPS[1], APPS[0]], x: 0.12, y: -0.24, size: 0.7, z: 1.1 },
        ];
      case "ai-products":
        return [
          { id: "voice", kind: "orb", x: -0.2, y: 0.12, size: 0.5 },
          { id: "chat", kind: "phone", x: 0.26, y: -0.04, size: 0.4, z: 0.5 },
        ];
      default:
        return [
          { id: "pickle", ...board(5), x: -0.08, y: 0.22, size: 0.8 },
          { id: "legion", ...board(3), x: 0.12, y: -0.22, size: 0.72, z: 1 },
        ];
    }
  }, [service.slug, lang]);

  return (
    <>
      {/* Jump straight to any other discipline without going back a page. */}
      <ServiceRail activeSlug={service.slug} />

      <section ref={host} className="stage-host relative overflow-hidden lg:h-svh lg:min-h-[580px]">
        <div className="shell shell-rail relative grid content-start gap-6 pb-14 pt-[6.5rem] lg:h-full lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:content-center lg:items-center lg:gap-10 lg:pb-10 lg:pt-24">
          <div ref={spot} aria-hidden className="mx-auto aspect-[1/0.82] w-full max-w-[27rem] lg:order-2 lg:aspect-auto lg:h-[min(74svh,46rem)] lg:max-w-none" />
          <div className="relative z-10 lg:order-1">
            <Headline
              as="h1"
              lines={[t(service.short)]}
              className="text-balance text-[clamp(2.6rem,min(5.5vw,11.5vh),6.25rem)] font-semibold leading-[0.97] tracking-[-0.05em]"
            />
            <p className="mt-5 max-w-[33rem] text-balance text-[1.25rem] font-medium leading-snug lg:text-[1.375rem]">{t(service.tagline)}</p>
            <p className="mt-4 max-w-[35rem] text-pretty text-[1.0625rem] leading-normal text-muted">{t(service.description)}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <Button href="/contact" tone="coral">
                {copy.cta}
              </Button>
              {service.slug === "ai-products" && (
                <Button href="/ai-assistants" tone="line" className="bg-white/70">
                  {copy.assistants}
                </Button>
              )}
            </div>
          </div>
        </div>
        <Hang key={service.slug} host={host} spot={spot} items={items} still={still} fallback={<SceneStill name={service.slug} />} />
      </section>

      {/*
        Live builds, shown as the running products themselves rather than as a
        list of capabilities. Safeeds and GigYard sat on the AI page until the
        September review moved them here, under Web Apps & Software Systems.
      */}
      {service.slug === "custom-web-applications" && (
        <Proofs heading={copy.demos} intro={copy.demosIntro}>
          <div className="grid gap-x-10 gap-y-16 lg:grid-cols-2">
            {aiProducts.map((p) => (
              <ProductDemo key={p.slug} product={p} lang={lang} />
            ))}
          </div>
        </Proofs>
      )}

      {/* The AI page's proof: the four CRM screens and nothing else, at the
          client's request. */}
      {service.slug === "ai-products" && (
        <Proofs heading={copy.crm} intro={copy.crmIntro}>
          <ShowcaseGallery items={legendaryCrm} lang={lang} listLabel={copy.crmList} altSuffix={copy.crmAlt} columns={2} frame="screen" />
        </Proofs>
      )}

      {/*
        Physical work. Merchandise was its own service line until the offer was
        cut to four; it is part of Custom Digital Design now, and its proof
        travels with it.
      */}
      {service.slug === "custom-digital-design" && (
        <Proofs heading={copy.merch} accent={lang === "en" ? ["Brands"] : ["Jenama"]} intro={copy.merchIntro}>
          <ShowcaseGallery items={merchandise} lang={lang} listLabel={copy.merchList} altSuffix={copy.merchAlt} />
        </Proofs>
      )}

      {/*
        One section, not two: the deliverables hang off the stage of the
        process that actually produces them, so the run reads start to finish.
        Drawn as a diagram rather than a grid of cards, at the client's request.
      */}
      <section data-ground="navy" className="bg-navy text-white">
        <div className="shell shell-rail py-20 lg:py-32">
          <div className="mb-14 grid gap-6 lg:mb-20 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
            <Headline lines={copy.process} className="display-2" />
            <p className="max-w-[30rem] text-[1.125rem] leading-normal text-white/80">{copy.processIntro}</p>
          </div>
          <ProcessFlow deliverableFor={deliverableFor} youGetLabel={copy.youGet} />
        </div>
      </section>

      {/* Related work. The AI page carries its own CRM screens above, so it
          does not need a second, weaker version of the same section. */}
      {related.length > 0 && (
        <section className="shell shell-rail pt-20 lg:pt-32">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-14">
            <Headline lines={[copy.related.join(" ")]} className="display-2" />
            <Link href="/portfolio" className="link inline-flex min-h-11 items-center text-[1.0625rem] font-medium">
              {copy.allProjects}
            </Link>
          </div>
          <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:gap-x-10">
            {related.slice(0, 2).map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}

      <section className="shell shell-rail py-20 lg:py-32">
        <h2 className="sr-only">{copy.others}</h2>
        <ul className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {services
            .filter((s) => s.slug !== service.slug)
            .map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/services/${s.slug}`}
                  className="group flex h-full items-center gap-4 rounded-[24px] bg-mist p-5 transition-colors duration-200 hover:bg-navy hover:text-white lg:flex-col lg:items-start lg:gap-10 lg:rounded-[32px] lg:p-8"
                >
                  <ServiceIcon slug={s.slug} className="size-10 shrink-0 text-coral lg:size-14" />
                  <span className="text-[1.25rem] font-semibold leading-tight tracking-[-0.03em] lg:text-[1.75rem]">{t(s.short)}</span>
                </Link>
              </li>
            ))}
        </ul>
      </section>

      <section data-ground="coral" className="bg-coral">
        <div className="shell shell-rail flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <Headline lines={copy.ready} plain className="display-1 text-white" />
          <Button href="/contact" tone="navy" className="lg:mb-3">
            {copy.cta}
          </Button>
        </div>
      </section>
    </>
  );
}

function Proofs({ heading, accent, intro, children }: { heading: string[]; accent?: string[]; intro: string; children: ReactNode }) {
  return (
    <section className="shell shell-rail pb-24 pt-12 lg:pb-36 lg:pt-24">
      <div className="mb-12 grid gap-6 lg:mb-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <Headline lines={heading} accent={accent} className="display-2" />
        <p className="max-w-[34rem] text-pretty text-[1.125rem] leading-normal text-muted">{intro}</p>
      </div>
      {children}
    </section>
  );
}
