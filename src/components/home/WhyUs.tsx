"use client";

import { Headline } from "@/components/ui/Headline";
import { useLang } from "@/i18n";
import type { L10n } from "@/i18n/types";

const REASONS: { title: L10n; body: L10n }[] = [
  {
    title: { en: "Proven industry experience", ms: "Pengalaman industri terbukti" },
    body: {
      en: "Barbershops to logistics fleets, cafés to oil brands. We have shipped across industries and markets.",
      ms: "Dari kedai gunting hingga armada logistik, kafe hingga jenama minyak. Kami telah menyiapkan projek merentas industri dan pasaran.",
    },
  },
  {
    title: { en: "End to end development team", ms: "Pasukan pembangunan lengkap" },
    body: {
      en: "Strategy, design, engineering and growth under one roof. No handoffs, no lost context.",
      ms: "Strategi, reka bentuk, kejuruteraan dan pertumbuhan di bawah satu bumbung. Tiada serahan tugas, tiada konteks hilang.",
    },
  },
  {
    title: { en: "Business focused solutions", ms: "Penyelesaian fokus perniagaan" },
    body: {
      en: "We measure work by revenue, bookings and leads, not by how it looks in a case study.",
      ms: "Kami mengukur kerja dengan hasil, tempahan dan lead, bukan rupa dalam kajian kes.",
    },
  },
  {
    title: { en: "Transparent communication", ms: "Komunikasi telus" },
    body: {
      en: "Clear scopes, honest timelines and progress you can see. You always know where things stand.",
      ms: "Skop jelas, garis masa jujur dan progres yang boleh dilihat. Anda sentiasa tahu kedudukan projek.",
    },
  },
  {
    title: { en: "Fast turnaround, built to scale", ms: "Pantas dan boleh berskala" },
    body: {
      en: "Lean process, senior hands. We ship fast, and what we ship is built to grow with you.",
      ms: "Proses ringkas, tangan berpengalaman. Kami siapkan cepat, dan apa yang kami bina sedia berkembang bersama anda.",
    },
  },
  {
    title: { en: "Long term partnership", ms: "Perkongsian jangka panjang" },
    body: {
      en: "Launch is the start, not the end. We stay on for iterations, support and what's next.",
      ms: "Pelancaran adalah permulaan, bukan penghujung. Kami kekal untuk penambahbaikan, sokongan dan langkah seterusnya.",
    },
  },
];

const COPY = {
  en: {
    lines: ["The reasons our", "partners trust us."],
    sub: "Six reasons companies stop hiring vendors and start working with us.",
  },
  ms: {
    lines: ["Sebab rakan kami", "mempercayai kami."],
    sub: "Enam sebab syarikat berhenti mengupah vendor dan mula bekerjasama dengan kami.",
  },
};

export function WhyUs() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <section className="shell grid gap-12 pb-24 lg:grid-cols-12 lg:gap-16 lg:pb-40">
      <div className="lg:col-span-5">
        <div className="lg:sticky lg:top-32">
          <Headline lines={copy.lines} className="text-[clamp(2.5rem,4.75vw,5.25rem)] font-semibold leading-[0.98] tracking-[-0.05em]" />
          <p className="lede mt-6 max-w-[24rem]">{copy.sub}</p>
        </div>
      </div>
      <ul className="lg:col-span-7">
        {REASONS.map((r) => (
          <li key={r.title.en} className="grid gap-x-8 gap-y-2 border-t border-line py-7 last:border-b sm:grid-cols-2 lg:py-9">
            <h3 className="display-4">{r.title[lang]}</h3>
            <p className="text-[1.0625rem] leading-normal text-muted">{r.body[lang]}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
