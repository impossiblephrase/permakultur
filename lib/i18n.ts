/**
 * Multibahasa (Indonesia di "/", Inggris di "/en/").
 * Teks antarmuka ada di kamus di bawah. Isi konten (artikel, kegiatan, dst.)
 * datang dari Contentful per locale; lihat lib/content.ts.
 */
import type { Category, HomeSettings, Layer } from "./types";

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
  nav: { articles: "Artikel", plants: "Pustaka Tanaman", events: "Kegiatan", about: "Tentang Kami", main: "Navigasi utama", mobile: "Navigasi seluler", open: "Buka menu", close: "Tutup menu" },
  langSwitch: { label: "Bahasa", to: "Ganti bahasa ke English" },
  footer: {
    explore: "Jelajahi",
    aboutAndPrinciples: "Tentang Kami & 12 Prinsip",
    contact: "Hubungi kami",
    homeAria: (name: string) => `${name}, ke beranda`,
    license: "Konten boleh disebarkan ulang dengan menyebut sumber.",
  },
  demo: { badge: "Mode demo · konten contoh", title: "Isi CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN untuk memakai konten asli" },
  category: { Desain: "Desain", Tanah: "Tanah", Air: "Air", Tanaman: "Tanaman", Komunitas: "Komunitas" } as Record<Category, string>,
  layer: { Kanopi: "Kanopi", "Sub-kanopi": "Sub-kanopi", Semak: "Semak", Herba: "Herba", "Penutup tanah": "Penutup tanah", Umbi: "Umbi", Rambat: "Rambat" } as Record<Layer, string>,
  months: ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"],
  home: {
    start: "Mulai membaca",
    join: "Ikut kegiatan",
    plantsInLibrary: "tanaman di pustaka",
    allArticles: "Semua artikel",
    allEvents: "Semua kegiatan",
    foodForestIntro: "Arahkan kursor atau ketuk tiap bagian ilustrasi untuk melihat lapisannya dan tanaman yang cocok mengisinya.",
    aboutCta: "Kenali 12 prinsip permakultur",
    ethics: [
      { title: "Peduli bumi", text: "Merawat tanah, air, dan semua makhluk hidup yang menopang kita." },
      { title: "Peduli sesama", text: "Memastikan setiap orang punya akses pada pangan, ruang, dan pengetahuan." },
      { title: "Berbagi secukupnya", text: "Mengambil sesuai kebutuhan dan mengembalikan kelebihannya ke kebun dan komunitas." },
    ],
    defaults: {
      featuredEyebrow: "Bacaan pilihan",
      featuredTitle: "Belajar dari kebun, satu catatan setiap kali",
      foodForestEyebrow: "Jelajahi",
      foodForestTitle: "Hutan pangan tujuh lapis",
      eventsEyebrow: "Kegiatan",
      eventsTitle: "Belajar dengan tangan kotor",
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
  plants: {
    eyebrow: "Pustaka tanaman",
    title: "Siapa mengisi lapis yang mana",
    lead: "Daftar tanaman yang cocok untuk kebun permakultur tropis, lengkap dengan lapis hutan pangan, fungsinya di kebun, dan bulan tanam yang disarankan.",
    searchLabel: "Cari tanaman",
    searchPlaceholder: "Cari nama atau fungsi…",
    layerLabel: "Lapis",
    allLayers: "Semua lapis",
    monthLabel: "Bulan tanam",
    allMonths: "Semua bulan tanam",
    thisMonthTag: "bulan ini",
    count: (n: number) => `${n} tanaman`,
    countOf: (n: number, total: number) => ({ n, rest: `dari ${total} tanaman` }),
    clear: "Hapus filter",
    legend: (m: string) => `Bingkai emas = bulan ini (${m})`,
    emptyTitle: "Belum ada tanaman yang cocok",
    emptyText: "Coba kata kunci lain atau longgarkan filternya.",
    timeToPlant: "Waktunya tanam",
    planting: "Bulan tanam",
    noData: "Belum ada data",
    allYear: "Sepanjang tahun",
    plantingAria: (m: string) => `Bulan tanam: ${m}`,
    thisMonthTitle: (m: string) => `${m} (bulan ini)`,
  },
  thisMonth: {
    season: (m: string, rainy: boolean) => `${m} · musim ${rainy ? "hujan" : "kemarau"}`,
    title: "Yang bisa ditanam bulan ini",
    rainy: "Tanah sedang lembap. Saat yang tepat untuk menanam pohon, stek, dan tanaman yang butuh banyak air di awal pertumbuhan.",
    dry: "Hujan mulai jarang. Pilih tanaman tahan kering, tutup tanah dengan mulsa tebal, dan siapkan rorak sebelum hujan kembali.",
    none: "Belum ada data tanaman untuk bulan ini.",
  },
  forest: {
    aria: "Ilustrasi hutan pangan tujuh lapis",
    pick: "Pilih lapis",
    layerAria: (l: string) => `Lapis ${l}`,
    header: (n: number, h: string) => `Lapis ${n} · ${h}`,
    empty: "Belum ada tanaman untuk lapis ini di pustaka.",
    link: "Lihat di pustaka tanaman",
    info: {
      Kanopi: { height: "> 10 m", text: "Pohon tertinggi yang menangkap sinar matahari paling banyak dan menaungi lapisan di bawahnya." },
      "Sub-kanopi": { height: "3–10 m", text: "Pohon buah berukuran sedang yang tumbuh nyaman di bawah kanopi atau di celahnya." },
      Semak: { height: "1–3 m", text: "Perdu dan semak yang bisa dipangkas rutin, sering kali sumber sayur daun harian." },
      Herba: { height: "< 1 m", text: "Bumbu dapur, tanaman obat, dan bunga penarik serangga baik." },
      "Penutup tanah": { height: "merambat di tanah", text: "Selimut hidup yang menahan air, menekan gulma, dan melindungi tanah dari terik." },
      Umbi: { height: "di dalam tanah", text: "Tanaman yang menyimpan pangan di akar dan rimpang, sekaligus menggemburkan tanah." },
      Rambat: { height: "memanjat", text: "Memanfaatkan ruang vertikal dengan memanjat pohon, pagar, atau para-para." },
    } as Record<Layer, { height: string; text: string }>,
  },
  about: {
    eyebrow: "Tentang Kami",
    principlesEyebrow: "Prinsip desain",
    principlesTitle: "12 prinsip permakultur",
    principlesLead: "Dirumuskan oleh David Holmgren, salah satu pencetus permakultur. Anggap ini sebagai kompas, bukan aturan baku.",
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
  nav: { articles: "Articles", plants: "Plant Library", events: "Events", about: "About Us", main: "Main navigation", mobile: "Mobile navigation", open: "Open menu", close: "Close menu" },
  langSwitch: { label: "Language", to: "Ganti bahasa ke Indonesia" },
  footer: {
    explore: "Explore",
    aboutAndPrinciples: "About Us & 12 Principles",
    contact: "Contact us",
    homeAria: (name: string) => `${name}, back to home`,
    license: "Content may be shared again with attribution.",
  },
  demo: { badge: "Demo mode · sample content", title: "Set CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN to use real content" },
  category: { Desain: "Design", Tanah: "Soil", Air: "Water", Tanaman: "Plants", Komunitas: "Community" },
  layer: { Kanopi: "Canopy", "Sub-kanopi": "Sub-canopy", Semak: "Shrub", Herba: "Herb", "Penutup tanah": "Ground cover", Umbi: "Root crops", Rambat: "Climber" },
  months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  home: {
    start: "Start reading",
    join: "Join an event",
    plantsInLibrary: "plants in the library",
    allArticles: "All articles",
    allEvents: "All events",
    foodForestIntro: "Hover or tap each part of the illustration to see its layer and the plants that suit it.",
    aboutCta: "Explore the 12 permaculture principles",
    ethics: [
      { title: "Care for the earth", text: "Looking after the soil, water, and all the living things that sustain us." },
      { title: "Care for people", text: "Making sure everyone has access to food, space, and knowledge." },
      { title: "Share fairly", text: "Taking only what we need and returning the surplus to the garden and the community." },
    ],
    defaults: {
      featuredEyebrow: "Featured reading",
      featuredTitle: "Learning from the garden, one note at a time",
      foodForestEyebrow: "Explore",
      foodForestTitle: "A seven-layer food forest",
      eventsEyebrow: "Events",
      eventsTitle: "Learning with dirty hands",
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
  plants: {
    eyebrow: "Plant library",
    title: "Who fills which layer",
    lead: "Plants that suit a tropical permaculture garden, with their food forest layer, what they do in the garden, and the recommended planting months.",
    searchLabel: "Search plants",
    searchPlaceholder: "Search by name or function…",
    layerLabel: "Layer",
    allLayers: "All layers",
    monthLabel: "Planting month",
    allMonths: "All planting months",
    thisMonthTag: "this month",
    count: (n: number) => `${n} plants`,
    countOf: (n: number, total: number) => ({ n, rest: `of ${total} plants` }),
    clear: "Clear filters",
    legend: (m: string) => `Gold outline = this month (${m})`,
    emptyTitle: "No matching plants yet",
    emptyText: "Try another keyword or loosen the filters.",
    timeToPlant: "Time to plant",
    planting: "Planting months",
    noData: "No data yet",
    allYear: "All year round",
    plantingAria: (m: string) => `Planting months: ${m}`,
    thisMonthTitle: (m: string) => `${m} (this month)`,
  },
  thisMonth: {
    season: (m: string, rainy: boolean) => `${m} · ${rainy ? "rainy" : "dry"} season`,
    title: "What to plant this month",
    rainy: "The soil is moist. A good time to plant trees, cuttings, and plants that need plenty of water early on.",
    dry: "Rain is getting rare. Choose drought-tolerant plants, cover the soil with thick mulch, and dig swales before the rains return.",
    none: "No plant data for this month yet.",
  },
  forest: {
    aria: "Illustration of a seven-layer food forest",
    pick: "Choose a layer",
    layerAria: (l: string) => `${l} layer`,
    header: (n: number, h: string) => `Layer ${n} · ${h}`,
    empty: "No plants for this layer in the library yet.",
    link: "See it in the plant library",
    info: {
      Kanopi: { height: "> 10 m", text: "The tallest trees. They catch the most sunlight and shade the layers beneath." },
      "Sub-kanopi": { height: "3–10 m", text: "Medium-sized fruit trees that grow comfortably under the canopy or in its gaps." },
      Semak: { height: "1–3 m", text: "Shrubs that can be pruned regularly, often a source of daily leafy greens." },
      Herba: { height: "< 1 m", text: "Kitchen herbs, medicinal plants, and flowers that attract beneficial insects." },
      "Penutup tanah": { height: "creeping on the ground", text: "A living blanket that holds water, suppresses weeds, and shields the soil from harsh sun." },
      Umbi: { height: "underground", text: "Plants that store food in roots and rhizomes while loosening the soil." },
      Rambat: { height: "climbing", text: "Make use of vertical space by climbing trees, fences, or trellises." },
    },
  },
  about: {
    eyebrow: "About Us",
    principlesEyebrow: "Design principles",
    principlesTitle: "12 permaculture principles",
    principlesLead: "Formulated by David Holmgren, one of the co-originators of permaculture. Think of them as a compass, not a rulebook.",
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
  return {
    showEthics: true,
    showFeatured: true,
    featuredEyebrow: d.featuredEyebrow,
    featuredTitle: d.featuredTitle,
    showFoodForest: true,
    foodForestEyebrow: d.foodForestEyebrow,
    foodForestTitle: d.foodForestTitle,
    showThisMonth: true,
    showEvents: true,
    eventsEyebrow: d.eventsEyebrow,
    eventsTitle: d.eventsTitle,
    showAbout: true,
  };
}
