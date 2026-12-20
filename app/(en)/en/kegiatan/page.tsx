import EventsPage from "@/components/pages/EventsPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("en", "events");

export default function Page() {
  return <EventsPage lang="en" />;
}
