export type Image = { url: string; alt: string; width?: number; height?: number } | null;

export type SiteSettings = {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: Image;
  aboutTitle: string;
  aboutBody: string;
  /** "Permakultur di Indonesia" + foto kebun (beranda) */
  indonesiaTitle: string;
  indonesiaBody: string;
  gardenPhoto?: Image;
  gardenCaption?: string;
  /** Profil guru (beranda) */
  profileName: string;
  profileRole: string;
  profileBody: string;
  profilePhoto?: Image;
  /** Tautan video YouTube (kebun). Kosong = kotak video tidak tampil. */
  videoUrl?: string;
  videoTitle?: string;
  email?: string;
  whatsapp?: string;
  instagram?: string;
  address?: string;
  /** Pengaturan bagian beranda. Kosong = pakai bawaan (tampil, judul bawaan). */
  home?: HomeSettings;
};

export type HomeSettings = {
  showEthics: boolean;
  showFeatured: boolean;
  featuredEyebrow: string;
  featuredTitle: string;
  showFoodForest: boolean;
  foodForestEyebrow: string;
  foodForestTitle: string;
  showThisMonth: boolean;
  showEvents: boolean;
  eventsEyebrow: string;
  eventsTitle: string;
  showAbout: boolean;
};

/** Blok penyusun halaman bebas (page builder). */
export type Block =
  | { type: "text"; heading?: string; body: string }
  | { type: "image"; image: Image; caption?: string }
  | { type: "gallery"; heading?: string; images: NonNullable<Image>[] }
  | { type: "callout"; heading: string; body?: string; buttonLabel?: string; buttonUrl?: string };

export type Page = {
  title: string;
  slug: string;
  intro?: string;
  coverImage?: Image;
  body?: string; // markdown
  blocks: Block[];
  showInMenu: boolean;
  menuOrder: number;
};

/** Slug yang sudah dipakai halaman bawaan; halaman bebas tidak boleh memakainya. */
export const RESERVED_SLUGS = ["artikel", "tanaman", "kegiatan", "tentang", "etika", "akademi", "kontak", "feed.xml", "sitemap.xml", "icon.svg", "_next", "_not-found", "404", "demo", "en", "global-not-found"];

export const CATEGORIES = ["Desain", "Tanah", "Air", "Tanaman", "Komunitas"] as const;
export type Category = (typeof CATEGORIES)[number];

export type Article = {
  title: string;
  slug: string;
  category: Category;
  author: string;
  publishDate: string; // YYYY-MM-DD
  featured: boolean;
  excerpt: string;
  body: string; // markdown
  coverImage?: Image;
};

export type Program = {
  title: string;
  slug: string;
  summary: string;
  duration: string;
  body?: string; // markdown
  registrationUrl?: string;
  order: number;
};

export type Event = {
  title: string;
  slug: string;
  date: string; // ISO
  location: string;
  summary: string;
  registrationUrl?: string;
  coverImage?: Image;
};

export const LAYERS = [
  "Kanopi",
  "Sub-kanopi",
  "Semak",
  "Herba",
  "Penutup tanah",
  "Umbi",
  "Rambat",
] as const;
export type Layer = (typeof LAYERS)[number];

export const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
] as const;
export type Month = (typeof MONTHS)[number];

export type Plant = {
  name: string;
  latinName: string;
  layer: Layer;
  functions: string[];
  plantingMonths: Month[];
  description: string;
  image?: Image;
};

export type Principle = { number: number; title: string; summary: string };

export type SiteContent = {
  settings: SiteSettings;
  articles: Article[];
  events: Event[];
  plants: Plant[];
  principles: Principle[];
  programs: Program[];
  pages: Page[];
  source: "contentful" | "demo";
  builtAt: number;
};
