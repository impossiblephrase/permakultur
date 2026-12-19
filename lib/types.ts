export type Image = { url: string; alt: string; width?: number; height?: number } | null;

export type SiteSettings = {
  siteName: string;
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: Image;
  aboutTitle: string;
  aboutBody: string;
  email?: string;
  whatsapp?: string;
  instagram?: string;
  address?: string;
};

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
  source: "contentful" | "demo";
  builtAt: number;
};
