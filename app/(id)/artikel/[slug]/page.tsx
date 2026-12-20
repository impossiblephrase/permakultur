import ArticlePage from "@/components/pages/ArticlePage";
import { articleMeta, articleParams } from "@/lib/page-meta";

export const dynamicParams = false;
export const generateStaticParams = () => articleParams("id");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return articleMeta("id", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ArticlePage lang="id" slug={(await params).slug} />;
}
