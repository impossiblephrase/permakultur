import { getContent } from "@/lib/content";
import { dict, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import PlantLibrary from "@/components/PlantLibrary";

export default async function PlantsPage({ lang }: { lang: Lang }) {
  const t = dict(lang).plants;
  const { plants } = await getContent(lang);
  return (
    <>
      <PageHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section className="mx-auto max-w-7xl px-5">
        <PlantLibrary plants={plants} lang={lang} />
      </section>
    </>
  );
}
