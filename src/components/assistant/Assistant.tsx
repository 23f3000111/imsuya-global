"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { site, whatsappLink } from "@/data/site";
import { ArrowIcon, CrossIcon } from "@/components/ui/Icons";
import { useLang } from "@/i18n";
import type { Lang } from "@/i18n/types";
import { LIMITS, type ChatMessage, type Choice } from "@/lib/assistant/protocol";
import { setScrollLocked } from "@/components/providers/SmoothScroll";
import { ActionView, EmailButton, WhatsAppButton } from "./ActionView";
import { MessageText } from "./MessageText";
import { loadBrain, useAssistant } from "./useAssistant";

const COPY = {
  en: {
    launcher: "Ask Imsuya",
    open: "Open the Imsuya Global assistant",
    close: "Close",
    title: "Imsuya Assistant",
    status: "Instant answers",
    newChat: "New chat",
    label: "Imsuya assistant",
    you: "You",
    welcomeTitle: "Hi, how can we help?",
    welcomeBody:
      "Ask about websites, web apps, AI assistants or design. Tell me what you're building and I'll send it straight to the team.",
    suggestions: [
      { label: "What do you build?", value: "intent:services" },
      { label: "Show me your work", value: "intent:work" },
      { label: "Who are the AI assistants?", value: "intent:assistants" },
      { label: "How much does a website cost?", value: "intent:pricing" },
      { label: "I want to start a project", value: "intent:start" },
    ],
    direct: "Or reach the team directly",
    whatsapp: "WhatsApp",
    email: "Email",
    waDefault: "Hi Imsuya Global, I'd like to talk about a project.",
    placeholder: "Type your message…",
    inputLabel: "Message the assistant",
    send: "Send",
    hint: "Enter to send, Shift + Enter for a new line",
    fine: "This is an automated assistant. Anything it can't answer, the team replies to on WhatsApp. Please don't share passwords or payment details.",
    thinking: "Writing a reply…",
    teaser: "Planning a website or an AI system? Ask me anything.",
    dismiss: "Dismiss",
  },
  ms: {
    launcher: "Tanya Imsuya",
    open: "Buka pembantu Imsuya Global",
    close: "Tutup",
    title: "Pembantu Imsuya",
    status: "Jawapan segera",
    newChat: "Sembang baharu",
    label: "Pembantu Imsuya",
    you: "Anda",
    welcomeTitle: "Hai, apa yang boleh kami bantu?",
    welcomeBody:
      "Tanya tentang laman web, aplikasi web, pembantu AI atau reka bentuk. Ceritakan apa yang anda bina dan saya akan hantar terus kepada pasukan.",
    suggestions: [
      { label: "Apa yang anda bina?", value: "intent:services" },
      { label: "Tunjukkan kerja anda", value: "intent:work" },
      { label: "Siapa pembantu AI anda?", value: "intent:assistants" },
      { label: "Berapa kos sebuah laman web?", value: "intent:pricing" },
      { label: "Saya mahu mulakan projek", value: "intent:start" },
    ],
    direct: "Atau hubungi pasukan terus",
    whatsapp: "WhatsApp",
    email: "E-mel",
    waDefault: "Hai Imsuya Global, saya ingin berbincang tentang satu projek.",
    placeholder: "Taip mesej anda…",
    inputLabel: "Hantar mesej kepada pembantu",
    send: "Hantar",
    hint: "Enter untuk hantar, Shift + Enter untuk baris baharu",
    fine: "Ini pembantu automatik. Soalan yang tidak dapat dijawabnya akan dibalas oleh pasukan di WhatsApp. Jangan kongsi kata laluan atau butiran pembayaran.",
    thinking: "Sedang menulis balasan…",
    teaser: "Merancang laman web atau sistem AI? Tanya saya apa sahaja.",
    dismiss: "Tutup",
  },
};

const TEASED_KEY = "imsuya-assistant-teased";

/** A speech bubble. The orange dot pulses while a reply is being written, so a
 *  minimised chat still shows it. */
function ChatGlyph({ busy = false }: { busy?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-7">
      <path d="M12 2.5c5.500 0 9.500 3.700 9.500 8.500s-4 8.500-9.500 8.500c-1 0-2-.1-2.900-.4L4.700 21.300c-.5.200-1-.2-.9-.8l.5-3.500C3.100 15.500 2.500 13.400 2.500 11 2.500 6.200 6.500 2.500 12 2.500Z" className="fill-white" />
      <circle cx="7.700" cy="11" r="1.450" className="fill-navy" />
      <circle cx="12" cy="11" r="1.450" className="fill-navy" />
      <circle cx="16.300" cy="11" r="1.450" className={`fill-coral ${busy ? "assistant-blink" : ""}`} />
    </svg>
  );
}

function Typing({ label }: { label: string }) {
  return (
    <span className="flex w-fit items-center gap-1.5 rounded-[20px] rounded-bl-md bg-mist px-4 py-4">
      <span className="sr-only">{label}</span>
      {[0, 1, 2].map((i) => (
        <span key={i} aria-hidden className="assistant-dot block size-2 rounded-full bg-navy/60" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </span>
  );
}

/** Tap-to-answer buttons under the latest reply. Sending the brief is the one
 *  that matters, so it is the solid one. */
function Choices({ choices, onChoice }: { choices: Choice[]; onChoice: (choice: Choice) => void }) {
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      {choices.map((c, i) => (
        <button
          key={`${c.value}-${i}`}
          type="button"
          onClick={() => onChoice(c)}
          className={`min-h-11 rounded-full px-4 py-2 text-left text-[0.9375rem] font-medium leading-snug transition-colors duration-200 ${
            c.value === "flow:send"
              ? "bg-coral font-semibold text-navy hover:bg-navy hover:text-white"
              : "text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.22)] hover:bg-navy hover:text-white"
          }`}
        >
          {c.label}
        </button>
      ))}
    </div>
  );
}

function Bubble({
  message,
  lang,
  live,
  onChoice,
}: {
  message: ChatMessage;
  lang: Lang;
  /** The latest message while nothing is pending: its choices can be tapped. */
  live: boolean;
  onChoice: (choice: Choice) => void;
}) {
  const copy = COPY[lang];
  if (message.role === "user") {
    return (
      <li className="flex justify-end">
        <p className="max-w-[86%] whitespace-pre-wrap break-words rounded-[20px] rounded-br-md bg-navy px-4 py-2.5 text-[1rem] leading-snug text-white">
          <span className="sr-only">{copy.you}: </span>
          {message.text}
        </p>
      </li>
    );
  }

  return (
    <li className="space-y-2.5">
      <span className="sr-only">{copy.label}: </span>
      {message.parts.map((p, i) =>
        p.type === "text" ? (
          <div key={i} className="w-fit max-w-[94%] break-words rounded-[20px] rounded-bl-md bg-mist px-4 py-3 text-[1rem] leading-normal text-paper">
            <MessageText text={p.text} />
          </div>
        ) : (
          // Cards keep the language the reply was written in.
          <ActionView key={i} action={p.action} lang={message.lang} />
        )
      )}
      {live && message.choices?.length ? <Choices choices={message.choices} onChoice={onChoice} /> : null}
    </li>
  );
}

/**
 * The website assistant: a launcher in the corner and a chat panel — a
 * floating window on desktop, a full-screen sheet on phones. The conversation
 * survives page changes (the widget lives in the root layout) and reloads
 * (sessionStorage). Replies come from a rules engine that runs in the browser
 * on the site's own content, with no API behind it; a confirmed brief is the
 * only thing that is sent anywhere, by email through /api/contact.
 */
export function Assistant() {
  const { lang } = useLang();
  const copy = COPY[lang];
  const pathname = usePathname() || "/";
  const reduce = useReducedMotion();
  const { messages, busy, send, reset } = useAssistant();

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [teaser, setTeaser] = useState(false);

  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const returnFocus = useRef(false);

  const close = useCallback(() => {
    returnFocus.current = true;
    setOpen(false);
  }, []);

  // Focus goes back to the launcher once it is on screen again — on a phone it
  // is hidden while the sheet is open.
  useEffect(() => {
    if (open || !returnFocus.current) return;
    returnFocus.current = false;
    launcherRef.current?.focus();
  }, [open]);

  // Fetch the engine as the panel opens, so the first answer doesn't wait on it.
  useEffect(() => {
    if (open) void loadBrain().catch(() => {});
  }, [open]);

  // One gentle nudge per session on desktop, if the visitor hasn't opened it.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    try {
      if (sessionStorage.getItem(TEASED_KEY)) return;
    } catch {
      return;
    }
    const show = window.setTimeout(() => {
      setTeaser(true);
      try {
        sessionStorage.setItem(TEASED_KEY, "1");
      } catch {}
    }, 9000);
    const hide = window.setTimeout(() => setTeaser(false), 21000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, []);

  // On a phone the sheet covers the page; hold the page still beneath it.
  useEffect(() => {
    if (!open || window.matchMedia("(min-width: 1024px)").matches) return;
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    setScrollLocked(true);
    return () => {
      document.documentElement.style.overflow = previous;
      setScrollLocked(false);
    };
  }, [open]);

  // Escape closes. Opening focuses the composer on desktop; on a phone that
  // would raise the keyboard over the welcome screen, so the sheet itself
  // takes focus there.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      if (window.matchMedia("(min-width: 1024px)").matches) inputRef.current?.focus();
      else panelRef.current?.focus();
    }, 60);
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  // Follow the conversation down unless the visitor has scrolled up to read.
  useEffect(() => {
    const el = listRef.current;
    // The welcome screen reads from the top.
    if (el && stick.current) el.scrollTop = messages.length ? el.scrollHeight : 0;
  }, [messages, busy, open]);

  const onScroll = () => {
    const el = listRef.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  // On a phone the sheet would hide the page a card or chip just opened, so
  // following one of the site's own links puts the chat away. The desktop
  // window stays open beside the new page.
  const onLogClick = (e: MouseEvent<HTMLDivElement>) => {
    const link = (e.target as HTMLElement).closest("a");
    if (link?.getAttribute("href")?.startsWith("/") && !window.matchMedia("(min-width: 1024px)").matches) {
      setOpen(false);
    }
  };

  // The composer grows with its text, up to a few lines.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 128)}px`;
  }, [draft, open]);

  const submit = (text: string, choice?: string) => {
    if (!text.trim() || busy) return;
    stick.current = true;
    if (!choice) setDraft("");
    void send(text, choice, pathname, lang);
  };

  /** A tapped suggestion or choice; on desktop the composer stays ready to type. */
  const pick = (c: Choice) => {
    submit(c.label, c.value);
    if (window.matchMedia("(min-width: 1024px)").matches) inputRef.current?.focus();
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    submit(draft);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit(draft);
    }
  };

  const remaining = LIMITS.userChars - draft.length;

  return (
    <>
      <AnimatePresence>
        {teaser && !open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[104px] right-8 z-[140] hidden w-[17.5rem] lg:block"
          >
            <div className="relative rounded-[24px] rounded-br-md bg-white p-4 pl-5 pr-12 shadow-[0_0_0_1px_rgba(8,29,56,0.08),0_24px_60px_-20px_rgba(8,29,56,0.45)]">
              <button
                type="button"
                onClick={() => {
                  setTeaser(false);
                  setOpen(true);
                }}
                className="text-left text-[1rem] font-medium leading-snug text-paper"
              >
                {copy.teaser}
              </button>
              <button
                type="button"
                onClick={() => setTeaser(false)}
                aria-label={copy.dismiss}
                className="absolute right-1 top-1 flex size-11 items-center justify-center rounded-full text-muted transition-colors duration-200 hover:text-paper"
              >
                <CrossIcon className="!size-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        onClick={() => {
          setTeaser(false);
          setOpen((o) => !o);
        }}
        aria-expanded={open}
        aria-controls="imsuya-assistant"
        aria-label={open ? copy.close : copy.open}
        className={`fixed bottom-5 right-5 z-[140] size-14 items-center justify-center gap-2.5 rounded-full bg-navy text-white shadow-[0_0_0_1.5px_rgba(255,255,255,0.28),0_18px_40px_-14px_rgba(8,29,56,0.7)] transition-[background-color,transform] duration-200 hover:bg-[#12315a] active:scale-[0.97] lg:bottom-8 lg:right-8 lg:h-[3.75rem] lg:w-auto lg:pl-4 lg:pr-6 ${
          open ? "hidden lg:flex" : "flex"
        }`}
      >
        {open ? <CrossIcon /> : <ChatGlyph busy={busy} />}
        <span className="hidden text-[1.0625rem] font-medium lg:block">{open ? copy.close : copy.launcher}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            id="imsuya-assistant"
            role="dialog"
            aria-labelledby="imsuya-assistant-title"
            tabIndex={-1}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: "bottom right" }}
            // The page's smooth scroller leaves wheel and touch inside the
            // panel alone, so the conversation and the composer scroll natively.
            data-lenis-prevent
            className="fixed inset-0 z-[145] flex h-[100dvh] flex-col overflow-hidden bg-void outline-none lg:inset-auto lg:bottom-[108px] lg:right-8 lg:h-[min(690px,calc(100svh-132px))] lg:w-[432px] lg:rounded-[32px] lg:shadow-[0_0_0_1px_rgba(8,29,56,0.1),0_40px_110px_-30px_rgba(8,29,56,0.55)]"
          >
            {/* Header */}
            <div data-ground="navy" className="flex shrink-0 items-center gap-3 bg-navy py-3 pl-5 pr-2.5 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white">
                <Image src="/brand/mark.svg" alt="" width={28} height={20} unoptimized className="h-auto w-7" />
              </span>
              <div className="min-w-0">
                <p id="imsuya-assistant-title" className="truncate text-[1.125rem] font-semibold leading-tight tracking-[-0.02em]">
                  {copy.title}
                </p>
                <p className="truncate text-[0.875rem] leading-tight text-white/75">{busy ? copy.thinking : copy.status}</p>
              </div>
              <div className="ml-auto flex items-center gap-1">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={reset}
                    className="min-h-11 whitespace-nowrap rounded-full px-3 text-[0.9375rem] font-medium text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                  >
                    {copy.newChat}
                  </button>
                )}
                <button
                  type="button"
                  onClick={close}
                  aria-label={copy.close}
                  className="flex size-11 items-center justify-center rounded-full text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                >
                  <CrossIcon />
                </button>
              </div>
            </div>

            {/* Conversation */}
            <div
              ref={listRef}
              onScroll={onScroll}
              onClick={onLogClick}
              role="log"
              aria-live="polite"
              aria-busy={busy}
              className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-5 [scrollbar-width:thin]"
            >
              {messages.length === 0 ? (
                <div>
                  <p className="text-balance text-[2rem] font-semibold leading-[1.02] tracking-[-0.045em] text-paper">{copy.welcomeTitle}</p>
                  <p className="mt-3 text-[1rem] leading-normal text-muted">{copy.welcomeBody}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {copy.suggestions.map((s) => (
                      <li key={s.value}>
                        <button
                          type="button"
                          onClick={() => pick(s)}
                          className="min-h-11 rounded-full px-4 py-2 text-left text-[1rem] font-medium leading-snug text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.22)] transition-colors duration-200 hover:bg-navy hover:text-white"
                        >
                          {s.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-7 text-[0.9375rem] text-muted">{copy.direct}</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2">
                    <WhatsAppButton href={whatsappLink(copy.waDefault)} label={copy.whatsapp} />
                    <EmailButton href={`mailto:${site.email}`} label={copy.email} />
                  </div>
                </div>
              ) : (
                <ul className="space-y-5">
                  {messages.map((m, i) => (
                    <Bubble
                      key={m.id}
                      message={m}
                      lang={lang}
                      live={!busy && i === messages.length - 1}
                      onChoice={pick}
                    />
                  ))}
                  {busy && (
                    <li>
                      <Typing label={copy.thinking} />
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={onSubmit}
              className="shrink-0 bg-void px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
            >
              <label htmlFor="imsuya-assistant-input" className="sr-only">
                {copy.inputLabel}
              </label>
              <div className="relative">
                <textarea
                  id="imsuya-assistant-input"
                  ref={inputRef}
                  rows={1}
                  value={draft}
                  maxLength={LIMITS.userChars}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={onKeyDown}
                  placeholder={copy.placeholder}
                  className="field block max-h-32 min-h-[3.5rem] resize-none !rounded-[28px] !py-4 pl-5 pr-16"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || busy}
                  aria-label={copy.send}
                  className="absolute bottom-1.5 right-1.5 flex size-11 items-center justify-center rounded-full bg-navy text-white transition-colors duration-200 hover:bg-coral disabled:cursor-not-allowed disabled:bg-navy/15 disabled:text-navy/50"
                >
                  <ArrowIcon className="-rotate-90" />
                </button>
              </div>
              <p className="mt-2 flex items-start justify-between gap-3 px-2 text-[0.8125rem] leading-snug text-soft">
                <span>{copy.fine}</span>
                {remaining < 200 && <span className="shrink-0 font-medium tabular-nums text-paper">{remaining}</span>}
              </p>
              <p className="sr-only">{copy.hint}</p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
