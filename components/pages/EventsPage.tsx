import { getContent } from "@/lib/content";
import { dict, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import EventList from "@/components/EventList";

export default async function EventsPage({ lang }: { lang: Lang }) {
  const t = dict(lang).events;
  const { events, builtAt: buildTime } = await getContent(lang);
  return (
    <>
      <PageHead eyebrow={t.eyebrow} title={t.title} lead={t.lead} />
      <section className="mx-auto max-w-7xl px-5">
        <EventList events={events} lang={lang} showPast buildTime={buildTime} />
      </section>
    </>
  );
}
