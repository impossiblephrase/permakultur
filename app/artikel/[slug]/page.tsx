import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowLeft, Clock } from "lucide-react";
import { getContent, imgSrc } from "@/lib/content";
import { formatDate, readingMinutes } from "@/lib/utils";
import Cover from "@/components/Cover";
import { ArticleCard, CATEGORY_STYLE } from "@/components/Cards";

export const dynamicParams = false;

export async function generateStaticParams() {
  const { articles } = await getContent();
  // Static export menolak daftar kosong; placeholder ini akan menjadi halaman 404.
  return articles.length ? articles.map((a) => ({ slug: a.slug })) : [{ slug: "belum-ada-artikel" }];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { articles } = await getContent();
  const a = articles.find((x) => x.slug === slug);
  if (!a) return {};
  const og = imgSrc(a.coverImage, 1200);
  return {
    title: a.title,
    description: a.excerpt,
    openGraph: { title: a.title, description: a.excerpt, type: "article", publishedTime: a.publishDate, ...(og ? { images: [og] } : {}) },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const { articles } = await getContent();
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  const related = articles.filter((x) => x.slug !== a.slug && x.category === a.category).concat(articles.filter((x) => x.slug !== a.slug && x.category !== a.category)).slice(0, 3);

  return (
    <article>
      <header className="mx-auto max-w-3xl px-5 pt-10 sm:pt-14">
        <Link href="/artikel" className="inline-flex items-center gap-1.5 text-sm font-semibold text-meadow hover:gap-2.5 transition-all">
          <ArrowLeft className="h-4 w-4" /> Semua artikel
        </Link>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
          <span className={`chip ${CATEGORY_STYLE[a.category]}`}>{a.category}</span>
          <span>{formatDate(a.publishDate)}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{readingMinutes(a.body)} menit baca</span>
        </div>
        <h1 className="mt-4 text-4xl font-semibold sm:text-5xl lg:text-[3.4rem]">{a.title}</h1>
        <p className="mt-5 text-xl text-ink-soft">{a.excerpt}</p>
        {a.author && <p className="mt-5 text-sm">Ditulis oleh <span className="font-semibold">{a.author}</span></p>}
      </header>

      <div className="mx-auto mt-10 max-w-5xl px-5">
        <div className="raised aspect-[2/1] overflow-hidden rounded-[2rem] ring-1 ring-meadow/10">
          <Cover image={a.coverImage} seed={a.slug} variant={a.category} eager />
        </div>
      </div>

      <div className="prose prose-meadow mx-auto mt-12 max-w-3xl px-5">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{a.body}</ReactMarkdown>
      </div>

      {related.length > 0 && (
        <section className="mx-auto mt-24 max-w-6xl px-5">
          <h2 className="text-3xl font-semibold">Bacaan lanjutan</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => <ArticleCard key={r.slug} a={r} />)}
          </div>
        </section>
      )}
    </article>
  );
}
