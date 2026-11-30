"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import Script from "next/script";
import { useLang } from "@/i18n";
import {
  AUDIT_ENDPOINT,
  BUSINESS_TYPES,
  COUNTRIES,
  MY_STATES,
  TURNSTILE_SITE_KEY,
  emailTypo,
  type CountryCode,
} from "@/lib/audit";

declare global {
  interface Window {
    turnstile?: {
      render(el: HTMLElement, options: Record<string, unknown>): string;
      reset(id?: string): void;
      remove(id?: string): void;
    };
  }
}

type Field = "name" | "email" | "phone" | "business" | "niche" | "city" | "state" | "website" | "competitors" | "consent";
type Reason = "format" | "fake" | "disposable" | "no_mail" | "website" | "consent" | "missing";
type Notice = "wait" | "verify" | "too_many" | "busy" | "try_again" | "blocked" | "form";

const FIELDS: Field[] = ["name", "email", "phone", "business", "niche", "city", "state", "website", "competitors", "consent"];
const MAX_COMPETITORS = 3;

/*
 * The consent wording is version consent-2026-11-30 on the audit's server,
 * which stores that version with every lead. Change these two sentences and
 * the version there changes with them.
 */
const COPY = {
  en: {
    labels: {
      name: "Your name",
      email: "Email",
      phone: "Phone",
      country: "Country",
      business: "Business name",
      niche: "Type of business",
      city: "City or town",
      stateMy: "State",
      stateOther: "State or region (optional)",
      website: "Your website",
      competitors: "Competitors' websites (optional)",
      competitor: "Competitor's website",
    },
    placeholders: {
      email: "you@yourbusiness.com",
      business: "Kedai Kopi Ah Seng",
      city: "Petaling Jaya",
      website: "yourbusiness.com.my",
      competitor: "competitor.com.my",
    },
    choose: "Choose one",
    emailHint: "Your report is sent here, and only here.",
    didYouMean: "Did you mean",
    competitorsHint: "Up to 3, each a business's own website, so your report can compare.",
    addCompetitor: "+ Add a competitor",
    remove: "Remove",
    noWebsite: "No website yet?",
    noWebsiteLink: "Talk to us about one",
    consent:
      "I agree that Imsuya Global may contact me about this audit by email and phone, including sending the report and up to 3 reminder emails about it.",
    privacy: "Privacy notice",
    marketing: "Also send me occasional tips and offers by email. I can stop them at any time.",
    submit: "Send me my free report",
    sending: "Sending…",
    onlyEmail: "The report goes only to the email above.",
    honeypot: "Leave this empty",
    notices: {
      wait: "One moment: the security check is still running.",
      verify: "We couldn't confirm you're a person. Please try the check again.",
      too_many: "There have been too many requests for this email, website or connection. Please try again later.",
      busy: "We've had more requests today than we can check. Please try again tomorrow.",
      try_again: "Something went wrong on our side. Please try again in a minute.",
      blocked: "The security check didn't load. Please turn off any blocker for this page and reload it.",
      form: "Something in the form didn't come through. Please reload the page and try again.",
    },
    errors: {
      name: { missing: "Please enter your name.", format: "Please keep your name under 80 characters." },
      email: {
        missing: "Please enter your email.",
        format: "That email doesn't look right.",
        disposable: "Please use an email you'll keep, not a temporary one.",
        no_mail: "That email's domain can't receive mail. Please check it.",
      },
      phone: {
        missing: "Please enter your phone number.",
        format: "That number doesn't look right for the country chosen.",
        fake: "Please enter your real number, so we can reach you about the report.",
      },
      phoneOther: "Please start with your country code, like +44 20 7946 0958.",
      business: { missing: "Please enter your business name.", format: "Please keep the business name under 80 characters." },
      niche: { missing: "Please choose your type of business." },
      city: { missing: "Please enter your city or town.", format: "Please keep this under 60 characters." },
      state: { format: "Please keep this under 60 characters." },
      website: {
        missing: "Please enter your website's address.",
        website:
          "Please enter your business's own website, like kedai.com.my. A Facebook, Instagram or marketplace page can't be checked.",
      },
      competitors: { website: "Please check these: each must be a business's own website, like competitor.com.my." },
      consent: { consent: "Please tick this box so we can send you the report." },
    },
    done: {
      eyebrow: "Request received",
      heading: "Check your inbox",
      body: (email: string) =>
        `Your report is on its way to ${email}. It usually arrives in about 5 minutes. If you can't find it, look in your spam or promotions folder.`,
      only: "The report goes only to this email.",
      again: "← Check another website",
    },
  },
  ms: {
    labels: {
      name: "Nama anda",
      email: "E-mel",
      phone: "Telefon",
      country: "Negara",
      business: "Nama perniagaan",
      niche: "Jenis perniagaan",
      city: "Bandar",
      stateMy: "Negeri",
      stateOther: "Negeri atau wilayah (pilihan)",
      website: "Laman web anda",
      competitors: "Laman web pesaing (pilihan)",
      competitor: "Laman web pesaing",
    },
    placeholders: {
      email: "anda@perniagaananda.com",
      business: "Kedai Kopi Ah Seng",
      city: "Petaling Jaya",
      website: "perniagaananda.com.my",
      competitor: "pesaing.com.my",
    },
    choose: "Pilih satu",
    emailHint: "Laporan anda dihantar ke sini, dan hanya ke sini.",
    didYouMean: "Adakah maksud anda",
    competitorsHint: "Sehingga 3, setiap satu laman web perniagaan itu sendiri, supaya laporan anda boleh membuat perbandingan.",
    addCompetitor: "+ Tambah pesaing",
    remove: "Buang",
    noWebsite: "Belum ada laman web?",
    noWebsiteLink: "Bincang dengan kami",
    consent:
      "Saya bersetuju Imsuya Global boleh menghubungi saya tentang audit ini melalui e-mel dan telefon, termasuk menghantar laporan dan sehingga 3 e-mel peringatan mengenainya.",
    privacy: "Notis privasi",
    marketing: "Hantar juga tip dan tawaran sekali-sekala melalui e-mel. Saya boleh menghentikannya pada bila-bila masa.",
    submit: "Hantar laporan percuma saya",
    sending: "Menghantar…",
    onlyEmail: "Laporan hanya dihantar ke e-mel di atas.",
    honeypot: "Biarkan kosong",
    notices: {
      wait: "Sebentar: semakan keselamatan masih berjalan.",
      verify: "Kami tidak dapat mengesahkan anda manusia. Sila cuba semakan itu sekali lagi.",
      too_many: "Terlalu banyak permintaan untuk e-mel, laman web atau sambungan ini. Sila cuba lagi kemudian.",
      busy: "Kami menerima lebih banyak permintaan hari ini daripada yang boleh kami semak. Sila cuba lagi esok.",
      try_again: "Ada masalah di pihak kami. Sila cuba lagi sebentar lagi.",
      blocked: "Semakan keselamatan tidak dapat dimuatkan. Sila matikan sebarang penyekat untuk halaman ini dan muat semula.",
      form: "Ada maklumat dalam borang yang tidak sampai. Sila muat semula halaman dan cuba lagi.",
    },
    errors: {
      name: { missing: "Sila masukkan nama anda.", format: "Sila pastikan nama anda kurang daripada 80 aksara." },
      email: {
        missing: "Sila masukkan e-mel anda.",
        format: "E-mel itu nampaknya tidak betul.",
        disposable: "Sila gunakan e-mel yang kekal, bukan e-mel sementara.",
        no_mail: "Domain e-mel itu tidak boleh menerima e-mel. Sila semak semula.",
      },
      phone: {
        missing: "Sila masukkan nombor telefon anda.",
        format: "Nombor itu nampaknya tidak betul untuk negara yang dipilih.",
        fake: "Sila masukkan nombor sebenar anda, supaya kami boleh menghubungi anda tentang laporan ini.",
      },
      phoneOther: "Sila mulakan dengan kod negara anda, seperti +44 20 7946 0958.",
      business: { missing: "Sila masukkan nama perniagaan anda.", format: "Sila pastikan nama perniagaan kurang daripada 80 aksara." },
      niche: { missing: "Sila pilih jenis perniagaan anda." },
      city: { missing: "Sila masukkan bandar anda.", format: "Sila pastikan ini kurang daripada 60 aksara." },
      state: { format: "Sila pastikan ini kurang daripada 60 aksara." },
      website: {
        missing: "Sila masukkan alamat laman web anda.",
        website:
          "Sila masukkan laman web perniagaan anda sendiri, seperti kedai.com.my. Halaman Facebook, Instagram atau marketplace tidak boleh disemak.",
      },
      competitors: { website: "Sila semak alamat ini: setiap satu mesti laman web perniagaan itu sendiri, seperti pesaing.com.my." },
      consent: { consent: "Sila tandakan kotak ini supaya kami boleh menghantar laporan kepada anda." },
    },
    done: {
      eyebrow: "Permintaan diterima",
      heading: "Semak peti masuk anda",
      body: (email: string) =>
        `Laporan anda sedang dihantar ke ${email}. Biasanya ia sampai dalam kira-kira 5 minit. Jika anda tidak menjumpainya, semak folder spam atau promosi.`,
      only: "Laporan hanya dihantar ke e-mel ini.",
      again: "← Semak laman web lain",
    },
  },
};
type Copy = (typeof COPY)["en"];

// The words for a field's reason, in the visitor's language. A reason a field
// has no words for falls back to that field's "doesn't look right".
function errorText(copy: Copy, field: Field, reason: Reason, country: CountryCode): string {
  if (field === "phone" && reason === "format" && country === "OTHER") return copy.errors.phoneOther;
  const words = copy.errors[field] as Partial<Record<Reason, string>>;
  return words[reason] ?? Object.values(words)[0] ?? copy.notices.form;
}

// Where the visitor came from: campaign tags and Meta's click cookies, kept for
// the visit so a reload doesn't lose them.
const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "fbclid", "gclid"];
function readTags(): Record<string, string> {
  let tags: Record<string, string> = {};
  try {
    tags = JSON.parse(sessionStorage.getItem("imsuya-audit-tags") ?? "{}") as Record<string, string>;
  } catch {}
  const query = new URLSearchParams(window.location.search);
  for (const key of TAGS) {
    const value = query.get(key);
    if (value) tags[key] = value.slice(0, 300);
  }
  for (const cookie of ["_fbc", "_fbp"]) {
    const match = document.cookie.match(new RegExp(`(?:^|; )${cookie}=([^;]*)`));
    if (match) tags[cookie] = decodeURIComponent(match[1]).slice(0, 300);
  }
  tags.landing_page ??= window.location.pathname.slice(0, 300);
  try {
    sessionStorage.setItem("imsuya-audit-tags", JSON.stringify(tags));
  } catch {}
  return tags;
}

// The audit's answer: its status and JSON body, or status 0 when it couldn't be reached at all.
type Answer = { status: number; data: { ok?: boolean; field?: string; reason?: string } | null };
async function send(body: object): Promise<Answer> {
  try {
    const res = await fetch(AUDIT_ENDPOINT, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const data = (await res.json().catch(() => null)) as Answer["data"];
    return { status: res.status, data };
  } catch {
    return { status: 0, data: null };
  }
}

// The underline field. Its width is set where it's used: a full row, or the rest of a row beside the country or a
// button, starting from nothing (w-0) so a phone-wide row never grows past the screen.
const LINE =
  "rounded-none border-b-2 border-paper/20 bg-transparent pb-3 pt-1 text-lg text-paper outline-none transition-colors duration-300 placeholder:text-soft/50 focus:border-coral aria-[invalid=true]:border-coral";
const INPUT = `w-full ${LINE}`;
const LABEL = "text-eyebrow mb-3 block text-soft";

function Problem({ id, text }: { id: string; text: string | null }) {
  return text === null ? null : (
    <p id={id} className="mt-2 text-sm leading-relaxed text-coral">
      {text}
    </p>
  );
}

function Labelled({ id, label, children, wide = false }: { id: string; label: string; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <label htmlFor={id} className={LABEL}>
        {label}
      </label>
      {children}
    </div>
  );
}

/*
 * Cloudflare Turnstile, rendered by hand into the box the form gives it. The
 * box's own mounting drives it: the widget appears with the form and goes when
 * the "check your inbox" note replaces the form. A pass works once, so reset()
 * asks for a fresh one after every answer from the server.
 */
function useTurnstile() {
  const [token, setToken] = useState("");
  const box = useRef<HTMLDivElement | null>(null);
  const id = useRef<string | null>(null);
  const render = useCallback(() => {
    if (!window.turnstile || box.current === null || id.current !== null) return;
    id.current = window.turnstile.render(box.current, {
      sitekey: TURNSTILE_SITE_KEY,
      theme: "light",
      language: "auto",
      callback: (t: string) => setToken(t),
      "expired-callback": () => setToken(""),
      "error-callback": () => setToken(""),
    });
  }, []);
  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      if (node === null && id.current !== null) {
        window.turnstile?.remove(id.current);
        id.current = null;
      }
      box.current = node;
      if (node !== null) render();
    },
    [render]
  );
  const reset = useCallback(() => {
    setToken("");
    if (id.current !== null) window.turnstile?.reset(id.current);
  }, []);
  return { token, render, attach, reset };
}

const EMPTY = {
  name: "",
  email: "",
  country: "MY" as CountryCode,
  phone: "",
  business: "",
  niche: "",
  city: "",
  state: "",
  website: "",
  consent: false,
  marketing: false,
};

export function AuditForm() {
  const { lang } = useLang();
  const copy = COPY[lang];

  const [v, setV] = useState(EMPTY);
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [errors, setErrors] = useState<Partial<Record<Field, Reason>>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [typo, setTypo] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [scriptFailed, setScriptFailed] = useState(false);
  const { token, render: renderTurnstile, attach: attachTurnstile, reset: resetTurnstile } = useTurnstile();
  const shownAt = useRef(0);
  const tags = useRef<Record<string, string>>({});
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // How long the form took to fill is measured on the visitor's own clock,
    // from here to the send: the server only sees the difference.
    shownAt.current = performance.now();
    tags.current = readTags();
  }, []);

  const set = <K extends keyof typeof EMPTY>(key: K, value: (typeof EMPTY)[K]) => {
    setV((old) => ({ ...old, [key]: value, ...(key === "country" ? { state: "" } : {}) }));
    const field = (key === "country" ? "phone" : key) as Field;
    if (errors[field] !== undefined) setErrors((old) => ({ ...old, [field]: undefined }));
  };

  const problem = (field: Field): string | null => {
    const reason = errors[field];
    return reason === undefined ? null : errorText(copy, field, reason, v.country);
  };
  const aria = (field: Field) =>
    errors[field] === undefined ? {} : { "aria-invalid": true as const, "aria-describedby": `audit-${field}-error` };

  // The server checks everything again; these catch the empty and the obvious
  // before a send, with the same words.
  const checkHere = (): Partial<Record<Field, Reason>> => {
    const found: Partial<Record<Field, Reason>> = {};
    const need = (field: Field, value: string, max: number) => {
      const text = value.trim();
      if (text === "") found[field] = "missing";
      else if (text.length > max) found[field] = "format";
    };
    need("name", v.name, 80);
    need("email", v.email, 254);
    if (found.email === undefined && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.email.trim())) found.email = "format";
    need("phone", v.phone, 30);
    need("business", v.business, 80);
    if (v.niche === "") found.niche = "missing";
    need("city", v.city, 60);
    if (v.state.trim().length > 60) found.state = "format";
    need("website", v.website, 2000);
    if (!v.consent) found.consent = "consent";
    return found;
  };

  const focusFirst = (found: Partial<Record<Field, Reason>>) => {
    const first = FIELDS.find((f) => found[f] !== undefined);
    if (first !== undefined) document.getElementById(first === "competitors" ? "audit-competitor-0" : `audit-${first}`)?.focus();
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;
    const found = checkHere();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setNotice(null);
      focusFirst(found);
      return;
    }
    if (token === "") {
      setNotice(scriptFailed ? "blocked" : "wait");
      return;
    }
    setSending(true);
    setNotice(null);
    const body = {
      name: v.name.trim(),
      email: v.email.trim(),
      country: v.country,
      phone: v.phone.trim(),
      business: v.business.trim(),
      niche: v.niche,
      city: v.city.trim(),
      state: v.state.trim(),
      website: v.website.trim(),
      competitors: competitors.map((c) => c.trim()).filter((c) => c !== ""),
      lang,
      consent: v.consent,
      marketing: v.marketing,
      turnstileToken: token,
      elapsedMs: Math.round(performance.now() - shownAt.current),
      company_website: honeypot.current?.value ?? "",
      utm: tags.current,
    };
    const answer = await send(body);
    setSending(false);
    resetTurnstile();

    if (answer.status === 200 && answer.data?.ok === true) {
      setSentTo(body.email);
      return;
    }
    const field = answer.data?.field;
    if (answer.status === 400 && typeof field === "string") {
      const at = field === "country" ? "phone" : field;
      if ((FIELDS as string[]).includes(at)) {
        const next = { [at as Field]: (answer.data?.reason ?? "format") as Reason };
        setErrors(next);
        focusFirst(next);
      } else {
        setNotice("form");
      }
      return;
    }
    setNotice(answer.status === 403 ? "verify" : answer.status === 429 ? (answer.data?.reason === "busy" ? "busy" : "too_many") : "try_again");
  };

  const startAgain = () => {
    setV(EMPTY);
    setCompetitors([]);
    setErrors({});
    setNotice(null);
    setTypo(null);
    setSentTo(null);
    shownAt.current = performance.now();
  };

  const country = COUNTRIES.find((c) => c.code === v.country) ?? COUNTRIES[0];
  // "One moment" only stands while the check is still running.
  const shown = notice === "wait" && token !== "" ? null : notice;

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={renderTurnstile}
        onError={() => setScriptFailed(true)}
      />

      {sentTo !== null ? (
        <div role="status" aria-live="polite" className="max-w-2xl">
          <p className="text-eyebrow mb-6 text-coral">{copy.done.eyebrow}</p>
          <h2 className="text-display text-3xl uppercase lg:text-5xl">{copy.done.heading}</h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{copy.done.body(sentTo)}</p>
          <p className="mt-4 max-w-md text-sm text-soft">{copy.done.only}</p>
          <button
            type="button"
            onClick={startAgain}
            className="mt-10 font-mono text-xs text-soft transition-colors hover:text-coral"
          >
            {copy.done.again}
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={submit} className="relative grid max-w-3xl grid-cols-1 gap-x-10 gap-y-9 sm:grid-cols-2">
          <Labelled id="audit-name" label={copy.labels.name}>
            <input
              id="audit-name"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={v.name}
              onChange={(e) => set("name", e.target.value)}
              className={INPUT}
              {...aria("name")}
            />
            <Problem id="audit-name-error" text={problem("name")} />
          </Labelled>

          <Labelled id="audit-email" label={copy.labels.email}>
            <input
              id="audit-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={254}
              placeholder={copy.placeholders.email}
              value={v.email}
              onChange={(e) => {
                set("email", e.target.value);
                setTypo(null);
              }}
              onBlur={() => setTypo(emailTypo(v.email))}
              className={INPUT}
              {...aria("email")}
            />
            <Problem id="audit-email-error" text={problem("email")} />
            {typo !== null && (
              <button
                type="button"
                onClick={() => {
                  set("email", typo);
                  setTypo(null);
                }}
                className="mt-2 text-left text-sm text-navy underline decoration-coral underline-offset-4"
              >
                {copy.didYouMean} <strong>{typo}</strong>?
              </button>
            )}
            <p className="mt-2 text-xs text-soft">{copy.emailHint}</p>
          </Labelled>

          <div>
            <label htmlFor="audit-phone" className={LABEL}>
              {copy.labels.phone}
            </label>
            <div className="flex items-end gap-3">
              <select
                id="audit-country"
                aria-label={copy.labels.country}
                value={v.country}
                onChange={(e) => set("country", e.target.value as CountryCode)}
                className={`${LINE} w-[8.5rem] shrink-0 cursor-pointer text-base`}
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code === "OTHER" ? c[lang] : `${c.dial} ${c[lang]}`}
                  </option>
                ))}
              </select>
              <input
                id="audit-phone"
                type="tel"
                inputMode="tel"
                autoComplete={v.country === "OTHER" ? "tel" : "tel-national"}
                maxLength={30}
                placeholder={country.example}
                value={v.phone}
                onChange={(e) => set("phone", e.target.value)}
                className={`${LINE} w-0 min-w-0 flex-1`}
                {...aria("phone")}
              />
            </div>
            <Problem id="audit-phone-error" text={problem("phone")} />
          </div>

          <Labelled id="audit-business" label={copy.labels.business}>
            <input
              id="audit-business"
              type="text"
              autoComplete="organization"
              maxLength={80}
              placeholder={copy.placeholders.business}
              value={v.business}
              onChange={(e) => set("business", e.target.value)}
              className={INPUT}
              {...aria("business")}
            />
            <Problem id="audit-business-error" text={problem("business")} />
          </Labelled>

          <Labelled id="audit-niche" label={copy.labels.niche}>
            <select
              id="audit-niche"
              value={v.niche}
              onChange={(e) => set("niche", e.target.value)}
              className={`${INPUT} cursor-pointer ${v.niche === "" ? "text-soft" : ""}`}
              {...aria("niche")}
            >
              <option value="" disabled>
                {copy.choose}
              </option>
              {BUSINESS_TYPES.map((t) => (
                <option key={t.value} value={t.value} className="text-paper">
                  {t[lang]}
                </option>
              ))}
            </select>
            <Problem id="audit-niche-error" text={problem("niche")} />
          </Labelled>

          <Labelled id="audit-city" label={copy.labels.city}>
            <input
              id="audit-city"
              type="text"
              autoComplete="address-level2"
              maxLength={60}
              placeholder={copy.placeholders.city}
              value={v.city}
              onChange={(e) => set("city", e.target.value)}
              className={INPUT}
              {...aria("city")}
            />
            <Problem id="audit-city-error" text={problem("city")} />
          </Labelled>

          <Labelled id="audit-state" label={v.country === "MY" ? copy.labels.stateMy : copy.labels.stateOther}>
            {v.country === "MY" ? (
              <select
                id="audit-state"
                value={v.state}
                onChange={(e) => set("state", e.target.value)}
                className={`${INPUT} cursor-pointer ${v.state === "" ? "text-soft" : ""}`}
                {...aria("state")}
              >
                <option value="">{copy.choose}</option>
                {MY_STATES.map((s) => (
                  <option key={s} value={s} className="text-paper">
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="audit-state"
                type="text"
                autoComplete="address-level1"
                maxLength={60}
                value={v.state}
                onChange={(e) => set("state", e.target.value)}
                className={INPUT}
                {...aria("state")}
              />
            )}
            <Problem id="audit-state-error" text={problem("state")} />
          </Labelled>

          <Labelled id="audit-website" label={copy.labels.website} wide>
            <input
              id="audit-website"
              type="text"
              inputMode="url"
              autoComplete="url"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={2000}
              placeholder={copy.placeholders.website}
              value={v.website}
              onChange={(e) => set("website", e.target.value)}
              className={INPUT}
              {...aria("website")}
            />
            <Problem id="audit-website-error" text={problem("website")} />
            <p className="mt-2 text-xs text-soft">
              {copy.noWebsite}{" "}
              <Link href="/contact" className="text-coral underline underline-offset-4 transition-opacity hover:opacity-70">
                {copy.noWebsiteLink}
              </Link>
            </p>
          </Labelled>

          <fieldset className="sm:col-span-2">
            <legend className={LABEL}>{copy.labels.competitors}</legend>
            <div className="flex flex-col gap-5">
              {competitors.map((c, i) => (
                <div key={i} className="flex items-end gap-4">
                  <input
                    id={`audit-competitor-${i}`}
                    type="text"
                    inputMode="url"
                    autoComplete="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={2000}
                    aria-label={`${copy.labels.competitor} ${i + 1}`}
                    placeholder={copy.placeholders.competitor}
                    value={c}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCompetitors((old) => old.map((x, j) => (j === i ? value : x)));
                      if (errors.competitors !== undefined) setErrors((old) => ({ ...old, competitors: undefined }));
                    }}
                    className={`${LINE} w-0 min-w-0 flex-1`}
                    {...aria("competitors")}
                  />
                  <button
                    type="button"
                    onClick={() => setCompetitors((old) => old.filter((_, j) => j !== i))}
                    className="shrink-0 pb-3 font-mono text-xs text-soft transition-colors hover:text-coral"
                  >
                    {copy.remove}
                  </button>
                </div>
              ))}
            </div>
            {competitors.length < MAX_COMPETITORS && (
              <button
                type="button"
                onClick={() => {
                  setCompetitors((old) => [...old, ""]);
                  // Focus the new box once it's there.
                  const next = competitors.length;
                  requestAnimationFrame(() => document.getElementById(`audit-competitor-${next}`)?.focus());
                }}
                className="mt-4 border border-paper/25 px-5 py-2.5 font-mono text-xs uppercase tracking-[0.15em] text-paper transition-colors duration-300 hover:border-coral hover:text-coral"
              >
                {copy.addCompetitor}
              </button>
            )}
            <Problem id="audit-competitors-error" text={problem("competitors")} />
            <p className="mt-3 text-xs text-soft">{copy.competitorsHint}</p>
          </fieldset>

          <div className="flex flex-col gap-5 sm:col-span-2">
            <div>
              <label className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed text-muted">
                <input
                  id="audit-consent"
                  type="checkbox"
                  checked={v.consent}
                  onChange={(e) => set("consent", e.target.checked)}
                  className="mt-0.5 size-5 shrink-0 cursor-pointer accent-coral"
                  {...aria("consent")}
                />
                <span>
                  {copy.consent}{" "}
                  {/* A new tab, so reading the notice before ticking the box keeps everything typed. */}
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-coral underline underline-offset-4 transition-opacity hover:opacity-70"
                  >
                    {copy.privacy}
                  </Link>
                </span>
              </label>
              <Problem id="audit-consent-error" text={problem("consent")} />
            </div>
            <label className="flex cursor-pointer items-start gap-4 text-sm leading-relaxed text-muted">
              <input
                id="audit-marketing"
                type="checkbox"
                checked={v.marketing}
                onChange={(e) => set("marketing", e.target.checked)}
                className="mt-0.5 size-5 shrink-0 cursor-pointer accent-coral"
              />
              <span>{copy.marketing}</span>
            </label>
          </div>

          {/* For bots only: people never see it, and a filled one is quietly dropped by the server. */}
          <div aria-hidden className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
            <label htmlFor="audit-hp">{copy.honeypot}</label>
            <input ref={honeypot} id="audit-hp" name="hp_extra_site" type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
          </div>

          <div className="flex flex-col gap-5 sm:col-span-2">
            <div ref={attachTurnstile} className="min-h-[65px]" />
            {(shown !== null || scriptFailed) && (
              <p role="alert" className="max-w-xl text-sm leading-relaxed text-coral">
                {copy.notices[shown ?? "blocked"]}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <button
                type="submit"
                disabled={sending}
                className="bg-coral px-8 py-4 text-sm font-bold uppercase tracking-wide text-black transition-all duration-300 hover:bg-paper hover:text-void disabled:cursor-not-allowed disabled:opacity-40"
              >
                {sending ? copy.sending : copy.submit}
              </button>
              <span className="font-mono text-xs text-soft">{copy.onlyEmail}</span>
            </div>
          </div>
        </form>
      )}
    </>
  );
}
