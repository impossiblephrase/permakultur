import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { ArrowRight, ImageIcon, PlayCircle } from "lucide-react";
import { getContent } from "@/lib/content";
import { dict, homeDefaults, localePath, type Lang } from "@/lib/i18n";
import { youtubeId } from "@/lib/youtube";
import Cover from "@/components/Cover";
import HeroScene from "@/components/HeroScene";
import YouTube from "@/components/YouTube";
import { ArticleCard } from "@/components/Cards";
import Reveal from "@/components/Reveal";

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{children}</p>
);

/** Bingkai gambar; sebelum foto asli diisi di Contentful, tampil kotak penanda yang rapi. */
function Photo({ image, label, className = "" }: { image?: import("@/lib/types").Image; label: string; className?: string }) {
  return (
    <div className={`raised relative overflow-hidden ring-1 ring-meadow/10 ${className}`}>
      {image ? <Cover image={image} seed={label} /> : (
        <div className="grid h-full w-full place-items-center bg-meadow-soft p-6 text-center text-meadow-dark">
          <span><ImageIcon className="mx-auto h-10 w-10 opacity-60" aria-hidden /><span className="mt-2 block text-sm font-semibold">{label}</span></span>
        </div>
      )}
    </div>
  );
}

export default async function HomePage({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const { settings: s, articles } = await getContent(lang);
  const h = s.home ?? homeDefaults(lang);
  const vid = youtubeId(s.videoUrl);
  const latest = articles.slice(0, 3);
  const aboutParas = s.aboutBody.split(/\n\s*\n/);

  return (
    <>
      {/* ── 1. Hero (bisa dimatikan lewat Contentful) ───────────────────── */}
      {h.showHero && <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-6 lg:h-[calc(100svh-4.5rem)] lg:max-h-[56rem] lg:min-h-[30rem] lg:grid-cols-2 lg:gap-12 lg:py-6">
        <div>
          <p className="chip bg-paper text-meadow ring-1 ring-meadow/15">
            <span className="h-2 w-2 rounded-full bg-bloom" /> {s.tagline}
          </p>
          <h1 className="mt-5 text-4xl font-semibold text-ink sm:text-6xl lg:text-5xl xl:text-6xl">
            {s.heroTitle.split(" ").slice(0, -2).join(" ")}{" "}
            <span className="mark italic">{s.heroTitle.split(" ").slice(-2).join(" ")}</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-ink-soft sm:mt-5 sm:text-lg">{s.heroSubtitle}</p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link href={localePath(lang, "/etika")} className="btn btn-primary">{t.home.learnEthics} <ArrowRight className="h-4 w-4" /></Link>
            <Link href={localePath(lang, "/akademi")} className="btn btn-ghost text-meadow-dark">{t.home.seeAcademy}</Link>
          </div>
        </div>
        <div className="relative order-first lg:order-none lg:h-full">
          <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-lavender/30 blur-2xl" aria-hidden="true" />
          <div className="raised relative aspect-[16/10] overflow-hidden rounded-[2rem] rounded-tl-[5rem] sm:aspect-[4/3] sm:rounded-[2.5rem] sm:rounded-tl-[7rem] ring-1 ring-meadow/10 lg:aspect-auto lg:h-full">
            {s.heroImage ? <Cover image={s.heroImage} seed="hero" eager /> : <HeroScene lang={lang} />}
          </div>
        </div>
      </section>}

      {/* ── 2. Apa itu permakultur ───────────────────────────────────────── */}
      <section className={`mx-auto max-w-7xl px-5 py-14 ${h.showHero ? "" : "pt-10 lg:pt-14"}`}>
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-meadow px-8 py-12 text-paper sm:px-14 sm:py-14">
            <svg className="absolute -right-10 -top-10 h-64 w-64 opacity-25 sway" viewBox="0 0 100 100" aria-hidden="true">
              <path d="M50 95 V40" stroke="#F2EEDF" strokeWidth="2.5" />
              <path d="M50 55 C 30 55, 18 40, 20 22 C 38 22, 50 34, 50 55 Z" fill="#D6A83F" />
              <path d="M50 68 C 68 68, 80 56, 80 42 C 64 42, 50 50, 50 68 Z" fill="#B86F83" />
            </svg>
            <p className="relative text-sm font-bold uppercase tracking-[0.18em] text-goldenrod">{t.home.whatEyebrow}</p>
            {h.showHero
              ? <h2 className="relative mt-2 max-w-2xl text-4xl font-semibold sm:text-5xl">{s.aboutTitle}</h2>
              : <h1 className="relative mt-2 max-w-2xl text-4xl font-semibold sm:text-5xl lg:text-6xl">{s.aboutTitle}</h1>}
            <div className="relative mt-5 grid max-w-4xl gap-4 text-paper/90 sm:grid-cols-2 sm:gap-8">
              {aboutParas.map((p, i) => <div key={i} className="[&_p]:leading-relaxed"><ReactMarkdown>{p}</ReactMarkdown></div>)}
            </div>
            <Link href={localePath(lang, "/etika")} className="btn btn-gold relative mt-8">{t.home.ethicsCta} <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>

      {/* ── 3. Permakultur di Indonesia (foto kebun Magelang) ────────────── */}
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 lg:grid-cols-2">
        <Reveal>
          <Eyebrow>{t.home.indonesiaEyebrow}</Eyebrow>
          <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">{s.indonesiaTitle}</h2>
          <p className="mt-5 max-w-xl text-lg text-ink-soft">{s.indonesiaBody}</p>
        </Reveal>
        <Reveal delay={120}>
          <figure>
            <Photo image={s.gardenPhoto} label={s.gardenCaption || t.home.photoSoon} className="aspect-[4/3] rounded-[2rem] rounded-br-[6rem]" />
            {s.gardenCaption && <figcaption className="mt-3 text-sm text-ink-soft">{s.gardenCaption}</figcaption>}
          </figure>
        </Reveal>
      </section>

      {/* ── 4. Profil guru (foto + video YouTube) ────────────────────────── */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="raised grid items-center gap-8 rounded-[2.5rem] bg-paper p-6 ring-1 ring-meadow/10 sm:p-10 lg:grid-cols-[minmax(0,320px)_1fr]">
          <Photo image={s.profilePhoto} label={s.profileName} className="mx-auto aspect-[4/5] w-full max-w-xs rounded-[2rem] rounded-tr-[5rem] lg:max-w-none" />
          <div>
            <Eyebrow>{t.home.profileEyebrow}</Eyebrow>
            <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">{s.profileName}</h2>
            <p className="mt-2 inline-block rounded-full bg-goldenrod-soft px-4 py-1.5 text-sm font-bold text-ink">{s.profileRole}</p>
            <p className="mt-5 max-w-2xl text-lg text-ink-soft">{s.profileBody}</p>
          </div>
        </div>
        {vid ? (
          <div className="raised mx-auto mt-8 aspect-video max-w-4xl overflow-hidden rounded-[2rem] bg-ink ring-1 ring-meadow/10">
            <YouTube id={vid} title={s.videoTitle || s.profileName} playLabel={t.home.playVideo} />
          </div>
        ) : (
          <div className="mx-auto mt-8 grid aspect-video max-w-4xl place-items-center rounded-[2rem] bg-meadow-soft text-center text-meadow-dark ring-1 ring-meadow/10">
            <span><PlayCircle className="mx-auto h-12 w-12 opacity-60" aria-hidden /><span className="mt-2 block text-sm font-semibold">{t.home.videoSoon}</span></span>
          </div>
        )}
      </section>

      {/* ── 5. Artikel terbaru + ajakan Akademi ──────────────────────────── */}
      {h.showFeatured && latest.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <Eyebrow>{h.featuredEyebrow || t.home.latestEyebrow}</Eyebrow>
              <h2 className="mt-2 max-w-2xl text-4xl font-semibold sm:text-5xl">{h.featuredTitle || t.home.latestTitle}</h2>
            </div>
            <Link href={localePath(lang, "/artikel")} className="inline-flex items-center gap-1.5 font-semibold text-meadow transition-all hover:gap-2.5">
              {t.home.allArticles} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {latest.map((a, i) => <Reveal key={a.slug} delay={i * 120} className="h-full"><ArticleCard a={a} lang={lang} /></Reveal>)}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-5 pb-16 pt-6">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2.5rem] bg-goldenrod px-8 py-10 text-ink [--edge:#a67c22] sm:flex-row sm:items-center sm:px-12">
            <div>
              <h2 className="text-3xl font-semibold sm:text-4xl">{t.home.academyTitle}</h2>
              <p className="mt-2 max-w-xl text-ink/80">{t.home.academyText}</p>
            </div>
            <Link href={localePath(lang, "/akademi")} className="btn btn-primary shrink-0">{t.home.academyCta} <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
