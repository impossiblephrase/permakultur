import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import PageHead from "@/components/PageHead";
import ArticleBrowser from "@/components/ArticleBrowser";

export const metadata: Metadata = { title: "Artikel" };

export default async function ArticlesPage() {
  const { articles } = await getContent();
  return (
    <>
      <PageHead eyebrow="Artikel" title="Catatan dari kebun" lead="Panduan praktis tentang tanah, air, tanaman, desain lahan, dan cara membangun komunitas yang saling menumbuhkan." />
      <section className="mx-auto max-w-7xl px-5">
        <ArticleBrowser articles={articles} />
      </section>
    </>
  );
}
