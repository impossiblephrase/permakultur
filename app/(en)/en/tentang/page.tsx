import AboutPage from "@/components/pages/AboutPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "about");

export default function Page() {
  return <AboutPage lang="en" />;
}
