"use client";

import { assistants, compare, type AssistantId } from "@/data/assistants";
import { whatsappLink } from "@/data/site";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/ui/Icons";
import { Headline } from "@/components/ui/Headline";
import { useLang, useT } from "@/i18n";

const COPY = {
  en: {
    lines: ["Pick the one", "you need."],
    does: "What she does",
    yes: "Yes",
    no: "No",
    request: "On request",
    note: "All three are available for your business. We set yours up with your own services, prices and opening hours, and build in calls to your customers if you want them.",
    demo: "Book a free demo",
    chat: "Chat on WhatsApp",
    hello: "Hi Imsuya Global, I'd like to know more about your AI assistants.",
  },
  ms: {
    lines: ["Pilih yang", "anda perlukan."],
    does: "Apa yang dia lakukan",
    yes: "Ya",
    no: "Tidak",
    request: "Atas permintaan",
    note: "Ketiga-tiganya tersedia untuk perniagaan anda. Kami menyediakannya dengan perkhidmatan, harga dan waktu operasi anda sendiri, dan membina fungsi menelefon pelanggan jika anda mahu.",
    demo: "Tempah demo percuma",
    chat: "Sembang di WhatsApp",
    hello: "Hai Imsuya Global, saya ingin tahu lebih lanjut tentang pembantu AI anda.",
  },
};

const IDS: AssistantId[] = ["zuri", "maya", "voice"];

export function Compare() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];

  return (
    <section className="shell py-20 lg:py-24">
      <Headline lines={copy.lines} className="display-2 mb-10 lg:mb-10" />
      {/* On a phone each row is laid out as a grid, its name above its ticks.
          Changing `display` drops a table's meaning for some screen readers,
          so the roles are spelled out. */}
      <table role="table" className="w-full border-collapse text-left max-lg:block">
        <caption className="sr-only">{copy.lines.join(" ")}</caption>
        <thead role="rowgroup" className="max-lg:sticky max-lg:top-[4.6rem] max-lg:z-10 max-lg:block max-lg:bg-white max-lg:pt-3">
          <tr role="row" className="align-bottom max-lg:grid max-lg:grid-cols-3">
            <th role="columnheader" scope="col" className="sr-only lg:not-sr-only lg:pb-6 lg:text-[1.0625rem] lg:font-medium lg:text-muted">
              {copy.does}
            </th>
            {IDS.map((id) => {
              const a = assistants.find((x) => x.id === id)!;
              return (
                <th key={id} role="columnheader" scope="col" className="pb-4 text-center lg:w-[15%] lg:pb-6">
                  <span className="block text-[1.5rem] font-semibold leading-none tracking-[-0.04em] lg:text-[2.25rem]">{a.name}</span>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody role="rowgroup" className="max-lg:block">
          {compare.map((row) => (
            <tr key={row.label.en} role="row" className="border-t border-line max-lg:grid max-lg:grid-cols-3 max-lg:py-4 lg:table-row">
              <th role="rowheader" scope="row" className="text-[1.0625rem] font-medium leading-snug max-lg:col-span-3 max-lg:pb-3 lg:py-5 lg:pr-8 lg:text-[1.1875rem]">
                {t(row.label)}
              </th>
              {IDS.map((id) => {
                const has = row.has[id];
                return (
                  <td key={id} role="cell" className="text-center align-middle max-lg:self-center">
                    {has === "request" ? (
                      <span className="inline-block text-[0.9375rem] font-medium leading-tight lg:text-[1.0625rem]">{copy.request}</span>
                    ) : has ? (
                      <span className="mx-auto flex size-9 items-center justify-center rounded-full bg-navy text-white">
                        <CheckIcon className="!size-[1.15rem] ![stroke-width:2.8]" />
                        <span className="sr-only">{copy.yes}</span>
                      </span>
                    ) : (
                      <span className="mx-auto block h-[3px] w-4 rounded-full bg-navy/20">
                        <span className="sr-only">{copy.no}</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mt-10 flex flex-col gap-7 border-t border-line pt-8 lg:mt-12 lg:flex-row lg:items-center lg:justify-between lg:gap-14 lg:border-t-0 lg:pt-0">
        <p className="max-w-[44rem] text-pretty text-[1.1875rem] leading-normal lg:text-[1.3125rem]">{copy.note}</p>
        <div className="flex flex-wrap gap-2.5 lg:flex-nowrap">
          <Button href="/contact?about=assistants" tone="coral">
            {copy.demo}
          </Button>
          <Button href={whatsappLink(copy.hello)} external tone="line">
            {copy.chat}
          </Button>
        </div>
      </div>
    </section>
  );
}
