"use client";

import { useLang, type Lang } from "@/i18n";

const OPTIONS: { value: Lang; label: string; name: string }[] = [
  { value: "en", label: "EN", name: "English" },
  { value: "ms", label: "BM", name: "Bahasa Malaysia" },
];

export function LangToggle({ className = "", tone = "navy" }: { className?: string; tone?: "navy" | "white" }) {
  const { lang, setLang } = useLang();
  const on = tone === "navy" ? "bg-navy text-white" : "bg-white text-navy";
  const off = tone === "navy" ? "text-muted hover:text-paper" : "text-white/75 hover:text-white";

  return (
    <div
      className={`flex items-center rounded-full p-[3px] text-[0.8125rem] font-medium ${
        tone === "navy" ? "bg-navy/[0.07]" : "bg-white/15"
      } ${className}`}
      role="group"
      aria-label="Language"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => setLang(o.value)}
          aria-pressed={lang === o.value}
          aria-label={o.name}
          className={`h-8 min-w-10 rounded-full px-2.5 transition-colors duration-200 ${lang === o.value ? on : off}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
