"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LangToggle } from "./LangToggle";
import { Logo } from "./ui/Logo";
import { scrollToTop, setScrollLocked } from "./providers/SmoothScroll";
import { useLang } from "@/i18n";

const LINKS = {
  en: [
    { href: "/", label: "Home" },
    { href: "/portfolio", label: "Work" },
    { href: "/services", label: "Services" },
    { href: "/team", label: "Team" },
    { href: "/free-audit", label: "Free audit" },
    { href: "/ai-assistants", label: "AI assistants", fresh: true },
    { href: "/contact", label: "Contact" },
  ],
  ms: [
    { href: "/", label: "Laman Utama" },
    { href: "/portfolio", label: "Kerja" },
    { href: "/services", label: "Perkhidmatan" },
    { href: "/team", label: "Pasukan" },
    { href: "/free-audit", label: "Audit percuma" },
    { href: "/ai-assistants", label: "Pembantu AI", fresh: true },
    { href: "/contact", label: "Hubungi" },
  ],
};

const COPY = {
  en: { cta: "Start a project", open: "Open the menu", close: "Close the menu", tagline: "Building your digital future", fresh: "new" },
  ms: { cta: "Mulakan projek", open: "Buka menu", close: "Tutup menu", tagline: "Membina masa depan digital anda", fresh: "baharu" },
};

/**
 * A bar that floats over the page instead of being part of it, so it reads the
 * same over white, navy and orange.
 */
export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { lang } = useLang();
  const links = LINKS[lang];
  const copy = COPY[lang];

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    setScrollLocked(open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // "/" would match every route, so home needs an exact test.
  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  const onHome = (href: string) => (href === "/" ? () => scrollToTop() : undefined);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-[100] px-3 pt-3 lg:px-5 lg:pt-4">
        <nav
          aria-label={lang === "en" ? "Main" : "Utama"}
          className={`pointer-events-auto mx-auto flex h-[62px] max-w-[1480px] items-center justify-between gap-4 rounded-full pl-5 pr-2.5 transition-colors duration-300 lg:h-[66px] lg:pl-7 ${
            open ? "bg-transparent" : "bg-white/80 shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_0_0_1px_rgba(8,29,56,0.07),0_18px_40px_-24px_rgba(8,29,56,0.35)] backdrop-blur-xl backdrop-saturate-150"
          }`}
        >
          <Link href="/" onClick={() => scrollToTop()} aria-label="Imsuya Global" className="shrink-0">
            <Logo tone={open ? "white" : "navy"} className="h-[27px] lg:h-[30px]" />
          </Link>

          <div className="hidden items-center lg:flex">
            {links.map((l) => {
              const active = isActive(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={onHome(l.href)}
                  aria-current={active ? "page" : undefined}
                  className={`relative whitespace-nowrap rounded-full px-3 py-2.5 text-[0.9375rem] font-medium tracking-[-0.01em] transition-colors duration-200 xl:px-4 ${
                    active ? "text-paper" : "text-muted hover:text-paper"
                  }`}
                >
                  {l.label}
                  {"fresh" in l && l.fresh && !active && (
                    <>
                      <span aria-hidden className="absolute right-1 top-2 size-1.5 rounded-full bg-coral xl:right-2" />
                      <span className="sr-only"> ({copy.fresh})</span>
                    </>
                  )}
                  {active && (
                    <motion.span
                      layoutId="nav-active"
                      aria-hidden
                      className="absolute inset-x-3 bottom-1 h-[3px] rounded-full bg-coral xl:inset-x-4"
                      transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <LangToggle className={open ? "hidden" : "hidden sm:flex"} />
            <Link
              href="/contact"
              className={`btn btn-navy hidden !min-h-[46px] !px-5 !py-2 !text-[0.9375rem] ${open ? "" : "xl:inline-flex"}`}
            >
              {copy.cta}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className={`flex size-[46px] items-center justify-center rounded-full lg:hidden ${open ? "bg-white text-navy" : "bg-navy text-white"}`}
              aria-label={open ? copy.close : copy.open}
              aria-expanded={open}
              aria-controls="site-menu"
            >
              <span aria-hidden className="relative block h-3.5 w-5">
                <span className={`absolute inset-x-0 top-0.5 h-[2.5px] rounded-full bg-current transition-transform duration-300 ${open ? "translate-y-[4px] rotate-45" : ""}`} />
                <span className={`absolute inset-x-0 bottom-0.5 h-[2.5px] rounded-full bg-current transition-transform duration-300 ${open ? "-translate-y-[4px] -rotate-45" : ""}`} />
              </span>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            initial={{ clipPath: "circle(0% at calc(100% - 46px) 43px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 46px) 43px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 46px) 43px)" }}
            transition={{ duration: 0.55, ease: [0.77, 0, 0.175, 1] }}
            className="fixed inset-0 z-[99] flex flex-col overflow-y-auto bg-navy px-6 pb-8 pt-28 text-white lg:hidden"
          >
            <nav aria-label={lang === "en" ? "Menu" : "Menu"} className="flex flex-col">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={onHome(l.href)}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`flex items-center gap-3 py-2 text-[clamp(1.9rem,9vw,2.6rem)] font-semibold leading-[1.1] tracking-[-0.04em] ${
                    isActive(l.href) ? "text-coral" : ""
                  }`}
                >
                  {l.label}
                  {"fresh" in l && l.fresh && <span className="rounded-full bg-coral px-2.5 py-1 text-[0.8125rem] font-bold leading-none tracking-normal text-navy">{copy.fresh}</span>}
                </Link>
              ))}
            </nav>
            <div className="mt-auto flex flex-wrap items-center gap-4 pt-10">
              <Link href="/contact" className="btn btn-coral">
                {copy.cta}
              </Link>
              <LangToggle tone="white" />
            </div>
            <p className="mt-6 text-[0.9375rem] text-white/70">{copy.tagline}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
