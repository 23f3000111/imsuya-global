"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { ConversationalForm } from "@/components/contact/ConversationalForm";
import { FaqList } from "@/components/ui/FaqList";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { site, socials, office, whatsappLink } from "@/data/site";
import { SOCIAL_ICONS, WhatsAppIcon, MailIcon, OutIcon } from "@/components/ui/Icons";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";

const Receiver = dynamic(() => import("@/components/three/scenes/Receiver").then((m) => m.Receiver), { ssr: false });

const COPY = {
  en: {
    lines: ["Tell us what", "you're building."],
    intro: "Four questions, sixty seconds. Your brief lands directly on our phone, and we reply within one business day.",
    direct: ["Want to talk", "to a human?"],
    whatsapp: "WhatsApp us",
    email: "Email us",
    waMessage: "Hi Imsuya Global, I'd like to talk about a project.",
    hours: "Monday to Friday, 9am to 6pm MYT",
    follow: "Find us online",
    mapHeading: ["Come and", "say hello."],
    mapTitle: "Map to the Imsuya Global office in Damansara Perdana",
    faqHeading: ["Everything clients ask", "before we start."],
  },
  ms: {
    lines: ["Ceritakan apa", "yang anda bina."],
    intro: "Empat soalan, enam puluh saat. Brief anda terus sampai ke telefon kami, dan kami membalas dalam satu hari bekerja.",
    direct: ["Mahu bercakap", "dengan manusia?"],
    whatsapp: "WhatsApp kami",
    email: "E-mel kami",
    waMessage: "Hai Imsuya Global, saya ingin berbincang tentang satu projek.",
    hours: "Isnin hingga Jumaat, 9 pagi hingga 6 petang MYT",
    follow: "Cari kami di talian",
    mapHeading: ["Datang dan", "sapa kami."],
    mapTitle: "Peta ke pejabat Imsuya Global di Damansara Perdana",
    faqHeading: ["Semua yang pelanggan tanya", "sebelum kami mula."],
  },
};

export function ContactBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const call = useRef<HTMLAnchorElement>(null);

  return (
    <>
      <section ref={host} className="stage-host relative flex min-h-[max(600px,100svh)] flex-col overflow-hidden lg:min-h-[max(600px,min(100svh,52rem))]">
        <div className="shell relative grid flex-1 grid-cols-1 content-start gap-x-8 pb-8 pt-[5.25rem] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:content-start lg:pb-6 lg:pt-[calc(4.5rem+6vh)]">
          <div className="relative z-10 lg:self-start">
            <Headline
              as="h1"
              lines={copy.lines}
              className="text-[clamp(2.4rem,min(4.6vw,10vh),5rem)] font-semibold leading-[0.96] tracking-[-0.05em]"
            />
            <p className="mt-4 max-w-[34rem] text-pretty text-[1.0625rem] leading-normal text-muted lg:mt-5">{copy.intro}</p>
            <div className="mt-7 lg:mt-8">
              <ConversationalForm compact />
            </div>
          </div>
          <div ref={spot} aria-hidden className="h-[13.5rem] w-full max-lg:-order-1 max-lg:mb-5 lg:h-[calc(min(100svh,52rem)-8rem)] lg:self-center" />
        </div>
        <Receiver host={host} spot={spot} still={still} onPick={() => call.current?.focus()} fallback={<SceneStill name="receiver" />} />
      </section>

      <section className="shell grid gap-10 pb-20 pt-10 lg:grid-cols-12 lg:gap-12 lg:pb-24 lg:pt-20">
        <Headline lines={copy.direct} className="display-3 lg:col-span-5" />
        <div className="lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-2">
            <a
              ref={call}
              href={whatsappLink(copy.waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-h-[10.5rem] flex-col justify-between rounded-[28px] bg-coral p-6 text-navy transition-transform duration-200 active:scale-[0.985]"
            >
              <span className="flex items-start justify-between">
                <WhatsAppIcon className="!size-8" />
                <OutIcon className="!size-7 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span>
                <span className="block text-[1.5rem] font-semibold leading-tight tracking-[-0.03em]">{copy.whatsapp}</span>
                <span className="text-[1.0625rem] font-medium">{site.whatsappDisplay}</span>
              </span>
            </a>
            <a
              href={`mailto:${site.email}`}
              className="group flex min-h-[10.5rem] flex-col justify-between rounded-[28px] bg-navy p-6 text-white transition-transform duration-200 active:scale-[0.985]"
            >
              <span className="flex items-start justify-between">
                <MailIcon className="!size-8" />
                <OutIcon className="!size-7 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              <span>
                <span className="block text-[1.5rem] font-semibold leading-tight tracking-[-0.03em]">{copy.email}</span>
                <span className="text-[1.0625rem] text-white/80">{site.email}</span>
              </span>
            </a>
          </div>
          <div className="mt-6 flex flex-col gap-4 text-[1.0625rem] text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>{copy.hours}</p>
            <ul aria-label={copy.follow} className="flex gap-2">
              {socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      className="flex size-12 items-center justify-center rounded-full text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.2)] transition-colors duration-200 hover:bg-navy hover:text-white"
                    >
                      {Icon && <Icon className="!size-5" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section className="shell pb-20 lg:pb-24">
        <div className="mb-8 flex flex-col justify-between gap-5 lg:mb-12 lg:flex-row lg:items-end">
          <Headline lines={copy.mapHeading} className="display-2" />
          <address className="text-[1.0625rem] not-italic leading-relaxed text-muted lg:text-right">
            {office.lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        </div>
        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-mist sm:aspect-[16/10] lg:aspect-[21/9] lg:rounded-[44px]">
          <iframe
            src={office.mapEmbed}
            title={copy.mapTitle}
            loading="lazy"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </section>

      {/* Cost, timeline, ownership, what happens after launch. The "what do
          you actually do" set lives on /services, so the two pages never carry
          the same FAQ rich result. */}
      <section id="faq" className="shell grid scroll-mt-28 gap-10 pb-20 lg:grid-cols-12 lg:gap-16 lg:pb-24">
        <Headline lines={copy.faqHeading} className="display-3 lg:col-span-5" />
        <div className="lg:col-span-7">
          <FaqList topic="engagement" />
        </div>
      </section>
    </>
  );
}
