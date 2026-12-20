"use client";
import { useEffect, useState } from "react";
import type { Event } from "@/lib/types";
import { EventCard } from "./Cards";
import { dict, type Lang } from "@/lib/i18n";

/** Memisahkan kegiatan mendatang & yang sudah lewat berdasarkan jam pengunjung,
 *  agar situs statis tidak menampilkan kegiatan lama sebagai "mendatang". */
export default function EventList({ events, lang, limit, showPast = false, buildTime }: { events: Event[]; lang: Lang; limit?: number; showPast?: boolean; buildTime: number }) {
  const t = dict(lang).events;
  const [now, setNow] = useState(buildTime);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setNow(Date.now()), []);

  const upcoming = events.filter((e) => new Date(e.date).getTime() >= now);
  const past = events.filter((e) => new Date(e.date).getTime() < now).reverse();
  const shown = limit ? upcoming.slice(0, limit) : upcoming;

  return (
    <div>
      {shown.length ? (
        <div className="grid gap-5 md:grid-cols-2">{shown.map((e) => <EventCard key={e.slug} e={e} lang={lang} />)}</div>
      ) : (
        <p className="rounded-3xl bg-paper p-6 text-ink-soft ring-1 ring-meadow/10">{t.none}</p>
      )}
      {showPast && past.length > 0 && (
        <>
          <h2 className="mt-16 text-3xl font-semibold">{t.pastTitle}</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">{past.map((e) => <EventCard key={e.slug} e={e} lang={lang} past />)}</div>
        </>
      )}
    </div>
  );
}
