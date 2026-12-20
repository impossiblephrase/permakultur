import { getContent } from "@/lib/content";
import { dict, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import ArticleBrowser from "@/components/ArticleBrowser";

export default async function ArticlesPage({ lang }: { lang: Lang }) {
  const t = dict(lang).articles;
  const { articles } = await getContent(lang);
  return (
    <>
      <PageHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section className="mx-auto max-w-7xl px-5">
        <ArticleBrowser articles={articles} lang={lang} />
      </section>
    </>
  );
}
