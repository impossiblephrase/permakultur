import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** RSS: pembaca bisa berlangganan artikel baru lewat aplikasi feed reader. */
export async function GET() {
  const { settings: s, articles } = await getContent();
  const items = articles.map((a) => `
    <item>
      <title>${esc(a.title)}</title>
      <link>${SITE_URL}/artikel/${a.slug}/</link>
      <guid>${SITE_URL}/artikel/${a.slug}/</guid>
      <pubDate>${new Date(a.publishDate).toUTCString()}</pubDate>
      <category>${esc(a.category)}</category>
      <description>${esc(a.excerpt)}</description>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
  <title>${esc(s.siteName)}</title>
  <link>${SITE_URL}</link>
  <description>${esc(s.tagline)}</description>
  <language>id</language>${items}
</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
