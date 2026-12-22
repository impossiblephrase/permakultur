import Link from "next/link";
import { getContent } from "@/lib/content";
import { localePath, type Lang } from "@/lib/i18n";
import Cover from "@/components/Cover";
import HeroScene from "@/components/HeroScene";

/** Judul dengan bagian sorotan: *teks* diapit bintang; tanpa bintang, dua kata terakhir yang disorot. */
function splitTitle(title: string): [string, string, string] {
  const m = title.match(/^([\s\S]*?)\*([\s\S]+?)\*([\s\S]*)$/);
  if (m) return [m[1], m[2], m[3]];
  const w = title.trim().split(/\s+/);
  return [w.slice(0, -2).join(" "), w.slice(-2).join(" "), ""];
}

/** Tujuan tombol: alamat dalam situs ("/etika") mengikuti bahasa halaman; tautan lengkap dibuka apa adanya. */
function Cta({ lang, label, url, className }: { lang: Lang; label: string; url: string; className: string }) {
  if (!label) return null;
  const external = /^https?:\/\//i.test(url);
  const cls = `btn ${className}`;
  if (external) return <a href={url} target="_blank" rel="noopener noreferrer" className={cls}>{label}</a>;
  return <Link href={localePath(lang, url.startsWith("/") ? url : `/${url}`)} className={cls}>{label}</Link>;
}

/**
 * Halaman muka (permintaan Pak Anam): hanya hero, eksklusif dan berbeda dari halaman lain.
 * Layar penuh tanpa scroll: teks di kiri, foto di kanan (50:50) penuh sampai tepi layar, tanpa sudut membulat.
 * Semua teks dan tombolnya dapat diubah dari Contentful (Pengaturan Situs). Header melayang di atasnya.
 */
export default async function HomePage({ lang }: { lang: Lang }) {
  const { settings: s } = await getContent(lang);
  const [before, mark, after] = splitTitle(s.heroTitle);

  return (
    <section className="relative grid min-h-svh lg:h-svh lg:grid-cols-2">
      {/* Teks */}
      <div className="flex items-center px-5 pb-12 pt-8 lg:pb-10 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+1.25rem))] lg:pr-14 lg:pt-24">
        <div>
          {s.heroShowEyebrow && s.heroEyebrow && (
            <p className="chip bg-paper text-meadow ring-1 ring-meadow/15">
              <span className="h-2 w-2 rounded-full bg-bloom" /> {s.heroEyebrow}
            </p>
          )}
          {s.heroShowTitle ? (
            <h1 className="mt-5 text-4xl font-semibold text-ink sm:text-6xl lg:text-5xl xl:text-6xl">
              {before}{before && " "}<span className="mark italic">{mark}</span>{after}
            </h1>
          ) : (
            <h1 className="sr-only">{s.heroTitle.replace(/\*/g, "")}</h1> // tetap ada untuk pembaca layar dan Google
          )}
          {s.heroShowSubtitle && s.heroSubtitle && <p className="mt-4 max-w-xl text-base text-ink-soft sm:mt-5 sm:text-lg">{s.heroSubtitle}</p>}
          {((s.heroShowButton1 && s.heroButton1Label) || (s.heroShowButton2 && s.heroButton2Label)) && (
            <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              {s.heroShowButton1 && <Cta lang={lang} label={s.heroButton1Label} url={s.heroButton1Url} className="btn-primary" />}
              {s.heroShowButton2 && <Cta lang={lang} label={s.heroButton2Label} url={s.heroButton2Url} className="btn-ghost text-meadow-dark" />}
            </div>
          )}
        </div>
      </div>

      {/* Foto: penuh sampai tepi layar, tanpa sudut membulat. Di HP tampil di atas. */}
      <div className="relative order-first h-[44svh] min-h-[16rem] lg:order-none lg:h-full">
        {s.heroImage ? (
          <div className="absolute inset-0 overflow-hidden">
            <Cover image={s.heroImage} seed="hero" eager width={1600} />
          </div>
        ) : (
          // Tanpa foto: animasi kebun memenuhi sisi kanan; tombolnya digeser ke bawah header.
          <div className="absolute inset-0 overflow-hidden">
            <HeroScene lang={lang} controlsClass="top-20 sm:top-24" />
          </div>
        )}
      </div>
    </section>
  );
}
