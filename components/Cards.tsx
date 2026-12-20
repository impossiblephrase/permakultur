import Link from "next/link";
import { dict, localePath, type Lang } from "@/lib/i18n";
import { ArrowUpRight, CalendarDays, Clock, MapPin } from "lucide-react";
import type { Article, Category, Event } from "@/lib/types";
import { formatDate, readingMinutes } from "@/lib/utils";
import Cover from "./Cover";

export const CATEGORY_STYLE: Record<Category, string> = {
  Desain: "bg-lavender-soft text-lavender-dark",
  Tanah: "bg-goldenrod-soft text-ink",
  Air: "bg-lavender-soft text-lavender-dark",
  Tanaman: "bg-meadow-soft text-meadow-dark",
  Komunitas: "bg-bloom-soft text-bloom-dark",
};

export function ArticleCard({ a, lang, large = false }: { a: Article; lang: Lang; large?: boolean }) {
  const t = dict(lang);
  return (
    <Link href={localePath(lang, `/artikel/${a.slug}`)} className="raised group flex h-full flex-col overflow-hidden rounded-3xl bg-paper ring-1 ring-meadow/10">
      <div className={`overflow-hidden ${large ? "min-h-[260px] flex-1" : "aspect-[16/9]"}`}>
        <Cover image={a.coverImage} seed={a.slug} variant={a.category} width={large ? 1200 : 800} className="transition duration-700 group-hover:scale-[1.04]" />
      </div>
      <div className={`flex flex-col p-6 ${large ? "" : "flex-1"}`}>
        <div className="flex flex-wrap items-center gap-3 text-sm text-ink-soft">
          <span className={`chip ${CATEGORY_STYLE[a.category] ?? "bg-meadow-soft"}`}>{t.category[a.category] ?? a.category}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{t.articles.minRead(readingMinutes(a.body))}</span>
        </div>
        <h3 className={`mt-3 font-semibold text-ink group-hover:text-meadow ${large ? "text-3xl" : "text-xl"}`}>{a.title}</h3>
        <p className={`mt-2 text-ink-soft ${large ? "" : "flex-1"}`}>{a.excerpt}</p>
        <div className="mt-5 flex items-center justify-between text-sm text-ink-soft">
          <span>{formatDate(a.publishDate, false, lang)}</span>
          <ArrowUpRight className="h-5 w-5 text-bloom transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </Link>
  );
}

export function DateBadge({ iso, lang }: { iso: string; lang: Lang }) {
  const loc = lang === "en" ? "en-GB" : "id-ID";
  const d = new Date(iso);
  const day = new Intl.DateTimeFormat(loc, { day: "numeric", timeZone: "Asia/Jakarta" }).format(d);
  const mon = new Intl.DateTimeFormat(loc, { month: "short", timeZone: "Asia/Jakarta" }).format(d);
  return (
    <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-goldenrod text-ink shadow-[0_4px_0_#a67c22]">
      <span className="font-display text-3xl font-semibold leading-none">{day}</span>
      <span className="mt-1 text-xs font-bold uppercase tracking-widest">{mon}</span>
    </div>
  );
}

export function EventCard({ e, lang, past = false }: { e: Event; lang: Lang; past?: boolean }) {
  const t = dict(lang).events;
  return (
    <article className={`raised flex gap-5 rounded-3xl bg-paper p-5 ring-1 ring-meadow/10 sm:p-6 ${past ? "opacity-70" : ""}`}>
      <DateBadge iso={e.date} lang={lang} />
      <div className="min-w-0 flex-1">
        <h3 className="text-xl font-semibold">{e.title}</h3>
        <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span className="inline-flex items-center gap-1.5"><CalendarDays className="h-4 w-4" />{formatDate(e.date, true, lang)} {t.tz}</span>
          <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" />{e.location}</span>
        </div>
        <p className="mt-3 text-ink-soft">{e.summary}</p>
        {!past && e.registrationUrl && (
          <a href={e.registrationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary mt-4 !py-2.5 !text-sm">
            {t.register} <ArrowUpRight className="h-4 w-4" />
          </a>
        )}
        {past && <span className="chip mt-3 bg-cloud text-ink-soft">{t.held}</span>}
      </div>
    </article>
  );
}
