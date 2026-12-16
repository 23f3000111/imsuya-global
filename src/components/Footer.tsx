"use client";

import Link from "next/link";
import { site, socials, office, whatsappLink } from "@/data/site";
import { FaqList } from "@/components/ui/FaqList";
import { Logo } from "@/components/ui/Logo";
import { SOCIAL_ICONS, WhatsAppIcon, MailIcon } from "@/components/ui/Icons";
import { scrollToTop } from "./providers/SmoothScroll";
import { useLang } from "@/i18n";

const COPY = {
  en: {
    tagline: "Digital transformation partners.",
    whatsapp: "Hi Imsuya Global, I'd like to talk about a project.",
    menu: "Menu",
    faqLabel: "Questions we get asked",
    faqAll: "Read all the answers",
    links: [
      { href: "/", label: "Home" },
      { href: "/portfolio", label: "Work" },
      { href: "/services", label: "Services" },
      { href: "/team", label: "Team" },
      { href: "/free-audit", label: "Free audit" },
      { href: "/ai-assistants", label: "AI assistants" },
      { href: "/contact", label: "Contact" },
    ],
    privacy: "Privacy notice",
    credit: "Designed and Powered by Imsuya Global",
    strap: "Creative Digital Design & Smart Website Development Studio",
  },
  ms: {
    tagline: "Rakan transformasi digital.",
    whatsapp: "Hai Imsuya Global, saya ingin berbincang tentang satu projek.",
    menu: "Menu",
    faqLabel: "Soalan yang sering ditanya",
    faqAll: "Baca semua jawapan",
    links: [
      { href: "/", label: "Laman Utama" },
      { href: "/portfolio", label: "Kerja" },
      { href: "/services", label: "Perkhidmatan" },
      { href: "/team", label: "Pasukan" },
      { href: "/free-audit", label: "Audit percuma" },
      { href: "/ai-assistants", label: "Pembantu AI" },
      { href: "/contact", label: "Hubungi" },
    ],
    privacy: "Notis privasi",
    credit: "Direka dan Dikuasakan oleh Imsuya Global",
    strap: "Studio Reka Bentuk Digital Kreatif & Pembangunan Laman Web Pintar",
  },
};

export function Footer() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <footer data-ground="navy" className="relative overflow-hidden border-t border-white/15 bg-navy text-white">
      <div className="shell pb-10 pt-16 lg:pt-24">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Logo tone="white" className="h-11" />
            <p className="display-4 mt-7 max-w-[18rem]">{copy.tagline}</p>

            <div className="mt-8 flex flex-col items-start text-[1.0625rem]">
              <a href={`mailto:${site.email}`} className="link flex min-h-11 items-center gap-3">
                <MailIcon className="!size-5" />
                {site.email}
              </a>
              <a href={whatsappLink(copy.whatsapp)} target="_blank" rel="noopener noreferrer" className="link flex min-h-11 items-center gap-3">
                <WhatsAppIcon className="!size-5" />
                {site.whatsappDisplay}
              </a>
            </div>
            <address className="mt-4 text-[1rem] not-italic leading-relaxed text-white/75">
              {office.lines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <ul className="mt-6 flex gap-2">
              {socials.map((s) => {
                const Icon = SOCIAL_ICONS[s.name];
                return (
                  <li key={s.name}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      className="flex size-12 items-center justify-center rounded-full bg-white/10 transition-colors duration-200 hover:bg-white hover:text-navy"
                    >
                      {Icon && <Icon className="!size-5" />}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          <nav aria-label={copy.menu} className="lg:col-span-3">
            <ul className="flex flex-col items-start">
              {copy.links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={l.href === "/" ? () => scrollToTop() : undefined}
                    className="inline-flex min-h-11 items-center text-[1.375rem] font-medium tracking-[-0.025em] transition-colors duration-200 hover:text-coral"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-5">
            <p className="mb-4 text-[1.0625rem] text-white/75">{copy.faqLabel}</p>
            <FaqList limit={4} tone="dark" />
            <Link href="/contact#faq" className="link mt-4 inline-flex min-h-11 items-center font-medium">
              {copy.faqAll}
            </Link>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-2 text-[0.9375rem] text-white/70 lg:mt-20 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
          <p>{copy.credit}</p>
          <Link href="/privacy" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
            {copy.privacy}
          </Link>
          <p>{copy.strap}</p>
        </div>
      </div>
    </footer>
  );
}
