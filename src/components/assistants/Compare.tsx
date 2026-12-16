"use client";

import { assistants, compare, type AssistantId } from "@/data/assistants";
import { CheckIcon } from "@/components/ui/Icons";
import { Headline } from "@/components/ui/Headline";
import { useLang, useT } from "@/i18n";

const COPY = {
  en: { lines: ["Pick the one", "you need."], does: "What she does", now: "Available now", soon: "Coming soon", yes: "Yes", no: "No" },
  ms: { lines: ["Pilih yang", "anda perlukan."], does: "Apa yang dia lakukan", now: "Tersedia", soon: "Akan datang", yes: "Ya", no: "Tidak" },
};

const IDS: AssistantId[] = ["zuri", "maya", "yara"];

export function Compare() {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];

  return (
    <section className="shell py-20 lg:py-32">
      <Headline lines={copy.lines} className="display-2 mb-10 lg:mb-14" />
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
                  <span className={`mt-1.5 block text-[0.8125rem] font-medium leading-tight lg:text-[0.9375rem] ${a.soon ? "text-[#b8330c]" : "text-muted"}`}>
                    {a.soon ? copy.soon : copy.now}
                  </span>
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
                    {has ? (
                      <span
                        className={`mx-auto flex size-9 items-center justify-center rounded-full ${
                          has === "soon" ? "text-[#b8330c] shadow-[inset_0_0_0_2px_var(--coral)]" : "bg-navy text-white"
                        }`}
                      >
                        <CheckIcon className="!size-[1.15rem] ![stroke-width:2.8]" />
                        <span className="sr-only">{has === "soon" ? copy.soon : copy.yes}</span>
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
    </section>
  );
}
