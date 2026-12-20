import AboutPage from "@/components/pages/AboutPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("id", "about");

export default function Page() {
  return <AboutPage lang="id" />;
}
