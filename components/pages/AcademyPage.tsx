import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowRight, Clock, MessageCircle } from "lucide-react";
import { getContent } from "@/lib/content";
import { dict, localePath, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import EventList from "@/components/EventList";
import CmsHint from "@/components/CmsHint";
import Reveal from "@/components/Reveal";

const TONES = ["bg-meadow text-paper [--edge:#2a4232]", "bg-goldenrod-soft text-ink", "bg-bloom-soft text-ink"];

export default async function AcademyPage({ lang }: { lang: Lang }) {
  const t = dict(lang).academy;
  const { settings: s, programs, events, builtAt, heads } = await getContent(lang);
  const wa = (p: string) => (s.whatsapp ? `https://wa.me/${s.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t.registerMsg(p))}` : "");

  return (
    <>
      <PageHead eyebrow={heads.akademi.eyebrow} title={heads.akademi.title} lead={heads.akademi.lead}>
        <CmsHint lang={lang} what="Label, judul, dan pengantar halaman" className="mt-6" />
      </PageHead>

      <section className="mx-auto max-w-7xl px-5">
        <h2 className="sr-only">{t.programsTitle}</h2>
        <CmsHint lang={lang} what="Program Akademi" className="mb-5" />
        {programs.length === 0 && <p className="rounded-3xl bg-paper p-6 text-ink-soft ring-1 ring-meadow/10">{t.none}</p>}
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {programs.map((p, i) => {
            const dark = i % 3 === 0;
            const href = p.registrationUrl || wa(p.title);
            return (
              <Reveal key={p.slug} delay={(i % 3) * 100} className="h-full">
                <article className={`raised flex h-full flex-col rounded-[2rem] p-7 ${TONES[i % TONES.length]}`}>
                  <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${dark ? "text-goldenrod" : "text-bloom-dark"}`}>
                    <Clock className="h-4 w-4" aria-hidden /> {p.duration}
                  </p>
                  <h3 className="mt-3 text-2xl font-semibold">{p.title}</h3>
                  <p className="mt-3 opacity-90">{p.summary}</p>
                  {p.body && <div className="prose prose-meadow mt-3 max-w-none text-[0.95rem] opacity-90"><ReactMarkdown>{p.body}</ReactMarkdown></div>}
                  {href && (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={`btn mt-auto self-start ${dark ? "btn-gold" : "btn-primary"}`} style={{ marginTop: "1.5rem" }}>
                      <MessageCircle className="h-4 w-4" aria-hidden /> {t.register}
                    </a>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{heads.jadwal.eyebrow}</p>
        <h2 className="mt-2 text-3xl font-semibold sm:text-4xl">{heads.jadwal.title}</h2>
        <CmsHint lang={lang} what="Label, judul, dan jadwal kegiatan" className="mt-4" />
        <div className="mt-8"><EventList events={events} lang={lang} showPast buildTime={builtAt} /></div>
      </section>

      <section className="mx-auto mt-20 max-w-7xl px-5">
        <div className="raised flex flex-col items-start justify-between gap-5 rounded-[2rem] bg-paper p-8 ring-1 ring-meadow/10 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold">{t.askTitle}</h2>
            <p className="mt-1 text-ink-soft">{t.askText}</p>
          </div>
          <Link href={localePath(lang, "/kontak")} className="btn btn-primary shrink-0">{t.ask} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
