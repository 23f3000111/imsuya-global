"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { services } from "@/data/services";
import { ServiceIcon } from "./ServiceIcon";
import { useLang, useT } from "@/i18n";

/**
 * Floating rail down the left edge of a service page, so you can jump straight
 * from one discipline to another without going back a page. From the client's
 * reference: a soft, rounded glass panel, the service you are on carried on a
 * filled orange disc, and the names shown when it opens.
 */
export function ServiceRail({ activeSlug }: { activeSlug: string }) {
  const t = useT();
  const { lang } = useLang();
  // It belongs to the page, not to the footer, which uses the full width.
  const [away, setAway] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label={lang === "en" ? "Services" : "Perkhidmatan"}
      className={`group fixed left-4 top-[calc(50%+2rem)] z-40 hidden -translate-y-1/2 transition-[opacity,visibility] duration-200 xl:block ${away ? "invisible opacity-0" : ""}`}
    >
      <ul className="flex flex-col gap-1 rounded-[32px] bg-white/80 p-2 text-navy shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_24px_60px_-24px_rgba(8,29,56,0.45)] backdrop-blur-xl">
        {services.map((s) => {
          const active = s.slug === activeSlug;
          return (
            <li key={s.slug}>
              <Link
                href={`/services/${s.slug}`}
                aria-current={active ? "page" : undefined}
                aria-label={t(s.short)}
                className={`flex items-center rounded-full transition-colors duration-200 ${active ? "" : "hover:bg-navy hover:text-white"}`}
              >
                <span className={`flex size-12 shrink-0 items-center justify-center rounded-full ${active ? "bg-coral text-white" : ""}`}>
                  <ServiceIcon slug={s.slug} className="size-6" />
                </span>
                <span className="max-w-0 overflow-hidden whitespace-nowrap text-[1rem] font-medium opacity-0 transition-all duration-300 ease-out-expo group-focus-within:max-w-[19rem] group-focus-within:pl-2.5 group-focus-within:pr-5 group-focus-within:opacity-100 group-hover:max-w-[19rem] group-hover:pl-2.5 group-hover:pr-5 group-hover:opacity-100">
                  {t(s.short)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
