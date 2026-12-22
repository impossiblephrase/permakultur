import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import CmsHint from "@/components/CmsHint";
import Cover from "@/components/Cover";
import Blocks, { Prose } from "@/components/Blocks";

/** Halaman bebas yang dibuat operator di Contentful (jenis konten "Halaman Tambahan"). */
export default async function FreePage({ lang, slug }: { lang: Lang; slug: string }) {
  const { pages } = await getContent(lang);
  const p = pages.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageHead title={p.title} lead={p.intro} />
      <div className="mx-auto max-w-7xl space-y-16 px-5">
        <CmsHint lang={lang} what="Judul, isi, dan gambar halaman ini" className="-mb-8" />
        {p.coverImage && (
          <div className="raised aspect-[2/1] overflow-hidden rounded-[2rem] ring-1 ring-meadow/10">
            <Cover image={p.coverImage} seed={p.slug} eager />
          </div>
        )}
        {p.body && <Prose className="max-w-3xl">{p.body}</Prose>}
        {p.blocks.length > 0 && <Blocks blocks={p.blocks} lang={lang} />}
      </div>
    </>
  );
}
