"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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

const Mosaic = dynamic(() => import("@/components/three/scenes/Mosaic").then((m) => m.Mosaic), { ssr: false });
const Bot = dynamic(() => import("@/components/three/scenes/Bot").then((m) => m.Bot), { ssr: false });

const COPY = {
  en: {
    process: ["How we run it,", "and what you get."],
    processIntro: "Six stages, from the first call to launch day.",
    youGet: "You get",
    related: ["Samples of our", "Creations."],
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
    processIntro: "Enam peringkat, dari panggilan pertama hingga hari pelancaran.",
    youGet: "Anda dapat",
    related: ["Contoh hasil", "ciptaan kami."],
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

/** What each service's header shows, turning over from one to the next. */
const SHOWS: Record<string, { pictures: string[]; aspect: number }> = {
  "website-design-development": {
    pictures: ["/work/roadtainers.jpg", "/work/twinkle-kidz.jpg", "/work/px98.jpg", "/work/mir.jpg", "/work/legendary.jpg"],
    aspect: 1600 / 748,
  },
  "custom-web-applications": {
    pictures: ["/services/demos/gigyard.jpg", "/services/demos/safeeds-auto-transport.jpg"],
    aspect: 1600 / 800,
  },
  "custom-digital-design": {
    pictures: ["/merchandise/house-of-pickle.jpg", "/merchandise/legion-tactical.jpg", "/merchandise/sws-sprint-cup.jpg", "/merchandise/evas-racing-team.jpg"],
    aspect: 1.5,
  },
};
const HOLD = 4800;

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

  // The header's picture turns over to the next one now and then, and when tapped.
  const show = SHOWS[service.slug];
  const [at, setAt] = useState(0);
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const q = window.matchMedia("(max-width: 767px)");
    const set = () => setNarrow(q.matches);
    set();
    q.addEventListener("change", set);
    return () => q.removeEventListener("change", set);
  }, []);
  useEffect(() => {
    if (still || !show || show.pictures.length < 2) return;
    let onScreen = true;
    const io = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting), { threshold: 0.35 });
    if (host.current) io.observe(host.current);
    const timer = window.setInterval(() => {
      if (onScreen && !document.hidden) setAt((i) => (i + 1) % show.pictures.length);
    }, HOLD);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [still, show]);
  const [pulse, setPulse] = useState(0);
  const level = useRef(0);

  return (
    <>
      {/* Jump straight to any other discipline without going back a page. */}
      <ServiceRail activeSlug={service.slug} />

      <section ref={host} className="stage-host relative overflow-hidden">
        <div className="shell shell-rail relative grid content-start gap-6 pb-14 pt-[6.5rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:items-start lg:gap-10 lg:pb-16 lg:pt-[calc(4.5rem+6vh)]">
          <div
            ref={spot}
            aria-hidden
            style={{ "--pic": show ? show.aspect : 1.2 } as CSSProperties}
            className="mx-auto aspect-[1/0.82] w-full max-w-[27rem] lg:order-2 lg:aspect-[var(--pic)] lg:max-h-[min(70svh,44rem)] lg:max-w-none"
          />
          <div className="relative z-10 lg:order-1">
            <Headline
              as="h1"
              lines={[t(service.short)]}
              className="text-balance text-[clamp(2.4rem,min(4.3vw,9.5vh),4.9rem)] font-semibold leading-[0.97] tracking-[-0.05em]"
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
        {show ? (
          <Mosaic
            key={service.slug}
            host={host}
            spot={spot}
            pictures={show.pictures}
            aspect={show.aspect}
            cols={narrow ? 20 : 30}
            index={at}
            pulse={pulse}
            still={still}
            onPick={() => (show.pictures.length > 1 ? setAt((i) => (i + 1) % show.pictures.length) : setPulse((n) => n + 1))}
            fallback={<SceneStill name={service.slug} />}
          />
        ) : (
          <Bot host={host} spot={spot} tone="night" level={level} still={still} wall fallback={<SceneStill name={service.slug} />} />
        )}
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
        <div className="shell shell-rail py-20 lg:py-24">
          <div className="mb-14 xl:mb-14 xl:text-center">
            <Headline lines={copy.process} className="display-2" />
            <p className="mt-5 text-[1.1875rem] leading-normal text-white/80">{copy.processIntro}</p>
          </div>
          <ProcessFlow deliverableFor={deliverableFor} youGetLabel={copy.youGet} />
        </div>
      </section>

      {/* Related work. The AI page carries its own CRM screens above, so it
          does not need a second, weaker version of the same section. */}
      {related.length > 0 && (
        <section className="shell shell-rail pt-20 lg:pt-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 lg:mb-10">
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

      <section className="shell shell-rail py-20 lg:py-24">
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
        <div className="shell shell-rail flex flex-col items-start gap-8 py-20 lg:flex-row lg:items-end lg:justify-between lg:py-20">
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
    <section className="shell shell-rail pb-20 pt-12 lg:pb-24 lg:pt-24">
      <div className="mb-12 grid gap-6 lg:mb-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-end lg:gap-16">
        <Headline lines={heading} accent={accent} className="display-2" />
        <p className="max-w-[34rem] text-pretty text-[1.125rem] leading-normal text-muted">{intro}</p>
      </div>
      {children}
    </section>
  );
}
