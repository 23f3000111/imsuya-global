import type { L10n } from "@/i18n/types";

/*
 * Zuri, Maya and the third assistant: what each one does, taken from the products themselves.
 *
 * The chats are real exchanges with Maya, and the lines under "she does the
 * paperwork" are what her dashboard records as sent. The dashboard pictures
 * show a sample salon, so no client's name or data appears here. The third one's
 * answers are read off those same pictures, so every number on the page agrees.
 */

/**
 * The third assistant's name. Part 5 asked for a new one in place of Yara; the
 * client is choosing from a shortlist, and this is the only place it is set.
 */
export const VOICE_NAME = "Intan";

export type AssistantId = "zuri" | "maya" | "voice";

export type Assistant = {
  id: AssistantId;
  name: string;
  /** Two lines; the second carries the orange. */
  title: { en: string[]; ms: string[] };
  body: L10n;
};

export const assistants: Assistant[] = [
  {
    id: "zuri",
    name: "Zuri",
    title: { en: ["Your phone,", "answered."], ms: ["Telefon anda,", "dijawab."] },
    body: {
      en: "Zuri picks up every call, day or night. She answers questions, finds a free slot and books it while the caller is still on the line.",
      ms: "Zuri menjawab setiap panggilan, siang atau malam. Dia menjawab soalan, mencari slot kosong dan menempahnya semasa pemanggil masih di talian.",
    },
  },
  {
    id: "maya",
    name: "Maya",
    title: { en: ["Calls and chats,", "answered."], ms: ["Panggilan dan chat,", "dijawab."] },
    body: {
      en: "Maya does everything Zuri does, and answers WhatsApp, Instagram, Messenger and your website chat too. She replies to your Google reviews and keeps your CRM and calendar up to date.",
      ms: "Maya melakukan semua yang Zuri lakukan, dan turut menjawab WhatsApp, Instagram, Messenger dan chat laman web anda. Dia membalas ulasan Google anda serta mengemas kini CRM dan kalendar anda.",
    },
  },
  {
    id: "voice",
    name: VOICE_NAME,
    title: { en: ["Just ask", "your business."], ms: ["Tanya sahaja", "perniagaan anda."] },
    body: {
      en: `Everything Maya does, plus a voice for you. Ask ${VOICE_NAME} how today went and she checks your own records and tells you, with no dashboard to dig through.`,
      ms: `Semua yang Maya lakukan, ditambah suara untuk anda. Tanya ${VOICE_NAME} bagaimana hari ini dan dia menyemak rekod anda sendiri lalu memberitahu anda, tanpa perlu mencari dalam papan pemuka.`,
    },
  },
];

/** The comparison. "request" is something we add for the clients who ask for it. */
export const compare: { label: L10n; has: Record<AssistantId, boolean | "request"> }[] = [
  {
    label: { en: "Answers every phone call, day and night", ms: "Menjawab setiap panggilan telefon, siang dan malam" },
    has: { zuri: true, maya: true, voice: true },
  },
  {
    label: { en: "Books, moves and cancels appointments", ms: "Menempah, mengubah dan membatalkan janji temu" },
    has: { zuri: true, maya: true, voice: true },
  },
  {
    // Not in the demos: built in for a client who wants it (owner, 16 Dec 2026).
    label: { en: "Calls your customers for you", ms: "Menelefon pelanggan bagi pihak anda" },
    has: { zuri: "request", maya: "request", voice: "request" },
  },
  {
    label: {
      en: "Emails the customer, the staff member and you, with a calendar invite",
      ms: "Menghantar e-mel kepada pelanggan, kakitangan dan anda, bersama jemputan kalendar",
    },
    has: { zuri: true, maya: true, voice: true },
  },
  {
    label: { en: "Passes special requests to your team", ms: "Menyampaikan permintaan khas kepada pasukan anda" },
    has: { zuri: true, maya: true, voice: true },
  },
  {
    label: {
      en: "A CRM dashboard: calls, transcripts, bookings, customers and revenue",
      ms: "Papan pemuka CRM: panggilan, transkrip, tempahan, pelanggan dan hasil",
    },
    has: { zuri: true, maya: true, voice: true },
  },
  {
    label: { en: "Answers WhatsApp, Instagram, Messenger and website chat", ms: "Menjawab WhatsApp, Instagram, Messenger dan chat laman web" },
    has: { zuri: false, maya: true, voice: true },
  },
  {
    label: { en: "Replies to your Google reviews", ms: "Membalas ulasan Google anda" },
    has: { zuri: false, maya: true, voice: true },
  },
  {
    label: { en: "Updates your CRM, calendar, spreadsheet and team chat", ms: "Mengemas kini CRM, kalendar, hamparan dan chat pasukan anda" },
    has: { zuri: false, maya: true, voice: true },
  },
  {
    label: { en: "Answers your own questions, out loud", ms: "Menjawab soalan anda sendiri, dengan suara" },
    has: { zuri: false, maya: false, voice: true },
  },
];

/* -------------------------------------------------------------------------- */
/* The recorded call                                                           */
/* -------------------------------------------------------------------------- */

export type Word = { w: string; s: number; e: number };

/** Word timings from the recording, in seconds into /assistants/maya-call.mp3. */
const at = (offset: number, words: [string, number, number][]): Word[] => words.map(([w, s, e]) => ({ w, s: s + offset, e: e + offset }));

export const callLines: { who: "caller" | "maya"; words: Word[] }[] = [
  {
    who: "caller",
    words: at(2.75, [
      ["Hi!", 0, 0.4], ["Can", 0.72, 0.8], ["I", 0.88, 0.92], ["book", 0.96, 1.04], ["a", 1.12, 1.16], ["haircut", 1.2, 1.6],
      ["on", 1.72, 1.84], ["Friday", 2.04, 2.24], ["at", 2.36, 2.48], ["three?", 2.64, 2.8],
    ]),
  },
  {
    who: "maya",
    words: at(6, [
      ["Done!", 0, 0.48], ["Friday", 0.88, 1.28], ["at", 1.36, 1.44], ["3", 1.52, 1.76], ["with", 1.84, 1.92], ["Amir.", 2, 2.4],
      ["Confirmation's", 2.8, 3.44], ["on", 3.48, 3.52], ["its", 3.6, 3.76], ["way.", 3.88, 4],
    ]),
  },
  {
    who: "maya",
    words: at(10.6, [
      ["Every", 0, 0.32], ["call", 0.4, 0.72], ["and", 0.8, 0.88], ["booking", 0.96, 1.44], ["lands", 1.6, 1.92], ["in", 2, 2.08],
      ["your", 2.16, 2.32], ["CRM.", 2.4, 3.12],
    ]),
  },
];
export const CALL_LENGTH = 14.2;

export const callResults: { at: number; title: L10n; detail: L10n }[] = [
  {
    at: 6.9,
    title: { en: "In the calendar", ms: "Dalam kalendar" },
    detail: { en: "Haircut, Friday 3 PM, with Amir", ms: "Potongan rambut, Jumaat 3 PTG, dengan Amir" },
  },
  {
    at: 8.9,
    title: { en: "Customer emailed", ms: "Pelanggan dihantar e-mel" },
    detail: { en: "Confirmation, with a calendar invite", ms: "Pengesahan, bersama jemputan kalendar" },
  },
  {
    at: 9.8,
    title: { en: "Amir and the owner told", ms: "Amir dan pemilik dimaklumkan" },
    detail: { en: "The same details, at the same moment", ms: "Butiran yang sama, pada masa yang sama" },
  },
  {
    at: 11.6,
    title: { en: "Saved in the dashboard", ms: "Disimpan dalam papan pemuka" },
    detail: { en: "Recording, transcript and summary", ms: "Rakaman, transkrip dan ringkasan" },
  },
];

/* -------------------------------------------------------------------------- */
/* Channels                                                                    */
/* -------------------------------------------------------------------------- */

export type ChannelId = "whatsapp" | "instagram" | "messenger" | "webchat" | "google";

export const channels: {
  id: ChannelId;
  name: L10n;
  who: string;
  /** For a review, the stars it came with. */
  stars?: number;
  lines: { from: "client" | "maya"; text: string }[];
  /** What she updated, as her dashboard words it. */
  sent: { tool: string; text: string }[];
  note?: L10n;
}[] = [
  {
    id: "whatsapp",
    name: { en: "WhatsApp", ms: "WhatsApp" },
    who: "Aisyah Rahman",
    lines: [
      { from: "client", text: "Hi! Can I book a gel manicure this Saturday at 11?" },
      { from: "maya", text: "Hi Aisyah! Yes, we have Priya and Aina free for a gel manicure this Saturday at 11 AM. Would you like to book that?" },
      { from: "client", text: "Yes please!" },
      { from: "maya", text: "I have booked your gel manicure with Priya for Saturday the 12th at 11 AM for RM60. A confirmation email is on its way." },
    ],
    sent: [
      { tool: "HubSpot", text: "Deal “Manicure gel” for Aisyah Rahman, stage Booked" },
      { tool: "Google Calendar", text: "Event “Manicure gel, Aisyah Rahman” in Priya's calendar" },
      { tool: "Google Sheets", text: "Row added: Aisyah Rahman, Manicure gel, Sat 12 Dec, 11 AM" },
      { tool: "Slack", text: "#bookings: Maya booked Aisyah Rahman, Manicure gel, Sat 12 Dec, 11 AM (WhatsApp)" },
    ],
  },
  {
    id: "instagram",
    name: { en: "Instagram", ms: "Instagram" },
    who: "@melissa.glows",
    lines: [
      { from: "client", text: "Hey! How much is a silk press? 😍" },
      { from: "maya", text: "Hi! A silk press is RM140. Would you like to book one?" },
    ],
    sent: [],
    note: {
      en: "A question answered in seconds. Prices come from your own menu, so she never makes one up.",
      ms: "Soalan dijawab dalam beberapa saat. Harga diambil daripada menu anda sendiri, jadi dia tidak pernah mereka-reka.",
    },
  },
  {
    id: "messenger",
    name: { en: "Messenger", ms: "Messenger" },
    who: "Kavitha Ramasamy",
    lines: [
      { from: "client", text: "Hello! Do you do group spa packages for a birthday? We are 5 ladies." },
      { from: "maya", text: "Hi Kavitha! We can definitely create a custom package for your group of five. I have passed this to our team, and they will message you back today." },
    ],
    sent: [
      { tool: "HubSpot", text: "Task: call Kavitha Ramasamy back about package" },
      { tool: "Slack", text: "#front-desk: Kavitha Ramasamy needs a call back (Messenger)" },
    ],
  },
  {
    id: "webchat",
    name: { en: "Website chat", ms: "Chat laman web" },
    who: "visitor-7741",
    lines: [
      { from: "client", text: "Hai! Salon buka tak hari Ahad?" },
      { from: "maya", text: "Ya, kami buka hari Ahad dari 10 AM hingga 6 PM. Ada apa-apa yang boleh saya bantu?" },
    ],
    sent: [],
    note: {
      en: "Maya speaks English and Bahasa Melayu, and answers in whichever one your customer uses.",
      ms: "Maya bertutur dalam bahasa Inggeris dan Bahasa Melayu, dan menjawab dalam bahasa yang digunakan pelanggan anda.",
    },
  },
  {
    id: "google",
    name: { en: "Google reviews", ms: "Ulasan Google" },
    who: "Jasmine Tan",
    stars: 5,
    lines: [
      { from: "client", text: "Booked through the website chat in two minutes. Farah's massage was exactly what I needed after a long week." },
      { from: "maya", text: "Thank you, Jasmine. We are so glad to hear that booking through our website chat was quick and easy for you. It is wonderful that Farah could provide the perfect relaxing massage." },
    ],
    sent: [],
    note: {
      en: "Four and five star reviews are answered straight away. Anything lower waits for you, with a reply ready to edit.",
      ms: "Ulasan empat dan lima bintang dijawab serta-merta. Yang lebih rendah menunggu anda, dengan balasan sedia untuk disunting.",
    },
  },
];

export const tools = ["HubSpot", "Zoho CRM", "Salesforce", "Google Calendar", "Google Sheets", "Slack", "QuickBooks", "Mailchimp"];

/* -------------------------------------------------------------------------- */
/* The dashboard                                                               */
/* -------------------------------------------------------------------------- */

export type Screen = { id: string; label: L10n; image: string; says: L10n };

const overview = (who: string): L10n => ({
  en: `Calls answered, bookings made, what they were worth, and when people rang. ${who} keeps it up to date as she works.`,
  ms: `Panggilan dijawab, tempahan dibuat, nilainya, dan bila orang menelefon. ${who} mengemas kininya semasa dia bekerja.`,
});
const calendar: L10n = {
  en: "Everyone's day side by side, with the assistant's own bookings marked.",
  ms: "Hari setiap kakitangan bersebelahan, dengan tempahan pembantu ditandakan.",
};
const calls: L10n = {
  en: "Every call with its recording, transcript, summary and how it ended.",
  ms: "Setiap panggilan bersama rakaman, transkrip, ringkasan dan kesudahannya.",
};

export const screens: Record<"zuri" | "maya", Screen[]> = {
  zuri: [
    { id: "overview", label: { en: "Overview", ms: "Ringkasan" }, image: "/assistants/zuri-overview.webp", says: overview("Zuri") },
    { id: "calendar", label: { en: "Calendar", ms: "Kalendar" }, image: "/assistants/zuri-calendar.webp", says: calendar },
    { id: "calls", label: { en: "Calls", ms: "Panggilan" }, image: "/assistants/zuri-calls.webp", says: calls },
    {
      id: "follow-ups",
      label: { en: "Follow-ups", ms: "Susulan" },
      image: "/assistants/zuri-follow-ups.webp",
      says: {
        en: "Anything she couldn't settle herself, passed to your team with the details.",
        ms: "Apa-apa yang tidak dapat diselesaikannya sendiri, diserahkan kepada pasukan anda bersama butirannya.",
      },
    },
  ],
  maya: [
    { id: "overview", label: { en: "Overview", ms: "Ringkasan" }, image: "/assistants/maya-overview.webp", says: overview("Maya") },
    { id: "calendar", label: { en: "Calendar", ms: "Kalendar" }, image: "/assistants/maya-calendar.webp", says: calendar },
    { id: "calls", label: { en: "Calls", ms: "Panggilan" }, image: "/assistants/maya-calls.webp", says: calls },
    {
      id: "messages",
      label: { en: "Messages", ms: "Mesej" },
      image: "/assistants/maya-messages.webp",
      says: {
        en: "WhatsApp, Instagram, Messenger and website chats in one list, with what came of each.",
        ms: "Chat WhatsApp, Instagram, Messenger dan laman web dalam satu senarai, bersama hasil setiap satu.",
      },
    },
    {
      id: "reviews",
      label: { en: "Reviews", ms: "Ulasan" },
      image: "/assistants/maya-reviews.webp",
      says: {
        en: "Your Google reviews, with her replies posted or waiting for your approval.",
        ms: "Ulasan Google anda, dengan balasannya disiarkan atau menunggu kelulusan anda.",
      },
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* The third assistant, answering out loud                                    */
/* -------------------------------------------------------------------------- */

/** Each answer is read off the sample dashboard above it. */
export const voiceAnswers: { ask: L10n; answer: L10n }[] = [
  {
    ask: { en: "How was this week?", ms: "Macam mana minggu ini?" },
    answer: {
      en: "Good. I answered 103 calls and 51 messages, and booked 61 appointments worth RM9,380. Revenue is up 29% on the week before.",
      ms: "Baik. Saya menjawab 103 panggilan dan 51 mesej, dan menempah 61 janji temu bernilai RM9,380. Hasil naik 29% berbanding minggu sebelumnya.",
    },
  },
  {
    ask: { en: "Who's in today?", ms: "Siapa yang bekerja hari ini?" },
    answer: {
      en: "You have 12 appointments today, and I booked five of them. Michelle is the busiest, with four. Jason has the day off.",
      ms: "Ada 12 janji temu hari ini, dan lima daripadanya saya tempah. Michelle paling sibuk, dengan empat. Jason cuti hari ini.",
    },
  },
  {
    ask: { en: "Did we miss any calls last week?", ms: "Ada panggilan terlepas minggu lepas?" },
    answer: {
      en: "None. 22 people called after hours, and every one of them got an answer.",
      ms: "Tiada. 22 orang menelefon selepas waktu operasi, dan setiap seorang mendapat jawapan.",
    },
  },
  {
    ask: { en: "What needs me?", ms: "Apa yang perlukan saya?" },
    answer: {
      en: "Two things. Four clients are waiting for a call back, and four Google reviews have a reply ready for you to approve.",
      ms: "Dua perkara. Empat pelanggan menunggu panggilan balas, dan empat ulasan Google mempunyai balasan yang menunggu kelulusan anda.",
    },
  },
];
