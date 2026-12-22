import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getContent } from "@/lib/content";
import { dict, localePath, type Lang } from "@/lib/i18n";
import Cover from "@/components/Cover";
import HeroScene from "@/components/HeroScene";

/**
 * Halaman muka (permintaan Pak Anam): hanya hero, teks di kiri dan foto di kanan (50:50),
 * muat satu layar tanpa scroll. Isi lengkap ada di halaman Beranda lewat menu.
 */
export default async function HomePage({ lang }: { lang: Lang }) {
  const t = dict(lang);
  const { settings: s } = await getContent(lang);
  const words = s.heroTitle.split(" ");

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-6 lg:h-[calc(100svh-4.5rem)] lg:max-h-[56rem] lg:min-h-[30rem] lg:grid-cols-2 lg:gap-12 lg:py-6">
      <div>
        <p className="chip bg-paper text-meadow ring-1 ring-meadow/15">
          <span className="h-2 w-2 rounded-full bg-bloom" /> {s.tagline}
        </p>
        <h1 className="mt-5 text-4xl font-semibold text-ink sm:text-6xl lg:text-5xl xl:text-6xl">
          {words.slice(0, -2).join(" ")} <span className="mark italic">{words.slice(-2).join(" ")}</span>
        </h1>
        <p className="mt-4 max-w-xl text-base text-ink-soft sm:mt-5 sm:text-lg">{s.heroSubtitle}</p>
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
          <Link href={localePath(lang, "/etika")} className="btn btn-primary">{t.home.learnEthics} <ArrowRight className="h-4 w-4" /></Link>
          <Link href={localePath(lang, "/akademi")} className="btn btn-ghost text-meadow-dark">{t.home.seeAcademy}</Link>
        </div>
      </div>
      <div className="relative order-first lg:order-none lg:h-full">
        <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-lavender/30 blur-2xl" aria-hidden="true" />
        <div className="raised relative aspect-[16/10] overflow-hidden rounded-[2rem] rounded-tl-[5rem] ring-1 ring-meadow/10 sm:aspect-[4/3] sm:rounded-[2.5rem] sm:rounded-tl-[7rem] lg:aspect-auto lg:h-full">
          {s.heroImage ? <Cover image={s.heroImage} seed="hero" eager width={1400} /> : <HeroScene lang={lang} />}
        </div>
      </div>
    </section>
  );
}
