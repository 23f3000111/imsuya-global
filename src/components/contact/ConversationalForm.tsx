"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { services } from "@/data/services";
import { site, whatsappLink } from "@/data/site";
import { ArrowIcon } from "@/components/ui/Icons";
import { useLang, useT } from "@/i18n";

type Answers = {
  name: string;
  company: string;
  service: string;
  details: string;
};

const COPY = {
  en: {
    steps: [
      { key: "name", question: "What's your name?", placeholder: "Your name", type: "text" },
      { key: "company", question: "What's your company?", placeholder: "Acme Sdn Bhd", type: "text" },
      { key: "service", question: "What are you interested in?", type: "chips" },
      {
        key: "details",
        question: "Tell us about your project.",
        placeholder: "Goals, timeline, anything that matters…",
        type: "textarea",
      },
    ],
    assistants: "AI assistants",
    next: "Next",
    finish: "Finish",
    pressEnter: "or press Enter",
    back: "Back",
    step: (n: number, of: number) => `Question ${n} of ${of}`,
    about: "about the AI assistants",
    thanks: (name: string) => `Thanks, ${name}. Send it our way.`,
    ready:
      "Your brief is ready. Deliver it on whichever channel you prefer. We reply within one business day.",
    whatsapp: "Send via WhatsApp",
    email: "Send via Email",
    restart: "Start over",
    waIntro: "Hi Imsuya Global!",
    waName: "Name",
    waCompany: "Company",
    waInterest: "Interested in",
    waProject: "Project",
    mailSubject: (who: string) => `Project enquiry: ${who}`,
  },
  ms: {
    steps: [
      { key: "name", question: "Siapa nama anda?", placeholder: "Nama anda", type: "text" },
      { key: "company", question: "Apakah syarikat anda?", placeholder: "Acme Sdn Bhd", type: "text" },
      { key: "service", question: "Apa yang anda minati?", type: "chips" },
      {
        key: "details",
        question: "Ceritakan tentang projek anda.",
        placeholder: "Matlamat, garis masa, apa sahaja yang penting…",
        type: "textarea",
      },
    ],
    assistants: "Pembantu AI",
    next: "Seterusnya",
    finish: "Selesai",
    pressEnter: "atau tekan Enter",
    back: "Kembali",
    step: (n: number, of: number) => `Soalan ${n} daripada ${of}`,
    about: "tentang pembantu AI",
    thanks: (name: string) => `Terima kasih, ${name}. Hantarkan kepada kami.`,
    ready:
      "Brief anda sedia. Hantar melalui saluran pilihan anda. Kami balas dalam satu hari bekerja.",
    whatsapp: "Hantar melalui WhatsApp",
    email: "Hantar melalui Emel",
    restart: "Mula semula",
    waIntro: "Hai Imsuya Global!",
    waName: "Nama",
    waCompany: "Syarikat",
    waInterest: "Berminat dengan",
    waProject: "Projek",
    mailSubject: (who: string) => `Pertanyaan projek: ${who}`,
  },
} as const;

const slide = {
  initial: { opacity: 0, y: 26 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -18 },
  transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const },
};

/**
 * A brief in four questions, asked one at a time. When it is finished the
 * visitor sends it on whichever channel they like, already written.
 */
export function ConversationalForm({ tone = "light", compact = false }: { tone?: "light" | "dark"; compact?: boolean }) {
  const { lang } = useLang();
  const t = useT();
  const copy = COPY[lang];
  const dark = tone === "dark";

  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ name: "", company: "", service: "", details: "" });
  const [done, setDone] = useState(false);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const mounted = useRef(false);
  const id = useId();

  // Focus follows the conversation, but never steals the scroll on page load.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    inputRef.current?.focus();
  }, [step]);

  // Someone who pressed "book a demo" has already said what it is about, so
  // that question is left out: /contact?about=assistants.
  const [known, setKnown] = useState(false);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("about") === "assistants") setKnown(true);
  }, []);
  const steps = known ? copy.steps.filter((s) => s.key !== "service") : copy.steps;
  const service = known ? copy.assistants : answers.service;

  const total = steps.length;
  const current = steps[step];
  const value = answers[current?.key as keyof Answers] ?? "";
  const canAdvance = value.trim().length > 0;

  const next = () => {
    if (!canAdvance) return;
    if (step < total - 1) {
      setStep(step + 1);
    } else {
      setDone(true);
      // A copy for the studio's inbox; the WhatsApp and email buttons are the
      // main way through, so nothing waits on it.
      fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...answers, service, lang }),
      }).catch(() => {});
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    next();
  };

  const summary = `${copy.waIntro}\n\n${copy.waName}: ${answers.name}\n${copy.waCompany}: ${answers.company}\n${copy.waInterest}: ${service}\n\n${copy.waProject}: ${answers.details}`;
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(
    copy.mailSubject(answers.company || answers.name)
  )}&body=${encodeURIComponent(summary)}`;

  const question = compact
    ? "text-[clamp(1.3rem,1.7vw,1.6rem)] font-semibold leading-tight tracking-[-0.03em]"
    : "display-3";
  const quiet = dark ? "text-white/75" : "text-muted";
  const field = "field !rounded-[22px] !py-4 pl-5 pr-[4.5rem] text-[1.25rem] text-paper";
  const go = (
    <button
      type="submit"
      disabled={!canAdvance}
      aria-label={step === total - 1 ? copy.finish : copy.next}
      className="absolute bottom-2 right-2 flex size-12 items-center justify-center rounded-2xl bg-navy text-white transition-colors duration-200 hover:bg-coral disabled:bg-navy/15 disabled:text-navy/50"
    >
      <ArrowIcon />
    </button>
  );

  return (
    <div className={`relative w-full max-w-[42rem] ${compact ? "min-h-[11.5rem]" : "min-h-[19rem]"}`}>
      <div className={`flex items-center gap-3 ${compact ? "mb-4" : "mb-7"}`}>
        <div aria-hidden className="flex gap-1.5">
          {steps.map((s, i) => (
            <span
              key={s.key}
              className={`h-1.5 w-8 rounded-full transition-colors duration-300 ${
                done || i <= step ? "bg-coral" : dark ? "bg-white/25" : "bg-navy/15"
              }`}
            />
          ))}
        </div>
        <span className={`text-[0.9375rem] ${quiet}`}>{done ? null : `${copy.step(step + 1, total)}${known ? `, ${copy.about}` : ""}`}</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {!done ? (
          <motion.form key={`${lang}-${step}`} onSubmit={onSubmit} {...slide}>
            <label className={`block ${question}`} htmlFor={current.type === "chips" ? undefined : id}>
              {current.question}
            </label>

            {current.type === "chips" ? (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {[...services.map((s) => t(s.short)), copy.assistants].map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => {
                      setAnswers({ ...answers, service: name });
                      setTimeout(() => setStep(step + 1), 220);
                    }}
                    aria-pressed={answers.service === name}
                    className={`min-h-12 rounded-full px-5 py-2.5 text-left text-[1.0625rem] font-medium leading-tight transition-colors duration-200 ${
                      answers.service === name
                        ? "bg-coral text-navy"
                        : dark
                          ? "bg-white/10 text-white hover:bg-white hover:text-navy"
                          : "bg-white text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.2)] hover:bg-navy hover:text-white"
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            ) : current.type === "textarea" ? (
              <div className="relative mt-5">
                <textarea
                  id={id}
                  ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                  value={value}
                  onChange={(e) => setAnswers({ ...answers, [current.key]: e.target.value })}
                  placeholder={current.placeholder}
                  rows={compact ? 3 : 4}
                  className={`${field} block resize-none`}
                />
                {go}
              </div>
            ) : (
              <div className="relative mt-5">
                <input
                  id={id}
                  ref={inputRef as React.RefObject<HTMLInputElement>}
                  value={value}
                  onChange={(e) => setAnswers({ ...answers, [current.key]: e.target.value })}
                  placeholder={current.placeholder}
                  autoComplete={current.key === "name" ? "name" : "organization"}
                  className={`${field} h-16`}
                />
                {go}
              </div>
            )}

            <div className={`mt-3 flex min-h-11 items-center gap-5 text-[0.9375rem] ${quiet}`}>
              {step > 0 && (
                <button type="button" onClick={() => setStep(step - 1)} className="link min-h-11 font-medium">
                  {copy.back}
                </button>
              )}
              {current.type === "text" && canAdvance && <span className="max-lg:hidden">{copy.pressEnter}</span>}
            </div>
          </motion.form>
        ) : (
          <motion.div key="done" {...slide}>
            <p className={question}>{copy.thanks(answers.name.split(" ")[0])}</p>
            <p className={`mt-3 max-w-[32rem] text-[1.0625rem] leading-normal ${quiet}`}>{copy.ready}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={whatsappLink(summary)} target="_blank" rel="noopener noreferrer" className="btn btn-coral">
                {copy.whatsapp}
              </a>
              <a href={mailto} className={`btn ${dark ? "btn-line-white" : "btn-line"}`}>
                {copy.email}
              </a>
            </div>
            <button
              type="button"
              onClick={() => {
                setDone(false);
                setStep(0);
                setAnswers({ name: "", company: "", service: "", details: "" });
              }}
              className={`link mt-4 min-h-11 text-[0.9375rem] font-medium ${quiet}`}
            >
              {copy.restart}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
