"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { Headline } from "@/components/ui/Headline";
import { SceneStill } from "@/components/ui/Stills";
import { CheckIcon, CrossIcon } from "@/components/ui/Icons";
import { AuditForm } from "@/components/audit/AuditForm";
import { scrollToElement } from "@/components/providers/SmoothScroll";
import { useStill } from "@/lib/motion";
import { useLang } from "@/i18n";

const Scan = dynamic(() => import("@/components/three/scenes/Scan").then((m) => m.Scan), { ssr: false });

// The five questions are the report's own sections, worded as the report words them.
const COPY = {
  en: {
    lines: ["How does your", "website score?"],
    intro:
      "Get your site audited from a visitor's point of view. Understand how it works on search engines, on mobile phones and on everyday connections. Receive your audit report in under 10 minutes.",
    field: "Your website's address",
    placeholder: "yourbusiness.com.my",
    go: "Check my website",
    free: "Free, with no card and nothing to install.",
    sample: "yourbusiness.com",
    pins: [
      { bad: "Not secure", good: "Secure" },
      { bad: "Hard to contact", good: "Booked in one tap" },
      { bad: "Slow on phones", good: "Fast on phones" },
    ],
    formHeading: ["Where should we", "send your report?"],
    checksLabel: "What we check",
    checks: [
      "Can customers find you?",
      "Can they contact you in one tap?",
      "Does it load fast on a phone?",
      "Does it look trustworthy?",
      "Is it safe and working?",
    ],
    getsLabel: "What you get",
    gets: [
      "A score out of 100 and a grade",
      "The fixes that would help most, in plain words",
      "A side-by-side look at up to 3 competitors",
      "A PDF of up to 5 pages to keep or share",
    ],
    onlyEmail: "Your report goes only to the email you give, so use one you check. The report is in English.",
    noWebsite: "No website yet?",
    noWebsiteLink: "Talk to us about building one",
  },
  ms: {
    lines: ["Berapa skor", "laman web anda?"],
    intro:
      "Dapatkan audit laman anda dari sudut pandangan pelawat. Fahami cara ia berfungsi di enjin carian, di telefon bimbit dan pada sambungan harian. Terima laporan audit anda dalam masa kurang daripada 10 minit.",
    field: "Alamat laman web anda",
    placeholder: "perniagaananda.com.my",
    go: "Semak laman saya",
    free: "Percuma, tanpa kad dan tiada apa yang perlu dipasang.",
    sample: "perniagaananda.com",
    pins: [
      { bad: "Tidak selamat", good: "Selamat" },
      { bad: "Sukar dihubungi", good: "Tempah satu ketikan" },
      { bad: "Perlahan di telefon", good: "Pantas di telefon" },
    ],
    formHeading: ["Ke mana kami patut", "hantar laporan anda?"],
    checksLabel: "Apa yang kami semak",
    checks: [
      "Bolehkah pelanggan menjumpai anda?",
      "Bolehkah mereka menghubungi anda dengan satu ketikan?",
      "Adakah ia dimuatkan dengan pantas di telefon?",
      "Adakah ia kelihatan boleh dipercayai?",
      "Adakah ia selamat dan berfungsi?",
    ],
    getsLabel: "Apa yang anda dapat",
    gets: [
      "Skor daripada 100 dan gred",
      "Pembaikan yang paling membantu, dalam bahasa mudah",
      "Perbandingan dengan sehingga 3 pesaing",
      "PDF sehingga 5 halaman untuk disimpan atau dikongsi",
    ],
    onlyEmail: "Laporan anda hanya dihantar ke e-mel yang anda berikan, jadi gunakan e-mel yang anda semak. Laporan ini dalam bahasa Inggeris.",
    noWebsite: "Belum ada laman web?",
    noWebsiteLink: "Bincang dengan kami untuk membinanya",
  },
};

/** What was typed, the way a browser's address bar would show it. */
const tidy = (s: string) => s.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/\/+$/, "");

export function FreeAuditBody() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const still = useStill();
  const host = useRef<HTMLElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLElement>(null);
  const pins = useRef<(HTMLElement | null)[]>([]);
  const [site, setSite] = useState("");

  // An address typed on the home page arrives in the link.
  useEffect(() => {
    const from = new URLSearchParams(window.location.search).get("site");
    if (from) setSite(from.slice(0, 200));
  }, []);

  const go = (e: FormEvent) => {
    e.preventDefault();
    if (form.current) scrollToElement(form.current);
    window.setTimeout(() => document.getElementById("audit-name")?.focus({ preventScroll: true }), 750);
  };

  return (
    <>
      <section ref={host} className="stage-host relative flex min-h-[max(580px,100svh)] flex-col overflow-hidden lg:h-[min(100svh,52rem)] lg:min-h-[580px]">
        <div className="shell relative grid flex-1 grid-cols-1 content-start gap-x-6 pb-8 pt-[6.25rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.14fr)] lg:content-center lg:pb-4 lg:pt-[5rem]">
          <div className="relative z-20 lg:self-start lg:pt-[6vh]">
            <Headline
              as="h1"
              lines={copy.lines}
              className="text-[clamp(2.4rem,min(4.3vw,10vh),4.9rem)] font-semibold leading-[0.96] tracking-[-0.05em]"
            />
            <p className="mt-4 max-w-[32rem] text-pretty text-[1.0625rem] leading-normal text-muted lg:mt-5">{copy.intro}</p>
            <form onSubmit={go} className="mt-6 max-w-[33rem]">
              <label htmlFor="audit-address" className="sr-only">
                {copy.field}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:rounded-full sm:bg-white sm:p-1.5 sm:shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.22),0_20px_40px_-28px_rgba(8,29,56,0.5)] sm:focus-within:shadow-[inset_0_0_0_2px_var(--navy),0_0_0_4px_rgba(240,78,35,0.28)]">
                <input
                  id="audit-address"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={200}
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  placeholder={copy.placeholder}
                  className="field h-14 min-w-0 flex-1 !rounded-full !px-6 text-[1.125rem] sm:!bg-transparent sm:!shadow-none"
                />
                <button type="submit" className="btn btn-coral !min-h-14 !px-7">
                  {copy.go}
                </button>
              </div>
            </form>
            <p className="mt-3 text-[0.9375rem] text-soft">{copy.free}</p>
          </div>

          <div ref={spot} aria-hidden className="h-[min(78vw,21rem)] w-full max-lg:mt-4 lg:h-[calc(min(100svh,52rem)-8rem)] lg:self-center" />
        </div>

        <Scan host={host} spot={spot} still={still} address={tidy(site) || copy.sample} pins={pins} fallback={<SceneStill name="laptop" />} />

        {copy.pins.map((pin, i) => (
          <span
            key={i}
            ref={(el) => {
              pins.current[i] = el;
            }}
            aria-hidden
            data-done="0"
            data-shown="0"
            className="group/pin pointer-events-none absolute left-0 top-0 z-10 opacity-0 transition-opacity duration-300 data-[shown=1]:opacity-100"
          >
            <span className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-1.5 pl-1.5 pr-4 text-[0.875rem] font-medium shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_16px_34px_-14px_rgba(8,29,56,0.45)] lg:text-[1rem]">
              <span className="relative flex size-7 items-center justify-center rounded-full bg-coral text-white transition-colors duration-200 group-data-[done=1]/pin:bg-navy">
                <CrossIcon className="absolute !size-4 ![stroke-width:3] transition-opacity duration-150 group-data-[done=1]/pin:opacity-0" />
                <CheckIcon className="absolute !size-4 ![stroke-width:3] opacity-0 transition-opacity duration-150 group-data-[done=1]/pin:opacity-100" />
              </span>
              <span className="grid">
                <span className="col-start-1 row-start-1 transition-opacity duration-150 group-data-[done=1]/pin:opacity-0">{pin.bad}</span>
                <span className="col-start-1 row-start-1 opacity-0 transition-opacity duration-150 group-data-[done=1]/pin:opacity-100">{pin.good}</span>
              </span>
            </span>
          </span>
        ))}
      </section>

      <section ref={form} id="request" className="shell scroll-mt-24 pb-20 pt-12 lg:pb-24 lg:pt-24">
        <Headline lines={copy.formHeading} className="display-2 mb-10 lg:mb-10" />
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <AuditForm site={site} onSite={setSite} />
          </div>

          <div className="flex flex-col gap-10 lg:col-span-5 lg:pl-6">
            <div>
              <h3 className="display-4">{copy.checksLabel}</h3>
              <ul className="mt-5 flex flex-col">
                {copy.checks.map((c) => (
                  <li key={c} className="flex items-start gap-4 border-t border-line py-4 text-[1.125rem] font-medium leading-snug">
                    <span aria-hidden className="mt-[0.42em] size-2.5 shrink-0 rounded-full bg-coral" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="display-4">{copy.getsLabel}</h3>
              <ul className="mt-5 flex flex-col gap-3 text-[1.0625rem] leading-snug text-muted">
                {copy.gets.map((g) => (
                  <li key={g} className="flex gap-3">
                    <CheckIcon className="mt-px text-paper" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>
            <div className="text-[1.0625rem] leading-normal text-muted">
              <p>{copy.onlyEmail}</p>
              <p className="mt-3">
                {copy.noWebsite}{" "}
                <Link href="/contact" className="link font-medium text-paper">
                  {copy.noWebsiteLink}
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
