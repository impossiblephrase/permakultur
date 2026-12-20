import ArticlePage from "@/components/pages/ArticlePage";
import { articleMeta, articleParams } from "@/lib/page-meta";

export const dynamicParams = false;
export const generateStaticParams = () => articleParams("en");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return articleMeta("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <ArticlePage lang="en" slug={(await params).slug} />;
}
