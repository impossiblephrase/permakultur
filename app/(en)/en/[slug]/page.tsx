import FreePage from "@/components/pages/FreePage";
import { freePageMeta, freePageParams } from "@/lib/page-meta";

/** Halaman bebas yang dibuat operator di Contentful. */
export const dynamicParams = false;
export const generateStaticParams = () => freePageParams("en");

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  return freePageMeta("en", (await params).slug);
}

export default async function Page({ params }: Props) {
  return <FreePage lang="en" slug={(await params).slug} />;
}
