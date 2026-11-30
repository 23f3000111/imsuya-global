"use client";

import { Eyebrow } from "@/components/ui/Eyebrow";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal, RevealLines } from "@/components/ui/Reveal";
import { useLang } from "@/i18n";

// The free audit's pitch on the home page: the five questions the report
// answers, worded as the report words them, and one way in.
const COPY = {
  en: {
    eyebrow: "Free website audit / 005",
    lines: ["Is your website", "working for you?"],
    sub: "We check your site the way your customers meet it and email you a report in about 5 minutes: your score, what to fix first, and how you compare with up to 3 competitors.",
    questions: [
      "Can customers find you?",
      "Can they contact you in one tap?",
      "Does it load fast on a phone?",
      "Does it look trustworthy?",
      "Is it safe and working?",
    ],
    cta: "Get my free audit",
    note: "Free. The report goes only to your email.",
  },
  ms: {
    eyebrow: "Audit laman web percuma / 005",
    lines: ["Adakah laman web anda", "berfungsi untuk anda?"],
    sub: "Kami menyemak laman anda seperti pelanggan melihatnya dan menghantar laporan melalui e-mel dalam kira-kira 5 minit: skor anda, apa yang perlu dibaiki dahulu, dan perbandingan dengan sehingga 3 pesaing.",
    questions: [
      "Bolehkah pelanggan menjumpai anda?",
      "Bolehkah mereka menghubungi anda dengan satu ketikan?",
      "Adakah ia dimuatkan dengan pantas di telefon?",
      "Adakah ia kelihatan boleh dipercayai?",
      "Adakah ia selamat dan berfungsi?",
    ],
    cta: "Dapatkan audit percuma saya",
    note: "Percuma. Laporan hanya dihantar ke e-mel anda.",
  },
};

export function FreeAuditSection() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <section className="relative bg-void pb-20 pt-12 lg:pb-24 lg:pt-16">
      <div className="relative z-10 mx-auto max-w-[1600px] px-6 lg:px-12">
        <Eyebrow variant="c" className="mb-4">
          {copy.eyebrow}
        </Eyebrow>
        <div className="mb-10 flex flex-col justify-between gap-6 lg:mb-12 lg:flex-row lg:items-end">
          <RevealLines key={lang} lines={copy.lines} accentLast className="text-display text-3xl uppercase lg:text-5xl" />
          <p className="max-w-md text-sm leading-relaxed text-muted">{copy.sub}</p>
        </div>

        <Reveal stagger={0.07} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {copy.questions.map((q, i) => (
            <div key={q} className="border border-paper/[0.08] p-6">
              <span className="font-mono text-[11px] text-coral">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-4 text-base font-black uppercase leading-tight tracking-tight text-navy">{q}</p>
            </div>
          ))}
        </Reveal>

        <div className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-8">
          <MagneticButton href="/free-audit">{copy.cta}</MagneticButton>
          <p className="font-mono text-xs text-soft">{copy.note}</p>
        </div>
      </div>
    </section>
  );
}
