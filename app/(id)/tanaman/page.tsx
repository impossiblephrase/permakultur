import PlantsPage from "@/components/pages/PlantsPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("id", "plants");

export default function Page() {
  return <PlantsPage lang="id" />;
}
