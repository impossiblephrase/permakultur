import ArticlesPage from "@/components/pages/ArticlesPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "articles");

export default function Page() {
  return <ArticlesPage lang="en" />;
}
