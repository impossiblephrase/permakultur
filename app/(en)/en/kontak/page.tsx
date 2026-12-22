import ContactPage from "@/components/pages/ContactPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "contact");

export default function Page() {
  return <ContactPage lang="en" />;
}
