"use client";

import { PageHero } from "@/components/ui/PageHero";
import { office, site } from "@/data/site";
import { useLang } from "@/i18n";

/*
 * The site's privacy notice, in Bahasa Malaysia and English as Malaysia's PDPA
 * asks (its Notice and Choice Principle): what is collected and why, what is
 * required, who else handles it, where it is kept and for how long, and how
 * to see, correct or delete it. The audit's own facts behind it: the database
 * runs in Cloudflare's APAC region, screenshots and raw data expire after 90
 * days and PDFs after 7.
 */
type Part = { heading: string; paras?: string[]; points?: string[] };

const UPDATED = { en: "30 November 2026", ms: "30 November 2026" };

const COPY: Record<"en" | "ms", { eyebrow: string; lines: string[]; intro: string; parts: Part[]; address: string; updated: string }> = {
  en: {
    eyebrow: `Privacy notice / last updated ${UPDATED.en}`,
    lines: ["How we look after", "your data."],
    intro:
      "What we collect when you use our website, why, who else handles it, how long we keep it, and how to see, correct or delete it.",
    address: "Write to us at",
    updated: `Last updated ${UPDATED.en}.`,
    parts: [
      {
        heading: "Who we are",
        paras: [
          "Imsuya Global is a web design and development studio in Petaling Jaya, Malaysia. This notice covers the personal data we collect through this website: the free website audit, the project brief on our contact page and the website assistant.",
        ],
      },
      {
        heading: "What we collect",
        points: [
          "For a free website audit: your name, email, phone number, business name and type, city and state, your website, any competitors' websites you add, and which consent boxes you ticked.",
          "Sent with it automatically: your IP address, a description of your browser (its user agent), the time, the page you came from and the campaign tags in its link, such as utm tags, or Meta's and Google's click ids if you came from an advert.",
          "For a project brief, from the contact page or the website assistant: your name, company, what you are interested in, your message, and the email or phone number you give us.",
          "About the websites themselves: to audit a website we visit its public pages, take screenshots and test its speed. That is about the website, not about you.",
        ],
      },
      {
        heading: "Why we use it",
        points: [
          "To run the audit you asked for and email you the report.",
          "To contact you about that audit or brief, by email (the report and up to 3 reminder emails about it) and by phone.",
          "To send you tips and offers, only if you ticked that box.",
          "To keep our forms safe: a bot check, limits on how often one connection or one email can send a request, and refusing temporary email addresses.",
          "To learn which of our adverts and pages bring people to us.",
        ],
      },
      {
        heading: "What you must give us",
        paras: [
          "The audit needs every field except the competitors, the state outside Malaysia and the tips-and-offers box. Without them we can't run the audit or send you the report. Tips and offers are your choice and never a condition of the audit.",
        ],
      },
      {
        heading: "Who else handles it",
        points: [
          "Cloudflare runs the audit, its database and file storage, and the bot check (Turnstile).",
          "Resend sends our emails and tells us whether each one was delivered, opened or clicked.",
          "Google PageSpeed Insights tests the speed of the websites. It receives only the website addresses, never your details.",
          "Vercel hosts this website.",
          "Our own team, in Malaysia and in India, follows up on requests.",
          "We don't sell your personal data or share it for anyone else's marketing.",
        ],
      },
      {
        heading: "Where it is kept",
        paras: [
          "Your details and your report are kept in Cloudflare's database, which runs in the Asia-Pacific region. Screenshots and report files are kept in Cloudflare's storage, which can copy them to its data centres in other countries so they load quickly. Resend processes our emails in the United States, and part of our team works from India. Where your data goes outside Malaysia, it goes only to these providers and to our team, each bound to protect it.",
        ],
      },
      {
        heading: "How long we keep it",
        points: [
          "If you don't become a client, we delete or anonymise your details and your report 12 months after your request.",
          "Screenshots and raw audit data are deleted after 90 days. A PDF copy of a report is kept for 7 days, and made again if you open its link later.",
          "If you become a client, we keep what we need while we work together, and afterwards for as long as the law requires.",
        ],
      },
      {
        heading: "Your rights and choices",
        points: [
          `You can ask to see the personal data we hold about you, have it corrected, withdraw your consent, or have it deleted. Email ${site.email} and we'll reply within 21 days.`,
          "You can stop tips and offers at any time, by replying to one of them or by emailing us.",
          "If you withdraw your consent for an audit, we stop contacting you about it.",
        ],
      },
      {
        heading: "Keeping it safe",
        paras: [
          "Your data travels encrypted (HTTPS) and is stored with providers who protect it. Only our team can see requests, and only after signing in. If a breach puts your data at risk, we'll tell you and the authorities as the law requires.",
        ],
      },
      {
        heading: "The laws we follow",
        paras: [
          "Malaysia's Personal Data Protection Act 2010, and for people in Kenya, Kenya's Data Protection Act 2019. If you're unhappy with how we handled your data, please tell us first. You can also complain to Malaysia's Personal Data Protection Commissioner, or in Kenya to the Office of the Data Protection Commissioner.",
        ],
      },
      {
        heading: "Cookies and your browser",
        paras: [
          "The site remembers your language choice, and the assistant keeps your conversation for the visit, in your own browser. The audit form keeps the campaign tags of the link you came in on for the visit, and reads Meta's advertising cookies (_fbc and _fbp) if they are already there. We don't set advertising cookies ourselves.",
        ],
      },
      {
        heading: "Changes",
        paras: ["If our practices change, we'll update this notice and its date."],
      },
    ],
  },
  ms: {
    eyebrow: `Notis privasi / kemas kini terakhir ${UPDATED.ms}`,
    lines: ["Cara kami menjaga", "data anda."],
    intro:
      "Apa yang kami kumpul apabila anda menggunakan laman web kami, mengapa, siapa lagi yang mengendalikannya, berapa lama kami menyimpannya, dan cara melihat, membetulkan atau memadamnya.",
    address: "Tulis kepada kami di",
    updated: `Kemas kini terakhir: ${UPDATED.ms}.`,
    parts: [
      {
        heading: "Siapa kami",
        paras: [
          "Imsuya Global ialah studio reka bentuk dan pembangunan laman web di Petaling Jaya, Malaysia. Notis ini meliputi data peribadi yang kami kumpul melalui laman web ini: audit laman web percuma, brief projek di halaman hubungi kami dan pembantu laman web.",
        ],
      },
      {
        heading: "Apa yang kami kumpul",
        points: [
          "Untuk audit laman web percuma: nama, e-mel, nombor telefon, nama dan jenis perniagaan, bandar dan negeri, laman web anda, laman web pesaing yang anda tambah, dan kotak persetujuan yang anda tandakan.",
          "Dihantar bersamanya secara automatik: alamat IP anda, keterangan pelayar anda (user agent), masa, halaman asal anda dan tag kempen dalam pautannya, seperti tag utm, atau ID klik Meta dan Google jika anda datang daripada iklan.",
          "Untuk brief projek, daripada halaman hubungi kami atau pembantu laman web: nama, syarikat, perkara yang anda minati, mesej anda, dan e-mel atau nombor telefon yang anda berikan.",
          "Tentang laman web itu sendiri: untuk mengaudit laman web, kami melawat halaman awamnya, mengambil tangkapan skrin dan menguji kelajuannya. Itu tentang laman web, bukan tentang anda.",
        ],
      },
      {
        heading: "Mengapa kami menggunakannya",
        points: [
          "Untuk menjalankan audit yang anda minta dan menghantar laporan kepada anda melalui e-mel.",
          "Untuk menghubungi anda tentang audit atau brief itu, melalui e-mel (laporan dan sehingga 3 e-mel peringatan mengenainya) dan telefon.",
          "Untuk menghantar tip dan tawaran, hanya jika anda menandakan kotak itu.",
          "Untuk memastikan borang kami selamat: semakan bot, had kekerapan satu sambungan atau satu e-mel boleh menghantar permintaan, dan menolak alamat e-mel sementara.",
          "Untuk mengetahui iklan dan halaman kami yang membawa orang kepada kami.",
        ],
      },
      {
        heading: "Apa yang mesti anda berikan",
        paras: [
          "Audit memerlukan setiap ruangan kecuali pesaing, negeri bagi negara selain Malaysia dan kotak tip dan tawaran. Tanpanya, kami tidak dapat menjalankan audit atau menghantar laporan kepada anda. Tip dan tawaran adalah pilihan anda dan tidak pernah menjadi syarat audit.",
        ],
      },
      {
        heading: "Siapa lagi yang mengendalikannya",
        points: [
          "Cloudflare menjalankan audit, pangkalan data dan storan failnya, serta semakan bot (Turnstile).",
          "Resend menghantar e-mel kami dan memberitahu kami sama ada setiap e-mel telah sampai, dibuka atau diklik.",
          "Google PageSpeed Insights menguji kelajuan laman web. Ia hanya menerima alamat laman web, bukan butiran anda.",
          "Vercel menempatkan laman web ini.",
          "Pasukan kami sendiri, di Malaysia dan di India, membuat susulan permintaan.",
          "Kami tidak menjual data peribadi anda atau berkongsinya untuk pemasaran pihak lain.",
        ],
      },
      {
        heading: "Di mana ia disimpan",
        paras: [
          "Butiran dan laporan anda disimpan dalam pangkalan data Cloudflare, yang beroperasi di rantau Asia Pasifik. Tangkapan skrin dan fail laporan disimpan dalam storan Cloudflare, yang boleh menyalinnya ke pusat data di negara lain supaya ia dimuatkan dengan pantas. Resend memproses e-mel kami di Amerika Syarikat, dan sebahagian pasukan kami bekerja dari India. Apabila data anda dibawa keluar dari Malaysia, ia hanya pergi kepada penyedia ini dan pasukan kami, yang masing-masing terikat untuk melindunginya.",
        ],
      },
      {
        heading: "Berapa lama kami menyimpannya",
        points: [
          "Jika anda tidak menjadi pelanggan, kami memadam butiran dan laporan anda, atau menjadikannya tanpa nama, 12 bulan selepas permintaan anda.",
          "Tangkapan skrin dan data audit mentah dipadam selepas 90 hari. Salinan PDF laporan disimpan selama 7 hari, dan dibuat semula jika anda membuka pautannya kemudian.",
          "Jika anda menjadi pelanggan, kami menyimpan apa yang diperlukan sepanjang kita bekerjasama, dan selepas itu selama yang dikehendaki undang-undang.",
        ],
      },
      {
        heading: "Hak dan pilihan anda",
        points: [
          `Anda boleh meminta untuk melihat data peribadi anda yang kami simpan, membetulkannya, menarik balik persetujuan anda, atau memadamnya. E-mel ${site.email} dan kami akan membalas dalam masa 21 hari.`,
          "Anda boleh menghentikan tip dan tawaran pada bila-bila masa, dengan membalas salah satu daripadanya atau dengan menghantar e-mel kepada kami.",
          "Jika anda menarik balik persetujuan untuk audit, kami berhenti menghubungi anda tentangnya.",
        ],
      },
      {
        heading: "Memastikan ia selamat",
        paras: [
          "Data anda dihantar secara tersulit (HTTPS) dan disimpan oleh penyedia yang melindunginya. Hanya pasukan kami boleh melihat permintaan, dan hanya selepas log masuk. Jika berlaku pelanggaran yang membahayakan data anda, kami akan memberitahu anda dan pihak berkuasa seperti yang dikehendaki undang-undang.",
        ],
      },
      {
        heading: "Undang-undang yang kami patuhi",
        paras: [
          "Akta Perlindungan Data Peribadi 2010 Malaysia, dan bagi orang di Kenya, Akta Perlindungan Data 2019 Kenya. Jika anda tidak berpuas hati dengan cara kami mengendalikan data anda, sila beritahu kami dahulu. Anda juga boleh membuat aduan kepada Pesuruhjaya Perlindungan Data Peribadi Malaysia, atau di Kenya kepada Pejabat Pesuruhjaya Perlindungan Data.",
        ],
      },
      {
        heading: "Kuki dan pelayar anda",
        paras: [
          "Laman ini mengingati pilihan bahasa anda, dan pembantu menyimpan perbualan anda sepanjang lawatan, dalam pelayar anda sendiri. Borang audit menyimpan tag kempen pautan yang anda gunakan sepanjang lawatan, dan membaca kuki pengiklanan Meta (_fbc dan _fbp) jika ia sudah ada. Kami sendiri tidak menetapkan kuki pengiklanan.",
        ],
      },
      {
        heading: "Perubahan",
        paras: ["Jika amalan kami berubah, kami akan mengemas kini notis ini dan tarikhnya."],
      },
    ],
  },
};

export function PrivacyBody() {
  const { lang } = useLang();
  const copy = COPY[lang];

  return (
    <>
      <PageHero eyebrow={copy.eyebrow} lines={copy.lines} intro={copy.intro} />

      <section className="bg-void px-6 pb-24 lg:px-12 lg:pb-32">
        <div className="relative z-10 mx-auto max-w-[1600px]">
          <div className="max-w-3xl">
            {copy.parts.map((part, i) => (
              <section key={part.heading} className="border-t border-paper/[0.08] py-10">
                <h2 className="text-display flex gap-5 text-2xl uppercase lg:text-3xl">
                  <span className="pt-1 font-mono text-xs font-normal tracking-normal text-coral">{String(i + 1).padStart(2, "0")}</span>
                  {part.heading}
                </h2>
                <div className="mt-6 flex flex-col gap-4 text-base leading-relaxed text-muted lg:pl-10">
                  {part.paras?.map((p) => <p key={p}>{p}</p>)}
                  {part.points && (
                    <ul className="flex flex-col gap-3">
                      {part.points.map((p) => (
                        <li key={p} className="flex gap-3">
                          <span aria-hidden className="mt-2.5 block size-1.5 shrink-0 bg-coral" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {i === 0 && (
                    <address className="not-italic font-mono text-xs leading-relaxed text-soft">
                      <span className="mb-1 block">{copy.address}</span>
                      {[site.name, ...office.lines].map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                      <a href={`mailto:${site.email}`} className="mt-1 block text-coral transition-opacity hover:opacity-70">
                        {site.email}
                      </a>
                    </address>
                  )}
                </div>
              </section>
            ))}
            <p className="border-t border-paper/[0.08] pt-8 font-mono text-xs text-soft">{copy.updated}</p>
          </div>
        </div>
      </section>
    </>
  );
}
