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
import demo from "@/content/demo.json";
import type {
  Article, Category, Event, Image, Layer, Month, Plant, Principle, SiteContent, SiteSettings,
} from "./types";

const SPACE = process.env.CONTENTFUL_SPACE_ID ?? "";
const TOKEN = process.env.CONTENTFUL_ACCESS_TOKEN ?? "";
const ENV = process.env.CONTENTFUL_ENVIRONMENT ?? "master";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Entry = { sys: { id: string }; fields: Record<string, any> };
type Collection = { items: Entry[]; includes?: { Asset?: any[] } };

async function fetchType(contentType: string, query = ""): Promise<Collection | null> {
  if (!SPACE || !TOKEN) return null;
  const url =
    `https://cdn.contentful.com/spaces/${SPACE}/environments/${ENV}/entries` +
    `?content_type=${contentType}&include=2${query.includes("limit=") ? "" : "&limit=1000"}${query}`;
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

const mapPlant = (e: Entry, col: Collection): Plant => ({
  name: e.fields.name ?? "",
  latinName: e.fields.latinName ?? "",
  layer: (e.fields.layer ?? "Herba") as Layer,
  functions: e.fields.functions ?? [],
  plantingMonths: (e.fields.plantingMonths ?? []) as Month[],
  description: e.fields.description ?? "",
  image: resolveImage(e.fields.image, col),
});

const mapPrinciple = (e: Entry): Principle => ({
  number: e.fields.number ?? 0,
  title: e.fields.title ?? "",
  summary: e.fields.summary ?? "",
});

const mapSettings = (e: Entry, col: Collection): SiteSettings => ({
  ...(demo.settings as SiteSettings),
  ...Object.fromEntries(Object.entries(e.fields).filter(([, v]) => typeof v === "string")),
  heroImage: resolveImage(e.fields.heroImage, col),
});
/* eslint-enable @typescript-eslint/no-explicit-any */

let cache: Promise<SiteContent> | null = null;

/** Ambil seluruh konten situs (di-cache sekali per build). */
export function getContent(): Promise<SiteContent> {
  cache ??= load();
  return cache;
}

async function load(): Promise<SiteContent> {
  const fallback: SiteContent = {
    settings: demo.settings as SiteSettings,
    articles: demo.articles as Article[],
    events: demo.events as Event[],
    plants: demo.plants as Plant[],
    principles: demo.principles as Principle[],
    source: "demo",
    builtAt: Date.now(),
  };
  if (!SPACE || !TOKEN) return sortAll(fallback);

  const [s, a, ev, p, pr] = await Promise.all([
    fetchType("siteSettings", "&limit=1"),
    fetchType("article", "&order=-fields.publishDate"),
    fetchType("event", "&order=fields.date"),
    fetchType("plant", "&order=fields.name"),
    fetchType("principle", "&order=fields.number"),
  ]);

  const all = <T,>(col: Collection | null, map: (e: Entry, c: Collection) => T) =>
    col ? col.items.map((e) => map(e, col)) : [];

  return sortAll({
    settings: s?.items[0] ? mapSettings(s.items[0], s) : fallback.settings,
    // Begitu Contentful tersambung, kosong berarti kosong (tidak diisi demo).
    articles: all(a, mapArticle),
    events: all(ev, mapEvent),
    plants: all(p, mapPlant),
    // 12 prinsip bersifat baku, jadi tetap tampil walau belum diisi di Contentful.
    principles: pr?.items.length ? all(pr, (e) => mapPrinciple(e)) : fallback.principles,
    source: "contentful",
    builtAt: Date.now(),
  });
}

function sortAll(c: SiteContent): SiteContent {
  return {
    ...c,
    articles: [...c.articles].sort((x, y) => y.publishDate.localeCompare(x.publishDate)),
    events: [...c.events].sort((x, y) => x.date.localeCompare(y.date)),
    plants: [...c.plants].sort((x, y) => x.name.localeCompare(y.name, "id")),
    principles: [...c.principles].sort((x, y) => x.number - y.number),
  };
}

export { imgSrc } from "./utils";
