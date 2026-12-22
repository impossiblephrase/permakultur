import EthicsPage from "@/components/pages/EthicsPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("id", "ethics");

export default function Page() {
  return <EthicsPage lang="id" />;
}
