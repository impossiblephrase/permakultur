import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { imgSrc } from "@/lib/utils";
import PageHead from "@/components/PageHead";
import Cover from "@/components/Cover";
import Blocks, { Prose } from "@/components/Blocks";

/** Halaman bebas yang dibuat operator di Contentful (jenis konten "Halaman Tambahan"). */
export const dynamicParams = false;

export async function generateStaticParams() {
  const { pages } = await getContent();
  // Static export menolak daftar kosong; placeholder ini akan menjadi halaman 404.
  return pages.length ? pages.map((p) => ({ slug: p.slug })) : [{ slug: "belum-ada-halaman" }];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { pages } = await getContent();
  const p = pages.find((x) => x.slug === slug);
  if (!p) return {};
  const og = imgSrc(p.coverImage, 1200);
  return { title: p.title, description: p.intro, openGraph: { title: p.title, description: p.intro, ...(og ? { images: [og] } : {}) } };
}

export default async function FreePage({ params }: Props) {
  const { slug } = await params;
  const { pages } = await getContent();
  const p = pages.find((x) => x.slug === slug);
  if (!p) notFound();

  return (
    <>
      <PageHead title={p.title} lead={p.intro} />
      <div className="mx-auto max-w-7xl space-y-16 px-5">
        {p.coverImage && (
          <div className="raised aspect-[2/1] overflow-hidden rounded-[2rem] ring-1 ring-meadow/10">
            <Cover image={p.coverImage} seed={p.slug} eager />
          </div>
        )}
        {p.body && <Prose className="max-w-3xl">{p.body}</Prose>}
        {p.blocks.length > 0 && <Blocks blocks={p.blocks} />}
      </div>
    </>
  );
}
