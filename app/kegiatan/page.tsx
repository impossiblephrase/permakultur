import type { Metadata } from "next";
import { getContent } from "@/lib/content";
import PageHead from "@/components/PageHead";
import EventList from "@/components/EventList";

export const metadata: Metadata = { title: "Kegiatan" };

export default async function EventsPage() {
  const { events, builtAt: buildTime } = await getContent();
  return (
    <>
      <PageHead eyebrow="Kegiatan" title="Lokakarya, kerja bakti, dan tukar benih" lead="Belajar permakultur paling cepat adalah dengan ikut mengerjakannya. Semua kegiatan terbuka untuk pemula." />
      <section className="mx-auto max-w-7xl px-5">
        <EventList events={events} showPast buildTime={buildTime} />
      </section>
    </>
  );
}
