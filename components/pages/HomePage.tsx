import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowRight, ImageIcon, Play } from "lucide-react";
import { getContent } from "@/lib/content";
import { dict, localePath, type Lang } from "@/lib/i18n";
import Cover from "@/components/Cover";
import HeroScene from "@/components/HeroScene";

/** Foto profil; sebelum foto asli diisi di Contentful, tampil kotak penanda yang rapi. */
function Avatar({ image, label }: { image?: import("@/lib/types").Image; label: string }) {
  return (
    <div className="raised relative aspect-square w-16 shrink-0 overflow-hidden rounded-2xl rounded-tr-[1.5rem] ring-1 ring-meadow/10 sm:w-20">
      {image ? <Cover image={image} seed={label} width={400} /> : (
        <div className="grid h-full w-full place-items-center bg-meadow-soft text-meadow-dark"><ImageIcon className="h-7 w-7 opacity-60" aria-hidden /></div>
      )}
    </div>
  );
}

/**
 * Beranda satu layar (permintaan Pak Anam): teks di kiri, foto kebun di kanan (50:50),
 * profil di bawahnya. Di desktop semuanya terlihat tanpa scroll.
 */
export default async function HomePage({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const { settings: s } = await getContent(lang);
  const aboutParas = s.aboutBody.split(/\n\s*\n/);
  const videoHref = /^https?:\/\//i.test(s.videoUrl ?? "") ? s.videoUrl : "";

  return (
    <div className="mx-auto grid max-w-7xl gap-4 px-5 pb-10 pt-4 lg:min-h-[calc(100svh-4.5rem)] lg:grid-cols-2 lg:grid-rows-[1fr_auto] lg:gap-5 lg:pb-5">
      {/* Foto kebun (kiri-atas di HP, kanan di desktop) */}
      <div className="relative order-first aspect-[16/10] min-h-[14rem] sm:aspect-[2/1] lg:order-none lg:col-start-2 lg:row-start-1 lg:aspect-auto">
        <div className="raised absolute inset-0 overflow-hidden rounded-[2rem] rounded-tl-[5rem] ring-1 ring-meadow/10 lg:rounded-[2.5rem] lg:rounded-tl-[7rem]">
          {s.gardenPhoto ? <Cover image={s.gardenPhoto} seed="garden" eager width={1400} /> : <HeroScene lang={lang} />}
          {(s.gardenPhoto && s.gardenCaption) || videoHref ? (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
              {s.gardenPhoto && s.gardenCaption ? <span className="chip bg-paper/90 text-ink backdrop-blur">{s.gardenCaption}</span> : <span />}
              {videoHref && (
                <a href={videoHref} target="_blank" rel="noopener noreferrer" className="btn btn-gold pointer-events-auto !px-4 !py-2 text-sm">
                  <Play className="h-4 w-4 fill-current" aria-hidden /> {s.videoTitle || t.home.playVideo}
                </a>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* Teks: pengertian + permakultur di Indonesia */}
      <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1 lg:gap-5">
        <section className="relative flex-1 overflow-hidden rounded-[2rem] bg-meadow px-7 py-6 text-paper sm:px-9 sm:py-7 [@media(max-height:780px)]:lg:py-4">
          <svg className="absolute -right-8 -top-8 h-44 w-44 opacity-20 sway" viewBox="0 0 100 100" aria-hidden="true">
            <path d="M50 95 V40" stroke="#F2EEDF" strokeWidth="2.5" />
            <path d="M50 55 C 30 55, 18 40, 20 22 C 38 22, 50 34, 50 55 Z" fill="#D6A83F" />
            <path d="M50 68 C 68 68, 80 56, 80 42 C 64 42, 50 50, 50 68 Z" fill="#B86F83" />
          </svg>
          <p className="relative text-sm font-bold uppercase tracking-[0.18em] text-goldenrod">{t.home.whatEyebrow}</p>
          <h1 className="relative mt-1 text-3xl font-semibold sm:text-4xl xl:text-5xl [@media(max-height:780px)]:lg:text-3xl">{s.aboutTitle}</h1>
          <div className="relative mt-3 space-y-2 text-paper/90 [@media(max-height:780px)]:lg:mt-2 [@media(max-height:780px)]:lg:text-[0.95rem] [&_p]:leading-relaxed">
            {aboutParas.map((p, i) => <ReactMarkdown key={i}>{p}</ReactMarkdown>)}
          </div>
          <Link href={localePath(lang, "/etika")} className="btn btn-gold relative mt-5 [@media(max-height:780px)]:lg:mt-3">{t.home.ethicsCta} <ArrowRight className="h-4 w-4" /></Link>
        </section>

        <section className="raised rounded-[2rem] bg-paper px-7 py-5 ring-1 ring-meadow/10 sm:px-9 [@media(max-height:780px)]:lg:py-3.5">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{t.home.indonesiaEyebrow}</p>
          <h2 className="mt-1 text-2xl font-semibold">{s.indonesiaTitle}</h2>
          <p className="mt-2 text-ink-soft">{s.indonesiaBody}</p>
        </section>
      </div>

      {/* Profil guru */}
      <section className="raised flex items-center gap-5 rounded-[2rem] bg-goldenrod-soft p-4 [--edge:#d9c48c] sm:px-6 lg:col-span-2">
        <Avatar image={s.profilePhoto} label={s.profileName} />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-bloom-dark">{t.home.profileEyebrow}</p>
          <h2 className="text-xl font-semibold sm:text-2xl">{s.profileName}</h2>
          <p className="mt-0.5 text-sm font-bold text-ink">{s.profileRole}</p>
          <p className="mt-1 max-w-4xl text-sm text-ink-soft sm:text-base">{s.profileBody}</p>
        </div>
      </section>
    </div>
  );
}
