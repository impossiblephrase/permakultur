import EventsPage from "@/components/pages/EventsPage";
import { sectionMeta } from "@/lib/page-meta";

export const generateMetadata = () => sectionMeta("id", "events");

export default function Page() {
  return <EventsPage lang="id" />;
}
