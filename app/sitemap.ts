import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { LANGS, pagePath, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/utils";

export const dynamic = "force-static";

/** Satu entri per halaman per bahasa, masing-masing menunjuk padanannya (hreflang). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const abs = (lang: Lang, path: string) => `${SITE_URL}${pagePath(lang, path)}`;
  const entry = (path: string, lastModified?: string): MetadataRoute.Sitemap =>
    LANGS.map((lang) => ({
      url: abs(lang, path),
      ...(lastModified ? { lastModified } : {}),
      alternates: { languages: Object.fromEntries(LANGS.map((l) => [l, abs(l, path)])) },
    }));

  const [id, en] = await Promise.all([getContent("id"), getContent("en")]);
  const fixed = ["/", "/beranda", "/etika", "/artikel", "/akademi", "/kontak"].flatMap((p) => entry(p));
  const pages = id.pages.flatMap((p) => entry(`/${p.slug}`));
  const dates = new Map(en.articles.map((a) => [a.slug, a.publishDate]));
  const articles = id.articles.flatMap((a) => entry(`/artikel/${a.slug}`, dates.get(a.slug) ?? a.publishDate));
  return [...fixed, ...pages, ...articles];
}
