import type { Metadata } from "next";
import { getContent } from "./content";
import { alternates, dict, type Lang } from "./i18n";
import { imgSrc } from "./utils";

type Section = "articles" | "plants" | "ethics" | "academy" | "contact";
const PATH: Record<Section, string> = { articles: "/artikel", plants: "/tanaman", ethics: "/etika", academy: "/akademi", contact: "/kontak" };
const TITLE = (lang: Lang, k: Section) => {
  const n = dict(lang).nav;
  return { articles: n.articles, plants: n.plants, ethics: n.ethics, academy: n.academy, contact: n.contact }[k];
};

export const homeMeta = (lang: Lang): Metadata => ({ alternates: alternates(lang, "/") });

export const sectionMeta = (lang: Lang, k: Section): Metadata => ({
  title: TITLE(lang, k),
  alternates: alternates(lang, PATH[k]),
  openGraph: { locale: dict(lang).ogLocale },
});

export async function articleMeta(lang: Lang, slug: string): Promise<Metadata> {
  const { articles } = await getContent(lang);
  const a = articles.find((x) => x.slug === slug);
  if (!a) return {};
  const og = imgSrc(a.coverImage, 1200);
  return {
    title: a.title,
    description: a.excerpt,
    alternates: alternates(lang, `/artikel/${a.slug}`),
    openGraph: { title: a.title, description: a.excerpt, type: "article", publishedTime: a.publishDate, locale: dict(lang).ogLocale, ...(og ? { images: [og] } : {}) },
  };
}

export async function freePageMeta(lang: Lang, slug: string): Promise<Metadata> {
  const { pages } = await getContent(lang);
  const p = pages.find((x) => x.slug === slug);
  if (!p) return {};
  const og = imgSrc(p.coverImage, 1200);
  return {
    title: p.title,
    description: p.intro,
    alternates: alternates(lang, `/${p.slug}`),
    openGraph: { title: p.title, description: p.intro, locale: dict(lang).ogLocale, ...(og ? { images: [og] } : {}) },
  };
}

/** Parameter statis untuk halaman dinamis. Static export menolak daftar kosong, jadi ada placeholder yang menjadi 404. */
export async function articleParams(lang: Lang) {
  const { articles } = await getContent(lang);
  return articles.length ? articles.map((a) => ({ slug: a.slug })) : [{ slug: "belum-ada-artikel" }];
}
export async function freePageParams(lang: Lang) {
  const { pages } = await getContent(lang);
  return pages.length ? pages.map((p) => ({ slug: p.slug })) : [{ slug: "belum-ada-halaman" }];
}
