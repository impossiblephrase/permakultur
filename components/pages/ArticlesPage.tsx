import { getContent } from "@/lib/content";
import { type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import CmsHint from "@/components/CmsHint";
import ArticleBrowser from "@/components/ArticleBrowser";

export default async function ArticlesPage({ lang }: { lang: Lang }) {
  const { articles, heads } = await getContent(lang);
  return (
    <>
      <PageHead eyebrow={heads.artikel.eyebrow} title={heads.artikel.title} lead={heads.artikel.lead}>
        <CmsHint lang={lang} what="Label, judul, dan pengantar halaman" className="mt-6" />
      </PageHead>
      <section className="mx-auto max-w-7xl px-5">
        <CmsHint lang={lang} what="Daftar artikel" className="mb-6" />
        <ArticleBrowser articles={articles} lang={lang} />
      </section>
    </>
  );
}
