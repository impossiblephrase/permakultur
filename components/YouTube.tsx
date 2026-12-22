"use client";
import { useState } from "react";
import { Play } from "lucide-react";

/** Video YouTube ringan: awalnya hanya gambar sampul. Pemutar YouTube (mode privasi) baru dimuat saat diklik,
 *  jadi beranda tetap cepat dan tidak ada pelacakan sebelum pengunjung memilih memutar. */
export default function YouTube({ id, title, playLabel }: { id: string; title: string; playLabel: string }) {
  const [on, setOn] = useState(false);
  if (on) {
    return (
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
        title={title}
        allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    );
  }
  return (
    <button type="button" onClick={() => setOn(true)} className="group relative block h-full w-full" aria-label={`${playLabel}: ${title}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
      <span className="absolute inset-0 bg-ink/25 transition-colors group-hover:bg-ink/10" aria-hidden />
      <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-paper text-meadow shadow-lg transition-transform group-hover:scale-110">
        <Play className="ml-1 h-7 w-7" fill="currentColor" aria-hidden />
      </span>
    </button>
  );
}
