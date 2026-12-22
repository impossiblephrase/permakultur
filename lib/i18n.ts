/**
 * Multibahasa (Indonesia di "/", Inggris di "/en/").
 * Teks antarmuka ada di kamus di bawah. Isi konten (artikel, kegiatan, dst.)
 * datang dari Contentful per locale; lihat lib/content.ts.
 */
import type { Category, HomeSettings } from "./types";

export const LANGS = ["id", "en"] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = "id";
export const isLang = (v: unknown): v is Lang => v === "id" || v === "en";

/** "/artikel" → "/artikel" (id) atau "/en/artikel" (en). */
export function localePath(lang: Lang, path = "/"): string {
  const p = path.startsWith("/") ? path : `/${path}`;
  if (lang === "id") return p;
  return p === "/" ? "/en" : `/en${p}`;
}

/** Memisahkan awalan bahasa dari alamat halaman. */
export function parsePath(pathname: string): { lang: Lang; path: string } {
  if (pathname === "/en" || pathname.startsWith("/en/")) return { lang: "en", path: pathname.slice(3) || "/" };
  return { lang: "id", path: pathname || "/" };
}

export const otherLang = (l: Lang): Lang => (l === "id" ? "en" : "id");

const withSlash = (p: string) => (p.endsWith("/") ? p : `${p}/`);
/** Alamat relatif dengan garis miring penutup (situs memakai trailingSlash). */
export const pagePath = (lang: Lang, path = "/") => withSlash(localePath(lang, path));

/** Metadata hreflang: mesin pencari tahu padanan halaman di bahasa lain. */
export function alternates(lang: Lang, path = "/") {
  return {
    canonical: pagePath(lang, path),
    types: { "application/rss+xml": lang === "id" ? "/feed.xml" : "/en/feed.xml" },
    languages: { id: pagePath("id", path), en: pagePath("en", path), "x-default": pagePath("id", path) },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Kamus
// ─────────────────────────────────────────────────────────────────────────────
const id = {
  htmlLang: "id",
  ogLocale: "id_ID",
  dateLocale: "id-ID",
  skip: "Langsung ke isi",
  nav: { home: "Beranda", ethics: "Etika", academy: "Akademi", contact: "Kontak Kami", articles: "Artikel", events: "Kegiatan", about: "Tentang Kami", main: "Navigasi utama", mobile: "Navigasi seluler", open: "Buka menu", close: "Tutup menu" },
  langSwitch: { label: "Bahasa", to: "Ganti bahasa ke English" },
  footer: {
    explore: "Jelajahi",
    aboutAndPrinciples: "Tentang Kami & 12 Prinsip",
    contactCta: "Tulis pesan atau chat WhatsApp",
    contact: "Hubungi kami",
    homeAria: (name: string) => `${name}, ke beranda`,
    license: "Konten boleh disebarkan ulang dengan menyebut sumber.",
  },
  demo: { badge: "Mode demo · konten contoh", title: "Isi CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN untuk memakai konten asli" },
  category: { Desain: "Desain", Tanah: "Tanah", Air: "Air", Tanaman: "Tanaman", Komunitas: "Komunitas" } as Record<Category, string>,
  home: {
    learnEthics: "Pelajari Etika",
    seeAcademy: "Lihat Akademi",
    whatEyebrow: "Pengertian",
    indonesiaEyebrow: "Di Indonesia",
    profileEyebrow: "Profil guru",
    playVideo: "Putar video",
    videoSoon: "Video kebun akan tampil di sini",
    photoSoon: "Foto akan tampil di sini",
    ethicsCta: "Baca tiga etika dan 12 prinsip",
    latestEyebrow: "Artikel terbaru",
    latestTitle: "Catatan dari kebun",
    academyTitle: "Belajar langsung di kebun",
    academyText: "Kursus desain permakultur, lokakarya, dan kunjungan kebun. Terbuka untuk pemula.",
    academyCta: "Lihat program Akademi",
    start: "Mulai membaca",
    join: "Ikut kegiatan",
    allArticles: "Semua artikel",
    allEvents: "Semua kegiatan",
    aboutCta: "Kenali 12 prinsip permakultur",
    ethics: [
      { title: "Peduli bumi", text: "Merawat tanah, air, dan semua makhluk hidup yang menopang kita." },
      { title: "Peduli sesama", text: "Memastikan setiap orang punya akses pada pangan, ruang, dan pengetahuan." },
      { title: "Berbagi secukupnya", text: "Mengambil sesuai kebutuhan dan mengembalikan kelebihannya ke kebun dan komunitas." },
    ],
    defaults: {
      featuredEyebrow: "Bacaan pilihan",
      featuredTitle: "Belajar dari kebun, satu catatan setiap kali",
    },
  },
  articles: {
    eyebrow: "Artikel",
    title: "Catatan dari kebun",
    lead: "Panduan praktis tentang tanah, air, tanaman, desain lahan, dan cara membangun komunitas yang saling menumbuhkan.",
    all: "Semua",
    search: "Cari artikel",
    searchPlaceholder: "Cari artikel…",
    empty: "Tidak ada artikel yang cocok. Coba kata kunci lain.",
    minRead: (n: number) => `${n} menit baca`,
    back: "Semua artikel",
    by: "Ditulis oleh",
    more: "Bacaan lanjutan",
  },
  events: {
    eyebrow: "Kegiatan",
    title: "Lokakarya, kerja bakti, dan tukar benih",
    lead: "Belajar permakultur paling cepat adalah dengan ikut mengerjakannya. Semua kegiatan terbuka untuk pemula.",
    none: "Belum ada kegiatan terjadwal. Pantau terus halaman ini, ya.",
    pastTitle: "Kegiatan yang sudah lewat",
    register: "Daftar",
    held: "Sudah berlangsung",
    tz: "WIB",
  },
  ethics: {
    eyebrow: "Etika",
    title: "Tiga etika sebagai dasar semua keputusan",
    lead: "Setiap rancangan permakultur berangkat dari tiga etika ini. Dua belas prinsip di bawah membantu menerjemahkannya ke tindakan sehari-hari.",
  },
  about: {
    eyebrow: "Tentang Kami",
    principlesEyebrow: "Prinsip desain",
    principlesTitle: "12 prinsip permakultur",
    principlesLead: "Dirumuskan oleh David Holmgren, salah satu pencetus permakultur. Anggap ini sebagai kompas, bukan aturan baku.",
  },
  academy: {
    eyebrow: "Akademi",
    title: "Belajar permakultur langsung di kebun",
    lead: "Program pelatihan dari dasar sampai kursus desain lengkap. Semua dipandu langsung oleh guru dan diisi banyak praktik.",
    programsTitle: "Program",
    duration: "Durasi",
    register: "Daftar lewat WhatsApp",
    registerMsg: (p: string) => `Halo, saya ingin bertanya tentang program ${p}.`,
    none: "Program akan segera diumumkan.",
    scheduleEyebrow: "Jadwal",
    scheduleTitle: "Kegiatan yang akan datang",
    askTitle: "Belum yakin program mana yang cocok?",
    askText: "Ceritakan latar belakang dan kebutuhanmu, nanti kami bantu memilih.",
    ask: "Tanya lewat Kontak Kami",
  },
  contact: {
    eyebrow: "Kontak Kami",
    title: "Mari berbincang",
    lead: "Pertanyaan tentang program, kunjungan kebun, atau kerja sama? Tulis saja, kami balas secepatnya.",
    whatsapp: "WhatsApp",
    email: "Email",
    instagram: "Instagram",
    address: "Alamat",
    formTitle: "Kirim pesan",
    name: "Nama",
    message: "Pesan",
    namePh: "Nama kamu",
    messagePh: "Tulis pertanyaan atau pesanmu di sini…",
    send: "Kirim lewat WhatsApp",
    sendMail: "Kirim lewat email",
    note: "Tombol ini membuka WhatsApp atau aplikasi emailmu dengan pesan yang sudah terisi. Tidak ada data yang disimpan di situs ini.",
    greeting: (n: string) => `Halo, saya ${n}.`,
    noChannel: "Kontak belum diisi. Tambahkan email atau nomor WhatsApp di Pengaturan Situs (Contentful).",
  },
  notFound: {
    title: "Halaman ini belum tumbuh",
    text: "Mungkin bijinya belum ditanam, atau sudah dipindah ke bedengan lain.",
    home: "Kembali ke beranda",
  },
  blocks: { openImage: "Buka gambar" },
  hero: {
    rain: "Hujan",
    design: "Lihat rancangan",
    play: "Putar pergantian waktu",
    pause: "Jeda pergantian waktu",
    timeLabel: "Waktu dalam sehari",
    hintPlay: "Ketuk tanah untuk menanam. Geser waktu untuk mengamati.",
    hintZones: "0 rumah · 1 kebun dapur · 2 pohon buah dan semak",
    aria: "Ilustrasi lanskap permakultur: rumah, kolam, pohon, dan kebun yang berganti dari pagi ke malam. Ketuk tanah untuk menanam.",
    sunPath: "Lintasan matahari",
    water: "Air mengalir ke kolam",
    windbreak: "Penahan angin",
    time: (p: string, t: string) => `${p}, pukul ${t}`,
    phases: { night: "Dini hari", fajr: "Subuh", morning: "Pagi", noon: "Siang", afternoon: "Sore", maghrib: "Magrib", evening: "Malam" },
  },
};

export type Dict = typeof id;

const en: Dict = {
  htmlLang: "en",
  ogLocale: "en_US",
  dateLocale: "en-GB",
  skip: "Skip to content",
  nav: { home: "Home", ethics: "Ethics", academy: "Academy", contact: "Contact Us", articles: "Articles", events: "Events", about: "About Us", main: "Main navigation", mobile: "Mobile navigation", open: "Open menu", close: "Close menu" },
  langSwitch: { label: "Language", to: "Ganti bahasa ke Indonesia" },
  footer: {
    explore: "Explore",
    aboutAndPrinciples: "About Us & 12 Principles",
    contactCta: "Send a message or chat on WhatsApp",
    contact: "Contact us",
    homeAria: (name: string) => `${name}, back to home`,
    license: "Content may be shared again with attribution.",
  },
  demo: { badge: "Demo mode · sample content", title: "Set CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN to use real content" },
  category: { Desain: "Design", Tanah: "Soil", Air: "Water", Tanaman: "Plants", Komunitas: "Community" },
  home: {
    learnEthics: "Learn the Ethics",
    seeAcademy: "See the Academy",
    whatEyebrow: "The idea",
    indonesiaEyebrow: "In Indonesia",
    profileEyebrow: "Meet the teacher",
    playVideo: "Play video",
    videoSoon: "The garden video will appear here",
    photoSoon: "A photo will appear here",
    ethicsCta: "Read the three ethics and 12 principles",
    latestEyebrow: "Latest articles",
    latestTitle: "Notes from the garden",
    academyTitle: "Learn in the garden itself",
    academyText: "Permaculture design courses, workshops, and garden visits. Open to beginners.",
    academyCta: "See the Academy programs",
    start: "Start reading",
    join: "Join an event",
    allArticles: "All articles",
    allEvents: "All events",
    aboutCta: "Explore the 12 permaculture principles",
    ethics: [
      { title: "Care for the earth", text: "Looking after the soil, water, and all the living things that sustain us." },
      { title: "Care for people", text: "Making sure everyone has access to food, space, and knowledge." },
      { title: "Share fairly", text: "Taking only what we need and returning the surplus to the garden and the community." },
    ],
    defaults: {
      featuredEyebrow: "Featured reading",
      featuredTitle: "Learning from the garden, one note at a time",
    },
  },
  articles: {
    eyebrow: "Articles",
    title: "Notes from the garden",
    lead: "Practical guides on soil, water, plants, land design, and building communities that help each other grow.",
    all: "All",
    search: "Search articles",
    searchPlaceholder: "Search articles…",
    empty: "No matching articles. Try another keyword.",
    minRead: (n: number) => `${n} min read`,
    back: "All articles",
    by: "Written by",
    more: "Keep reading",
  },
  events: {
    eyebrow: "Events",
    title: "Workshops, work days, and seed swaps",
    lead: "The fastest way to learn permaculture is to take part in it. Every event is open to beginners.",
    none: "No events are scheduled yet. Keep an eye on this page.",
    pastTitle: "Past events",
    register: "Register",
    held: "Already held",
    tz: "WIB (UTC+7)",
  },
  ethics: {
    eyebrow: "Ethics",
    title: "Three ethics behind every decision",
    lead: "Every permaculture design starts from these three ethics. The twelve principles below help turn them into everyday action.",
  },
  about: {
    eyebrow: "About Us",
    principlesEyebrow: "Design principles",
    principlesTitle: "12 permaculture principles",
    principlesLead: "Formulated by David Holmgren, one of the co-originators of permaculture. Think of them as a compass, not a rulebook.",
  },
  academy: {
    eyebrow: "Academy",
    title: "Learn permaculture in the garden itself",
    lead: "Training programs from the basics to a full design course. All taught in person by the teacher, with plenty of hands-on practice.",
    programsTitle: "Programs",
    duration: "Duration",
    register: "Register via WhatsApp",
    registerMsg: (p: string) => `Hello, I would like to ask about the ${p} program.`,
    none: "Programs will be announced soon.",
    scheduleEyebrow: "Schedule",
    scheduleTitle: "Upcoming events",
    askTitle: "Not sure which program suits you?",
    askText: "Tell us about your background and needs, and we'll help you choose.",
    ask: "Ask through Contact Us",
  },
  contact: {
    eyebrow: "Contact Us",
    title: "Let's talk",
    lead: "Questions about a program, a garden visit, or working together? Just write, and we'll reply as soon as we can.",
    whatsapp: "WhatsApp",
    email: "Email",
    instagram: "Instagram",
    address: "Address",
    formTitle: "Send a message",
    name: "Name",
    message: "Message",
    namePh: "Your name",
    messagePh: "Write your question or message here…",
    send: "Send via WhatsApp",
    sendMail: "Send via email",
    note: "These buttons open WhatsApp or your email app with the message already filled in. Nothing is stored on this site.",
    greeting: (n: string) => `Hello, I'm ${n}.`,
    noChannel: "No contact details yet. Add an email or WhatsApp number in Site Settings (Contentful).",
  },
  notFound: {
    title: "This page hasn't sprouted yet",
    text: "Maybe the seed hasn't been planted, or it has moved to another bed.",
    home: "Back to home",
  },
  blocks: { openImage: "Open image" },
  hero: {
    rain: "Rain",
    design: "Show the design",
    play: "Play the passing of time",
    pause: "Pause the passing of time",
    timeLabel: "Time of day",
    hintPlay: "Tap the ground to plant. Drag the time to observe.",
    hintZones: "0 house · 1 kitchen garden · 2 fruit trees and shrubs",
    aria: "Illustration of a permaculture landscape: a house, pond, trees, and garden changing from morning to night. Tap the ground to plant.",
    sunPath: "Sun path",
    water: "Water flows to the pond",
    windbreak: "Windbreak",
    time: (p: string, t: string) => `${p}, ${t}`,
    phases: { night: "Small hours", fajr: "Dawn", morning: "Morning", noon: "Midday", afternoon: "Afternoon", maghrib: "Sunset", evening: "Night" },
  },
};

const DICTS: Record<Lang, Dict> = { id, en };
export const dict = (lang: Lang): Dict => DICTS[lang];

export function homeDefaults(lang: Lang): HomeSettings {
  const d = DICTS[lang].home.defaults;
  return { showFeatured: true, featuredEyebrow: d.featuredEyebrow, featuredTitle: d.featuredTitle };
}
