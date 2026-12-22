import { getContent } from "@/lib/content";
import { dict, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import PlantLibrary from "@/components/PlantLibrary";
import FoodForest from "@/components/FoodForest";
import ThisMonth from "@/components/ThisMonth";

export default async function PlantsPage({ lang }: { lang: Lang }) {
  const t = dict(lang).plants;
  const { plants } = await getContent(lang);
  return (
    <>
      <PageHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section className="mx-auto max-w-7xl px-5">
        <FoodForest plants={plants} lang={lang} />
      </section>
      <section className="mx-auto mt-12 max-w-7xl px-5">
        <ThisMonth plants={plants} lang={lang} />
      </section>
      <section className="mx-auto mt-16 max-w-7xl px-5">
        <PlantLibrary plants={plants} lang={lang} />
      </section>
    </>
  );
}
