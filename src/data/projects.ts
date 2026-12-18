import type { L10n } from "@/i18n/types";

export type Project = {
  slug: string;
  name: string;
  /** Set where a brand has more than one site, to tell the versions apart. */
  variant?: L10n;
  sector: L10n;
  summary: L10n;
  /** Capture under /work, sized 1600x748 so every card frames identically. */
  image: string | null;
  /** Live site or mockup. "#" falls back to the internal case study. */
  url: string;
};

/*
 * Card order is the client's (Part 5, 17 Dec 2026), three to a row on desktop:
 *   1  Legendary          Roadtainers      Twinkle Kidz
 *   2  M.I.R              PX98             Prince Lubricants
 *   3  N.A. Ali           Dr Firoz         Coffeur
 *   4  BalrCutz           Sunfresh         Toastful
 *   5  CYW Art & Craft    KAH Group        Active Arbor
 *   6  Mzuri Sweets       Hola Beverages   Sirimon Cheese
 *   7  Raka Cheese
 *
 * Mojo Momo, Victoriashire, Wrap District and My French Factory came off the
 * portfolio in Part 5, and Summer Academy before them. Their URLs redirect to
 * /portfolio in next.config.ts. Where a client had two or three designs, the
 * card shows one; BalrCutz now shows its second version, The Clubhouse.
 */
export const projects: Project[] = [
  {
    slug: "legendary",
    name: "Legendary",
    sector: { en: "Perfume House", ms: "Rumah Minyak Wangi" },
    summary: {
      en: "A Malaysian perfume house bottling the landscapes, culture and soul of the country.",
      ms: "Rumah minyak wangi Malaysia yang membotolkan landskap, budaya dan jiwa negara.",
    },
    image: "/work/legendary.jpg",
    url: "https://www.legendary.com.my/",
  },
  {
    slug: "roadtainers",
    name: "Roadtainers",
    sector: { en: "Logistics", ms: "Logistik" },
    summary: {
      en: "Logistics built for scale. A fleet and network site for East Africa's most demanding corridors.",
      ms: "Logistik dibina untuk skala. Laman armada dan rangkaian untuk koridor paling mencabar di Afrika Timur.",
    },
    image: "/work/roadtainers.jpg",
    url: "https://www.roadtainers.co.ke/",
  },
  {
    slug: "twinkle-kidz",
    name: "Twinkle Kidz",
    sector: { en: "Early Education", ms: "Pendidikan Awal" },
    summary: {
      en: "A joyful preschool and daycare in Taman Tun Dr Ismail, where little stars learn and shine.",
      ms: "Prasekolah dan taska ceria di Taman Tun Dr Ismail, tempat bintang kecil belajar dan bersinar.",
    },
    image: "/work/twinkle-kidz.jpg",
    url: "https://www.twinklekidzttdi.com/",
  },
  {
    slug: "mir",
    name: "M.I.R",
    sector: { en: "Industrial Property", ms: "Hartanah Industri" },
    summary: {
      en: "Factories, warehouses, hotels and industrial land across Malaysia, handled by one dedicated negotiator.",
      ms: "Kilang, gudang, hotel dan tanah industri di seluruh Malaysia, dikendalikan oleh seorang perunding khusus.",
    },
    image: "/work/mir.jpg",
    url: "https://www.myindustrialrealtors.com/",
  },
  {
    slug: "px98",
    name: "PX98",
    sector: { en: "Automotive Lubricants", ms: "Pelincir Automotif" },
    summary: {
      en: "Precision in every revolution. A premium automotive lubricant brand, another brand by Prince.",
      ms: "Ketepatan dalam setiap pusingan. Jenama pelincir automotif premium, satu lagi jenama oleh Prince.",
    },
    image: "/work/px98.jpg",
    url: "https://www.px98lubricants.com/",
  },
  {
    slug: "prince-lubricants",
    name: "Prince Lubricants",
    sector: { en: "Industrial", ms: "Industri" },
    summary: {
      en: "High voltage product platform for an oil brand shipping to 25 countries and beyond.",
      ms: "Platform produk bertenaga tinggi untuk jenama minyak yang menghantar ke lebih 25 negara.",
    },
    image: "/work/prince-lubricants.jpg",
    url: "https://23f3000111.github.io/IMSUYA_GLOBAL/Prince%20Lubricants/index.html",
  },
  {
    slug: "na-ali-advocates",
    name: "N.A. Ali & Co. Advocates",
    sector: { en: "Law Firm", ms: "Firma Guaman" },
    summary: {
      en: "Sound advice, strong advocacy. A site for a Mombasa law firm that has acted for families and businesses since 2016.",
      ms: "Nasihat yang kukuh, pembelaan yang tegas. Laman untuk firma guaman di Mombasa yang berkhidmat kepada keluarga dan perniagaan sejak 2016.",
    },
    image: "/work/na-ali-advocates.jpg",
    url: "https://23f3000111.github.io/na-ali-advocates-concepts/site-1/",
  },
  {
    slug: "dr-firoz-alimohamed",
    name: "Dr Firoz Alimohamed",
    sector: { en: "Healthcare", ms: "Penjagaan Kesihatan" },
    summary: {
      en: "Expert answers for gut and liver health, for a consultant gastroenterologist at The Mombasa Hospital.",
      ms: "Jawapan pakar untuk kesihatan usus dan hati, bagi pakar gastroenterologi perunding di The Mombasa Hospital.",
    },
    image: "/work/dr-firoz-alimohamed.jpg",
    url: "https://23f3000111.github.io/dr-firoz-alimohamed-websites/site-one-blue/",
  },
  {
    slug: "coffeur",
    name: "Coffeur",
    sector: { en: "Café Brand", ms: "Jenama Kafe" },
    summary: {
      en: "More than coffee. A homegrown Malaysian café brand from Pahang, with its cafés, kiosks and retail coffee in one site.",
      ms: "Lebih daripada kopi. Jenama kafe tempatan Malaysia dari Pahang, dengan kafe, kiosk dan kopi runcitnya dalam satu laman.",
    },
    image: "/work/coffeur.jpg",
    url: "https://23f3000111.github.io/coffeur-concepts/",
  },
  {
    slug: "balrcutz",
    name: "BalrCutz",
    sector: { en: "Premium Barbershop", ms: "Kedai Gunting Premium" },
    summary: {
      en: "Cinematic booking experience for a sports inspired barbershop in Petaling Jaya and Kuala Lumpur.",
      ms: "Pengalaman tempahan sinematik untuk kedai gunting bertema sukan di Petaling Jaya dan Kuala Lumpur.",
    },
    image: "/work/balrcutz.jpg",
    url: "https://23f3000111.github.io/balrcutz-concepts/site-a-clubhouse/",
  },
  {
    slug: "sunfresh-organics",
    name: "Sunfresh Organics",
    sector: { en: "Organic Grocer", ms: "Runcit Organik" },
    summary: {
      en: "Certified organic groceries from Karen, Nairobi: the whole catalogue, a basket and ordering on WhatsApp.",
      ms: "Barangan runcit organik bertauliah dari Karen, Nairobi: katalog penuh, troli dan pesanan melalui WhatsApp.",
    },
    image: "/work/sunfresh-organics.jpg",
    url: "https://23f3000111.github.io/sunfresh-organics-concepts/site-b-lively/",
  },
  {
    slug: "toastful",
    name: "Toastful",
    sector: { en: "F&B", ms: "Makanan & Minuman" },
    summary: {
      en: "A warm brand site built around appetite for a sourdough toastie café in Damansara Uptown.",
      ms: "Laman jenama hangat yang membangkitkan selera untuk kafe roti sourdough di Damansara Uptown.",
    },
    image: "/work/toastful.jpg",
    url: "https://imsuya-global-y9lo.vercel.app/",
  },
  {
    slug: "cyw-art-craft",
    name: "CYW Art & Craft",
    sector: { en: "Education", ms: "Pendidikan" },
    summary: {
      en: "Playful, award winning art school site where young artists bloom, in person and online.",
      ms: "Laman sekolah seni ceria dan memenangi anugerah, tempat seniman muda berkembang, secara bersemuka dan dalam talian.",
    },
    image: "/work/cyw-art-craft.jpg",
    url: "https://23f3000111.github.io/IMSUYA_GLOBAL/CYW%20Art%20%26%20Craft/CYW_ArtCraft.html",
  },
  {
    slug: "kah-group",
    name: "KAH Group",
    sector: { en: "Grease Traps", ms: "Perangkap Minyak" },
    summary: {
      en: "SIRIM certified grease traps and auto dosing units, in a 27 page bilingual site for Kualiti Alam Hijau.",
      ms: "Perangkap minyak bertauliah SIRIM dan unit dos automatik, dalam laman dwibahasa 27 halaman untuk Kualiti Alam Hijau.",
    },
    image: "/work/kah-group.jpg",
    url: "https://23f3000111.github.io/perangkap-minyak/",
  },
  {
    slug: "active-arbor",
    name: "Active Arbor",
    sector: { en: "Consultant Arborists", ms: "Perunding Arboris" },
    summary: {
      en: "Certified consultant arborists in Petaling Jaya: tree surveys and reports for sites where the trees have to stay.",
      ms: "Perunding arboris bertauliah di Petaling Jaya: tinjauan dan laporan pokok untuk tapak yang pokoknya perlu dikekalkan.",
    },
    image: "/work/active-arbor.jpg",
    url: "https://23f3000111.github.io/activearbor-concepts/site-a-groundwork/",
  },
  {
    slug: "mzuri-sweets",
    name: "Mzuri Sweets",
    sector: { en: "Confectionery", ms: "Konfeksi" },
    summary: {
      en: "Mr. Berry's lollipops, gums and toffees, made in Kenya since 1998 and sold in fifteen markets.",
      ms: "Lolipop, gula-gula getah dan tofi Mr. Berry's, dibuat di Kenya sejak 1998 dan dijual di lima belas pasaran.",
    },
    image: "/work/mzuri-sweets.jpg",
    url: "https://23f3000111.github.io/mzuri-sweets-websites/berry-pop/",
  },
  {
    slug: "hola-beverages",
    name: "Hola Beverages",
    sector: { en: "Soft Drinks", ms: "Minuman Ringan" },
    summary: {
      en: "Just say HOLA! Kenyan soft drinks and energy drinks by Maisha Beverages, ordered by the case.",
      ms: "Just say HOLA! Minuman ringan dan minuman tenaga Kenya oleh Maisha Beverages, dipesan mengikut kotak.",
    },
    image: "/work/hola-beverages.jpg",
    url: "https://23f3000111.github.io/maisha-beverages-concepts/site-b-fun/",
  },
  {
    slug: "sirimon-cheese",
    name: "Sirimon Cheese",
    sector: { en: "Artisan Cheese", ms: "Keju Artisan" },
    summary: {
      en: "Naturally extraordinary cheese from the foot of Mt Kenya, ordered straight from the studio in Laikipia.",
      ms: "Keju luar biasa secara semula jadi dari kaki Gunung Kenya, dipesan terus dari studio di Laikipia.",
    },
    image: "/work/sirimon-cheese.jpg",
    url: "https://23f3000111.github.io/sirimon-cheese-concepts/site-a-editorial/",
  },
  {
    slug: "raka-cheese",
    name: "Raka Cheese",
    sector: { en: "Cheese Maker", ms: "Pengeluar Keju" },
    summary: {
      en: "Finest Kenyan cheese, made in the Nyeri highlands since 2001 and melting on pizzas across the country.",
      ms: "Keju Kenya terbaik, dibuat di tanah tinggi Nyeri sejak 2001 dan cair di atas piza di seluruh negara.",
    },
    image: "/work/raka-cheese.jpg",
    url: "https://23f3000111.github.io/rakacheese-concepts/site-b-fun/",
  },
];
