/**
 * The free website audit. The audit itself runs on Cloudflare, in the
 * lead-system Worker: this site only collects the request (the form posts
 * straight to the Worker, so the visitor's own address reaches its limits and
 * its bot check) and shows the report under /audit/report/..., which
 * next.config passes on to the Worker.
 */
export const AUDIT_ENDPOINT = "https://imsuya-audit.imsuyaglobal.workers.dev/api/audit";

/** Cloudflare Turnstile's site key. Public by design: it only names the widget. */
export const TURNSTILE_SITE_KEY = "0x4AAAAAAGYJ3onJy3lVMJf8";

export type CountryCode = "MY" | "SG" | "ID" | "BN" | "KE" | "IN" | "OTHER";

/** The countries the audit's phone check knows. The placeholders are made-up numbers that pass it. */
export const COUNTRIES: { code: CountryCode; dial: string; en: string; ms: string; example: string }[] = [
  { code: "MY", dial: "+60", en: "Malaysia", ms: "Malaysia", example: "12-387 6512" },
  { code: "SG", dial: "+65", en: "Singapore", ms: "Singapura", example: "9638 2741" },
  { code: "ID", dial: "+62", en: "Indonesia", ms: "Indonesia", example: "812 3874 6519" },
  { code: "BN", dial: "+673", en: "Brunei", ms: "Brunei", example: "722 8194" },
  { code: "KE", dial: "+254", en: "Kenya", ms: "Kenya", example: "722 819 466" },
  { code: "IN", dial: "+91", en: "India", ms: "India", example: "98201 47365" },
  { code: "OTHER", dial: "+", en: "Another country", ms: "Negara lain", example: "+44 20 7946 0958" },
];

/** The form's business types; the audit tells food and drink from the rest, the CRM filters on all of them. */
export const BUSINESS_TYPES = [
  { value: "fnb", en: "Food and drink", ms: "Makanan dan minuman" },
  { value: "retail", en: "Retail", ms: "Runcit" },
  { value: "services", en: "Services", ms: "Perkhidmatan" },
  { value: "health_beauty", en: "Health and beauty", ms: "Kesihatan dan kecantikan" },
  { value: "education", en: "Education", ms: "Pendidikan" },
  { value: "property", en: "Property", ms: "Hartanah" },
  { value: "professional", en: "Professional services", ms: "Perkhidmatan profesional" },
  { value: "other", en: "Other", ms: "Lain-lain" },
] as const;

export const MY_STATES = [
  "Johor", "Kedah", "Kelantan", "Kuala Lumpur", "Labuan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis",
  "Pulau Pinang", "Putrajaya", "Sabah", "Sarawak", "Selangor", "Terengganu",
];

const PROVIDERS = ["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com"];
const TYPOS: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gnail.com": "gmail.com", "gmaill.com": "gmail.com",
  "gmal.com": "gmail.com", "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yhoo.com": "yahoo.com", "hotmial.com": "hotmail.com",
  "hotmal.com": "hotmail.com", "hotmai.com": "hotmail.com", "outlok.com": "outlook.com", "outllok.com": "outlook.com",
  "iclod.com": "icloud.com", "icoud.com": "icloud.com",
};

/**
 * The big providers' common misspellings, the same list the audit's server
 * uses, for a "Did you mean …?" hint. The form never refuses on it.
 */
export function emailTypo(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const domain = email.slice(at + 1).trim().toLowerCase();
  if (PROVIDERS.includes(domain)) return null;
  let fixed = TYPOS[domain] ?? null;
  for (const p of PROVIDERS) {
    const name = p.slice(0, p.indexOf("."));
    if (fixed === null && ["con", "co", "cm", "om"].some((tld) => domain === `${name}.${tld}`)) fixed = p;
  }
  return fixed === null ? null : `${email.slice(0, at).trim()}@${fixed}`;
}
