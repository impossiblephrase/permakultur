import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { articles } = await getContent();
  const pages = ["", "/artikel", "/tanaman", "/kegiatan", "/tentang"].map((p) => ({ url: `${SITE_URL}${p}/` }));
  return [...pages, ...articles.map((a) => ({ url: `${SITE_URL}/artikel/${a.slug}/`, lastModified: a.publishDate }))];
}
