import HomePage from "@/components/pages/HomePage";
import { homeMeta } from "@/lib/page-meta";

export const generateMetadata = () => homeMeta("en");

export default function Page() {
  return <HomePage lang="en" />;
}
