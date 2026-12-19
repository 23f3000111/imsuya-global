"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Headline } from "@/components/ui/Headline";
import { useLang } from "@/i18n";

// The free audit's pitch on the home page: the five questions the report
// answers, worded as the report words them, and the address box that starts it.
const COPY = {
  en: {
    lines: ["Is your website", "working for you?"],
    sub: "Type its address. We check it the way your customers meet it, and email you a score and what to fix first in under 10 minutes.",
    field: "Your website's address",
    placeholder: "yourbusiness.com.my",
    cta: "Get my free audit",
    questions: [
      "Can customers find you?",
      "Can they contact you in one tap?",
      "Does it load fast on a phone?",
      "Does it look trustworthy?",
      "Is it safe and working?",
    ],
  },
  ms: {
    lines: ["Adakah laman web anda", "berfungsi untuk anda?"],
    sub: "Taip alamatnya. Kami menyemaknya seperti pelanggan melihatnya, dan menghantar skor serta perkara yang perlu dibaiki dahulu melalui e-mel dalam masa kurang daripada 10 minit.",
    field: "Alamat laman web anda",
    placeholder: "perniagaananda.com.my",
    cta: "Dapatkan audit percuma",
    questions: [
      "Bolehkah pelanggan menjumpai anda?",
      "Bolehkah mereka menghubungi anda dengan satu ketikan?",
      "Adakah ia dimuatkan dengan pantas di telefon?",
      "Adakah ia kelihatan boleh dipercayai?",
      "Adakah ia selamat dan berfungsi?",
    ],
  },
};

export function FreeAuditSection() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const router = useRouter();
  const [site, setSite] = useState("");

  const go = (e: FormEvent) => {
    e.preventDefault();
    router.push(site.trim() ? `/free-audit?site=${encodeURIComponent(site.trim())}` : "/free-audit");
  };

  return (
    <section data-ground="coral" className="bg-coral">
      <div className="shell py-20 lg:py-24">
        <Headline lines={copy.lines} plain className="display-1 text-white" />
        <div className="mt-10 grid gap-x-16 gap-y-12 lg:mt-14 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <p className="max-w-[35rem] text-[1.1875rem] font-medium leading-normal text-navy lg:text-[1.3125rem]">{copy.sub}</p>
            <form onSubmit={go} className="mt-7 max-w-[40rem]">
              <label htmlFor="home-audit-site" className="sr-only">
                {copy.field}
              </label>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:rounded-full sm:bg-white sm:p-2 sm:focus-within:shadow-[0_0_0_4px_var(--navy)]">
                <input
                  id="home-audit-site"
                  type="text"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={200}
                  value={site}
                  onChange={(e) => setSite(e.target.value)}
                  placeholder={copy.placeholder}
                  className="field h-[3.75rem] min-w-0 flex-1 !rounded-full !px-6 text-[1.1875rem] sm:!shadow-none"
                />
                <button type="submit" className="btn btn-navy !min-h-[3.75rem] !px-8 !text-[1.125rem]">
                  {copy.cta}
                </button>
              </div>
            </form>
          </div>
          <ul className="text-[1.125rem] font-medium leading-snug text-navy">
            {copy.questions.map((q) => (
              <li key={q} className="border-t-2 border-navy/20 py-3.5 first:border-t-0 first:pt-0 lg:text-[1.25rem]">
                {q}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
