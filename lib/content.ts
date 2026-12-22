/**
 * Sumber konten situs.
 * ─────────────────────────────────────────────────────────────────────────────
 * Semua data diambil SAAT BUILD (bukan saat pengunjung membuka halaman), lalu
 * dibekukan menjadi HTML statis. Setiap kali konten di Contentful dipublikasikan,
 * webhook Contentful memicu build ulang di Cloudflare Pages (lihat README).
 *
 * Kalau CONTENTFUL_SPACE_ID / CONTENTFUL_ACCESS_TOKEN belum diisi, situs memakai
 * konten demo dari content/demo.json supaya tetap bisa dijalankan & dipamerkan.
 * Jalankan `npm run seed` untuk memindahkan konten demo itu ke Contentful.
 * ─────────────────────────────────────────────────────────────────────────────
 */
import demoId from "@/content/demo.json";
import demoEn from "@/content/demo.en.json";
import { type Lang, homeDefaults } from "./i18n";
import type {
  Article, Block, Category, Event, HeadKey, HomeSettings, Image, Page, PageHead, Principle, Program, SiteContent, SiteSettings,
} from "./types";
import { RESERVED_SLUGS } from "./types";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const ENV = process.env.CONTENTFUL_ENVIRONMENT ?? "master";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Entry = { sys: { id: string }; fields: Record<string, any> };
type Collection = { items: Entry[]; includes?: { Asset?: any[]; Entry?: Entry[] } };
type LinkedEntry = Entry & { sys: { id: string; contentType?: { sys: { id: string } } } };

/** Kode locale Contentful untuk tiap bahasa situs. Bahasa Indonesia = locale utama (tanpa parameter). */
const localeCache = new Map<Lang, Promise<string | null>>();
function contentfulLocale(lang: Lang): Promise<string | null> {
  if (lang === "id") return Promise.resolve(null);
  if (!localeCache.has(lang)) localeCache.set(lang, discoverLocale());
  return localeCache.get(lang)!;
}

/** Mencari locale Inggris (bukan locale utama) di space. Tidak ada = null → konten utama dipakai apa adanya. */
async function discoverLocale(): Promise<string | null> {
  if (!SPACE || !TOKEN) return null;
  const res = await fetch(`https://cdn.contentful.com/spaces/${SPACE}/environments/${ENV}/locales`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    cache: "force-cache",
  });
  if (!res.ok) throw new Error(`Contentful locales: ${res.status} ${await res.text()}`);
  const items: { code: string; default: boolean }[] = (await res.json()).items ?? [];
  const en = items.find((l) => !l.default && (l.code === "en" || l.code.startsWith("en-")));
  return en?.code ?? null;
}

async function fetchType(contentType: string, query = "", locale: string | null = null): Promise<Collection | null> {
  if (!SPACE || !TOKEN) return null;
  const url =
    `https://cdn.contentful.com/spaces/${SPACE}/environments/${ENV}/entries` +
    `?content_type=${contentType}&include=2${query.includes("limit=") ? "" : "&limit=1000"}${query}` +
    (locale ? `&locale=${encodeURIComponent(locale)}` : "");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${TOKEN}` },
    cache: "force-cache",
  });
  if (!res.ok) {
    // Gagal keras saat build: lebih baik build gagal daripada situs tayang tanpa konten.
    throw new Error(`Contentful ${contentType}: ${res.status} ${await res.text()}`);
  }
  return res.json();
}

function resolveImage(link: any, col: Collection): Image {
  const id = link?.sys?.id;
  if (!id) return null;
  const asset = col.includes?.Asset?.find((a: any) => a.sys.id === id);
  const file = asset?.fields?.file;
  if (!file?.url) return null;
  return {
    url: `https:${file.url}`,
    alt: asset.fields.description || asset.fields.title || "",
    width: file.details?.image?.width,
    height: file.details?.image?.height,
  };
}

const mapArticle = (e: Entry, col: Collection): Article => ({
  title: e.fields.title ?? "",
  slug: e.fields.slug ?? e.sys.id,
  category: (e.fields.category ?? "Desain") as Category,
  author: e.fields.author ?? "",
  publishDate: (e.fields.publishDate ?? "").slice(0, 10),
  featured: Boolean(e.fields.featured),
  excerpt: e.fields.excerpt ?? "",
  body: e.fields.body ?? "",
  coverImage: resolveImage(e.fields.coverImage, col),
});

const mapEvent = (e: Entry, col: Collection): Event => ({
  title: e.fields.title ?? "",
  slug: e.fields.slug ?? e.sys.id,
  date: e.fields.date ?? "",
  location: e.fields.location ?? "",
  summary: e.fields.summary ?? "",
  registrationUrl: e.fields.registrationUrl ?? "",
  coverImage: resolveImage(e.fields.coverImage, col),
});

const mapProgram = (e: Entry): Program => ({
  title: e.fields.title ?? "",
  slug: e.fields.slug ?? e.sys.id,
  summary: e.fields.summary ?? "",
  duration: e.fields.duration ?? "",
  body: e.fields.body ?? "",
  registrationUrl: e.fields.registrationUrl ?? "",
  order: e.fields.order ?? 0,
});

const mapPrinciple = (e: Entry): Principle => ({
  number: e.fields.number ?? 0,
  title: e.fields.title ?? "",
  summary: e.fields.summary ?? "",
});

const HEAD_KEYS: Record<string, HeadKey> = { "Adab Bumi": "etika", "Etika": "etika", "12 Prinsip": "prinsip", "Artikel": "artikel", "Akademi": "akademi", "Jadwal Kegiatan": "jadwal", "Kontak Kami": "kontak" };

const demoHeads = (lang: Lang) =>
  Object.fromEntries((demoFor(lang).heads as { key: string; eyebrow: string; title: string; lead: string }[]).map((h) => [h.key, { eyebrow: h.eyebrow, title: h.title, lead: h.lead }])) as Record<HeadKey, PageHead>;

/** Label, judul, dan pengantar tiap halaman. Kolom yang dikosongkan memakai teks bawaan; jenis konten ini baru ada setelah `npm run seed`. */
function mapHeads(col: Collection | null, lang: Lang): Record<HeadKey, PageHead> {
  const base = demoHeads(lang);
  if (!col) return base;
  const out = { ...base };
  for (const e of col.items) {
    const key = HEAD_KEYS[String(e.fields.pageKey ?? "")];
    if (!key) continue;
    out[key] = { eyebrow: str(e.fields.eyebrow, base[key].eyebrow), title: str(e.fields.title, base[key].title), lead: str(e.fields.lead, base[key].lead) };
  }
  return out;
}

const str = (v: unknown, fb = "") => (typeof v === "string" && v.trim() ? v : fb);

function mapHome(f: Record<string, any>, lang: Lang): HomeSettings {
  const d = homeDefaults(lang);
  return {
    showFeatured: f.homeShowFeatured !== false, // kosong = tampil
    featuredEyebrow: str(f.homeFeaturedEyebrow, d.featuredEyebrow),
    featuredTitle: str(f.homeFeaturedTitle, d.featuredTitle),
  };
}

// Teks utama yang kosong memakai teks demo agar tata letak tidak rusak;
// kontak yang dikosongkan benar-benar disembunyikan (tidak diganti kontak demo).
const mapSettings = (e: Entry, col: Collection, lang: Lang): SiteSettings => {
  const f = e.fields, d = demoFor(lang).settings as SiteSettings;
  return {
    siteName: str(f.siteName, d.siteName),
    tagline: str(f.tagline, d.tagline),
    heroTitle: str(f.heroTitle, d.heroTitle),
    heroEyebrow: str(f.heroEyebrow, d.heroEyebrow),
    // Kosong = tampil. Hanya pilihan "No" yang menyembunyikan.
    showCmsHints: f.showCmsHints !== false,
    heroShowEyebrow: f.heroShowEyebrow !== false,
    heroShowTitle: f.heroShowTitle !== false,
    heroShowSubtitle: f.heroShowSubtitle !== false,
    heroShowButton1: f.heroShowButton1 !== false,
    heroShowButton2: f.heroShowButton2 !== false,
    heroButton1Label: str(f.heroButton1Label, d.heroButton1Label),
    heroButton1Url: str(f.heroButton1Url, d.heroButton1Url),
    heroButton1Custom: str(f.heroButton1Custom),
    heroButton2Label: str(f.heroButton2Label, d.heroButton2Label),
    heroButton2Url: str(f.heroButton2Url, d.heroButton2Url),
    heroButton2Custom: str(f.heroButton2Custom),
    heroSubtitle: str(f.heroSubtitle, d.heroSubtitle),
    heroImage: resolveImage(f.heroImage, col),
    aboutTitle: str(f.aboutTitle, d.aboutTitle),
    aboutBody: str(f.aboutBody, d.aboutBody),
    aboutButton: str(f.aboutButton, d.aboutButton),
    whatEyebrow: str(f.whatEyebrow, d.whatEyebrow),
    indonesiaEyebrow: str(f.indonesiaEyebrow, d.indonesiaEyebrow),
    profileEyebrow: str(f.profileEyebrow, d.profileEyebrow),
    indonesiaTitle: str(f.indonesiaTitle, d.indonesiaTitle),
    indonesiaBody: str(f.indonesiaBody, d.indonesiaBody),
    gardenPhoto: resolveImage(f.gardenPhoto, col),
    gardenCaption: str(f.gardenCaption, d.gardenCaption),
    profileName: str(f.profileName, d.profileName),
    profileRole: str(f.profileRole, d.profileRole),
    profileBody: str(f.profileBody, d.profileBody),
    profilePhoto: resolveImage(f.profilePhoto, col),
    // Video: kosong di Contentful = kotak video disembunyikan (tidak diganti video demo)
    videoUrl: str(f.videoUrl),
    videoTitle: str(f.videoTitle, d.videoTitle),
    email: str(f.email),
    whatsapp: str(f.whatsapp),
    instagram: str(f.instagram),
    address: str(f.address),
    home: mapHome(f, lang),
  };
};

function mapBlock(link: any, col: Collection): Block | null {
  const e = col.includes?.Entry?.find((x) => x.sys.id === link?.sys?.id) as LinkedEntry | undefined;
  if (!e) return null; // blok belum di-Publish
  const f = e.fields;
  switch (e.sys.contentType?.sys.id) {
    case "blockText":
      return { type: "text", heading: str(f.heading), body: str(f.body) };
    case "blockImage": {
      const image = resolveImage(f.image, col);
      return image ? { type: "image", image, caption: str(f.caption) } : null;
    }
    case "blockGallery": {
      const images = (f.images ?? []).map((l: any) => resolveImage(l, col)).filter(Boolean);
      return images.length ? { type: "gallery", heading: str(f.heading), images } : null;
    }
    case "blockCallout":
      return { type: "callout", heading: str(f.heading), body: str(f.body), buttonLabel: str(f.buttonLabel), buttonUrl: str(f.buttonUrl) };
    default:
      return null;
  }
}

const mapPage = (e: Entry, col: Collection): Page => ({
  title: str(e.fields.title),
  slug: str(e.fields.slug, e.sys.id),
  intro: str(e.fields.intro),
  coverImage: resolveImage(e.fields.coverImage, col),
  body: str(e.fields.body),
  blocks: (e.fields.blocks ?? []).map((l: any) => mapBlock(l, col)).filter(Boolean) as Block[],
  showInMenu: Boolean(e.fields.showInMenu),
  menuOrder: typeof e.fields.menuOrder === "number" ? e.fields.menuOrder : 100,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

const demoFor = (lang: Lang) => (lang === "en" ? demoEn : demoId);

const cache = new Map<Lang, Promise<SiteContent>>();

/** Ambil seluruh konten situs dalam satu bahasa (di-cache sekali per build). */
export function getContent(lang: Lang = "id"): Promise<SiteContent> {
  if (!cache.has(lang)) cache.set(lang, load(lang));
  return cache.get(lang)!;
}

async function load(lang: Lang): Promise<SiteContent> {
  const demo = demoFor(lang);
  const fallback: SiteContent = {
    settings: demo.settings as SiteSettings,
    articles: demo.articles as Article[],
    events: demo.events as Event[],
    principles: demo.principles as Principle[],
    ethics: demo.ethics as Principle[],
    programs: demo.programs as Program[],
    pages: demo.pages as Page[],
    heads: demoHeads(lang),
    source: "demo",
    builtAt: Date.now(),
  };
  if (!SPACE || !TOKEN) return sortAll(fallback, lang);

  // Inggris: ambil locale Inggris; kolom yang belum diterjemahkan otomatis memakai teks Indonesia (fallback Contentful).
  const locale = await contentfulLocale(lang);
  const [s, a, ev, pr, pg, prog, et, hd] = await Promise.all([
    fetchType("siteSettings", "&limit=1", locale),
    fetchType("article", "&order=-fields.publishDate", locale),
    fetchType("event", "&order=fields.date", locale),
    fetchType("principle", "&order=fields.number", locale),
    fetchType("page", "&order=fields.menuOrder", locale),
    // Jenis konten "Program" baru ada setelah `npm run seed`; sebelum itu pakai program contoh agar build tidak gagal.
    fetchType("program", "&order=fields.order", locale).catch(() => null),
    // Jenis konten "Etika" juga baru ada setelah `npm run seed`.
    fetchType("ethic", "&order=fields.number", locale).catch(() => null),
    // Jenis konten "Pengaturan Halaman" juga baru ada setelah `npm run seed`.
    fetchType("pageHead", "", locale).catch(() => null),
  ]);

  const all = <T,>(col: Collection | null, map: (e: Entry, c: Collection) => T) =>
    col ? col.items.map((e) => map(e, col)) : [];

  return sortAll({
    settings: s?.items[0] ? mapSettings(s.items[0], s, lang) : fallback.settings,
    // Begitu Contentful tersambung, kosong berarti kosong (tidak diisi demo).
    articles: all(a, mapArticle),
    events: all(ev, mapEvent),
    // 12 prinsip bersifat baku, jadi tetap tampil walau belum diisi di Contentful.
    principles: pr?.items.length ? all(pr, (e) => mapPrinciple(e)) : fallback.principles,
    ethics: et?.items.length ? all(et, (e) => mapPrinciple(e)) : fallback.ethics,
    pages: all(pg, mapPage),
    programs: prog ? all(prog, (e) => mapProgram(e)) : fallback.programs,
    heads: mapHeads(hd, lang),
    source: "contentful",
    builtAt: Date.now(),
  }, lang);
}

function sortAll(c: SiteContent, lang: Lang): SiteContent {
  return {
    ...c,
    articles: [...c.articles].sort((x, y) => y.publishDate.localeCompare(x.publishDate)),
    events: [...c.events].sort((x, y) => x.date.localeCompare(y.date)),
    principles: [...c.principles].sort((x, y) => x.number - y.number),
    ethics: [...c.ethics].sort((x, y) => x.number - y.number),
    // Halaman dengan slug bawaan (mis. "artikel") atau slug ganda diabaikan supaya build tidak gagal.
    pages: c.pages
      .filter((pg, i, arr) => pg.slug && !RESERVED_SLUGS.includes(pg.slug) && arr.findIndex((x) => x.slug === pg.slug) === i)
      .sort((x, y) => x.menuOrder - y.menuOrder || x.title.localeCompare(y.title, lang)),
  };
}

export { imgSrc } from "./utils";
