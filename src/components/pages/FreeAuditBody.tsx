"use client";

import Link from "next/link";
import { PageHero } from "@/components/ui/PageHero";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { AuditForm } from "@/components/audit/AuditForm";
import { useLang } from "@/i18n";

// The five questions are the report's own sections, worded as the report words them.
const COPY = {
  en: {
    eyebrow: "Free website audit / report in about 5 minutes",
    lines: ["How does your", "website score?"],
    intro:
      "We check your site the way your customers meet it: on Google, on a phone, and when they try to reach you. You get a score, the fixes that matter most, and how you compare with up to 3 competitors.",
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
    onlyEmail:
      "Your report goes only to the email you give, so use one you check. It is free, with nothing to install and no card needed. The report is in English.",
    noWebsite: "No website yet?",
    noWebsiteLink: "Talk to us about building one ↗",
  },
  ms: {
    eyebrow: "Audit laman web percuma / laporan dalam kira-kira 5 minit",
    lines: ["Berapa skor", "laman web anda?"],
    intro:
      "Kami menyemak laman anda seperti pelanggan melihatnya: di Google, di telefon, dan semasa mereka cuba menghubungi anda. Anda akan mendapat skor, pembaikan yang paling penting, dan perbandingan dengan sehingga 3 pesaing.",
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
    onlyEmail:
      "Laporan anda hanya dihantar ke e-mel yang anda berikan, jadi gunakan e-mel yang anda semak. Ia percuma, tiada apa yang perlu dipasang dan tiada kad diperlukan. Laporan ini dalam bahasa Inggeris.",
    noWebsite: "Belum ada laman web?",
    noWebsiteLink: "Bincang dengan kami untuk membinanya ↗",
  },
};

export function FreeAuditBody() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} lines={copy.lines} intro={copy.intro} />

      <section className="bg-void px-6 pb-20 lg:px-12 lg:pb-28">
        <div className="relative z-10 mx-auto grid max-w-[1600px] grid-cols-1 gap-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <AuditForm />
          </div>

          <aside className="flex flex-col gap-10 lg:col-span-4">
            <div>
              <Eyebrow variant="b" className="mb-5">
                {copy.checksLabel}
              </Eyebrow>
              <ol className="flex flex-col border-t border-paper/[0.08]">
                {copy.checks.map((c, i) => (
                  <li key={c} className="flex gap-5 border-b border-paper/[0.08] py-4">
                    <span className="font-mono text-xs text-coral">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-sm font-bold uppercase tracking-wide">{c}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <Eyebrow variant="c" className="mb-5">
                {copy.getsLabel}
              </Eyebrow>
              <ul className="flex flex-col gap-3 text-sm leading-relaxed text-muted">
                {copy.gets.map((g) => (
                  <li key={g} className="flex gap-3">
                    <span aria-hidden className="mt-2 block size-1.5 shrink-0 bg-coral" />
                    {g}
                  </li>
                ))}
              </ul>
            </div>

            <div className="card border border-paper/[0.1] p-6 text-sm leading-relaxed text-muted">
              <p>{copy.onlyEmail}</p>
              <p className="mt-4 font-mono text-xs text-soft">
                {copy.noWebsite}{" "}
                <Link href="/contact" className="text-coral transition-opacity hover:opacity-70">
                  {copy.noWebsiteLink}
                </Link>
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
