import Image from "next/image";
import Link from "next/link";
import { CheckIcon, MailIcon, WhatsAppIcon } from "@/components/ui/Icons";
import type { AssistantAction } from "@/lib/assistant/protocol";
import type { Lang } from "@/i18n/types";

const COPY = {
  en: {
    caseStudy: "Case study",
    whatsapp: "Chat on WhatsApp",
    email: "Email the team",
    prefilled: "Ready to send",
    sentTitle: "Brief sent to the team",
    sentBody: "It's in the studio's inbox. They'll reply within one business day.",
    notSentTitle: "Send your brief",
    notSentBody: "It's already filled in. Tap one to send it.",
  },
  ms: {
    caseStudy: "Kajian kes",
    whatsapp: "Sembang di WhatsApp",
    email: "E-mel pasukan",
    prefilled: "Sedia dihantar",
    sentTitle: "Taklimat dihantar kepada pasukan",
    sentBody: "Ia sudah berada dalam peti masuk studio. Mereka akan membalas dalam satu hari bekerja.",
    notSentTitle: "Hantar taklimat anda",
    notSentBody: "Semuanya sudah diisi. Tekan salah satu untuk menghantar.",
  },
} as const;

const HAND_OFF = "flex min-h-12 items-center justify-center gap-2.5 rounded-full px-5 py-2.5 text-[1rem] font-medium leading-tight transition-colors duration-200";

/** A WhatsApp hand-off: the office chat opens with the message typed in. */
export function WhatsAppButton({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${HAND_OFF} bg-navy text-white hover:bg-[#12315a]`}>
      <WhatsAppIcon className="!size-5 shrink-0" />
      {label}
    </a>
  );
}

export function EmailButton({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className={`${HAND_OFF} text-navy shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.22)] hover:shadow-[inset_0_0_0_1.5px_var(--navy)]`}>
      <MailIcon className="!size-5 shrink-0" />
      {label}
    </a>
  );
}

export function ActionView({ action, lang }: { action: AssistantAction; lang: Lang }) {
  const copy = COPY[lang];

  if (action.kind === "work") {
    return (
      <ul className="grid gap-1">
        {action.projects.map((p) => (
          <li key={p.slug}>
            <Link href={p.href} className="group flex items-center gap-3.5 rounded-[20px] p-1.5 pr-3 transition-colors duration-200 hover:bg-mist">
              <span className="relative block aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-[14px] bg-navy">
                {p.image && <Image src={p.image} alt="" fill sizes="112px" className="object-cover object-top" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[1.0625rem] font-semibold tracking-[-0.02em] text-paper">{p.name}</span>
                <span className="block truncate text-[0.9375rem] text-muted">{p.sector}</span>
                <span className="link mt-0.5 inline-block text-[0.9375rem] font-medium text-paper">{copy.caseStudy}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  if (action.kind === "links") {
    return (
      <div className="flex flex-wrap gap-x-5">
        {action.links.map((l) => (
          <Link key={l.href} href={l.href} className="link inline-flex min-h-11 items-center text-[1rem] font-medium text-paper">
            {l.label}
          </Link>
        ))}
      </div>
    );
  }

  if (action.kind === "whatsapp") {
    return (
      <div className="space-y-2.5">
        <WhatsAppButton href={action.href} label={copy.whatsapp} />
        <p className="whitespace-pre-line rounded-[16px] bg-mist px-4 py-3 text-[0.9375rem] leading-snug text-muted">
          <span className="mb-1 block font-medium text-paper">{copy.prefilled}</span>
          {action.message}
        </p>
      </div>
    );
  }

  if (action.kind === "contact") {
    return (
      <div className="grid gap-2 sm:grid-cols-2">
        <WhatsAppButton href={action.whatsappHref} label={copy.whatsapp} />
        <EmailButton href={action.mailtoHref} label={copy.email} />
      </div>
    );
  }

  // The brief, read back before it goes anywhere.
  if (action.kind === "brief") {
    return (
      <dl className="rounded-[20px] px-4 py-1.5 shadow-[inset_0_0_0_1.5px_rgba(8,29,56,0.16)]">
        {action.rows.map((row) => (
          <div key={row.label} className="border-t border-line py-2.5 first:border-t-0">
            <dt className="text-[0.875rem] text-muted">{row.label}</dt>
            <dd className="whitespace-pre-wrap break-words text-[1rem] leading-snug text-paper">{row.value}</dd>
          </div>
        ))}
      </dl>
    );
  }

  // Enquiry
  if (action.status === "sent") {
    return (
      <div className="flex gap-3.5 rounded-[20px] bg-navy p-4 text-white">
        <span aria-hidden className="flex size-9 shrink-0 items-center justify-center rounded-full bg-coral">
          <CheckIcon />
        </span>
        <div className="min-w-0">
          <p className="text-[1.0625rem] font-semibold leading-tight">{copy.sentTitle}</p>
          <p className="mt-1 text-[0.9375rem] leading-snug text-white/80">{copy.sentBody}</p>
        </div>
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <p className="text-[1.0625rem] font-semibold leading-tight text-paper">{copy.notSentTitle}</p>
      <p className="pb-1 text-[0.9375rem] text-muted">{copy.notSentBody}</p>
      <WhatsAppButton href={action.whatsappHref} label={copy.whatsapp} />
      <EmailButton href={action.mailtoHref} label={copy.email} />
    </div>
  );
}
