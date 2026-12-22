import BerandaPage from "@/components/pages/BerandaPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "home");

export default function Page() {
  return <BerandaPage lang="en" />;
}
