import AcademyPage from "@/components/pages/AcademyPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("id", "academy");

export default function Page() {
  return <AcademyPage lang="id" />;
}
