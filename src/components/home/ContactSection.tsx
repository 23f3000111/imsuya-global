"use client";

import { ConversationalForm } from "@/components/contact/ConversationalForm";
import { Headline } from "@/components/ui/Headline";
import { useLang } from "@/i18n";

const COPY = {
  en: {
    lines: ["Let's build", "what's next."],
    sub: "No forms, let's communicate. Four quick questions, then it lands directly on our phone.",
  },
  ms: {
    lines: ["Mari bina", "langkah seterusnya."],
    sub: "Tiada borang, mari berhubung. Empat soalan ringkas, terus sampai ke telefon kami.",
  },
};

/** The last thing on the home page: the ask, and a way to answer it there and then. */
export function ContactSection() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <section data-ground="navy" className="bg-navy text-white">
      <div className="shell grid gap-12 py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-end lg:gap-16 lg:py-36">
        <div>
          <Headline lines={copy.lines} className="text-[clamp(3.1rem,min(8vw,17vh),9.25rem)] font-semibold leading-[0.93] tracking-[-0.055em]" />
          <p className="mt-7 max-w-[30rem] text-[1.1875rem] leading-normal text-white/80">{copy.sub}</p>
        </div>
        <ConversationalForm tone="dark" />
      </div>
    </section>
  );
}
