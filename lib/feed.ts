import { getContent } from "./content";
import { pagePath, type Lang } from "./i18n";
import { SITE_URL } from "./utils";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** RSS: pembaca bisa berlangganan artikel baru lewat aplikasi feed reader. */
export async function buildFeed(lang: Lang): Promise<Response> {
  const { settings: s, articles } = await getContent(lang);
  const url = (slug: string) => `${SITE_URL}${pagePath(lang, `/artikel/${slug}`)}`;
  const items = articles.map((a) => `
    <item>
      <title>${esc(a.title)}</title>
      <link>${url(a.slug)}</link>
      <guid>${url(a.slug)}</guid>
      <pubDate>${new Date(a.publishDate).toUTCString()}</pubDate>
      <category>${esc(a.category)}</category>
      <description>${esc(a.excerpt)}</description>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${esc(s.siteName)}</title>
  <link>${SITE_URL}${pagePath(lang, "/")}</link>
  <description>${esc(s.tagline)}</description>
  <language>${lang}</language>${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
