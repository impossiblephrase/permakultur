import EthicsPage from "@/components/pages/EthicsPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "ethics");

export default function Page() {
  return <EthicsPage lang="en" />;
}
