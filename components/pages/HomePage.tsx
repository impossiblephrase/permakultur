import Link from "next/link";
import { getContent } from "@/lib/content";
import { localePath, type Lang } from "@/lib/i18n";
import Cover from "@/components/Cover";
import CmsHint from "@/components/CmsHint";
import HeroScene from "@/components/HeroScene";

/** Judul dengan bagian sorotan: *teks* diapit bintang; tanpa bintang, dua kata terakhir yang disorot. */
function splitTitle(title: string): [string, string, string] {
  const m = title.match(/^([\s\S]*?)\*([\s\S]+?)\*([\s\S]*)$/);
  if (m) return [m[1], m[2], m[3]];
  const w = title.trim().split(/\s+/);
  return [w.slice(0, -2).join(" "), w.slice(-2).join(" "), ""];
}

const PAGE_PATH: Record<string, string> = { Beranda: "/beranda", Etika: "/etika", "Adab Bumi": "/etika", Artikel: "/artikel", Akademi: "/akademi", "Kontak Kami": "/kontak" };

/**
 * Tujuan tombol. Urutan: tautan lain (bila diisi dan valid) → halaman pilihan → bawaan.
 * Tautan lengkap (https://…) dibuka apa adanya. Alamat dalam situs ("/etika") mengikuti bahasa halaman
 * dan hanya dipakai bila halamannya benar-benar ada, sehingga salah ketik tidak menghasilkan tautan mati.
 */
function resolveTarget(choice: string, custom: string, fallback: string, known: Set<string>): { href: string; external: boolean } {
  const c = custom.trim();
  if (/^https?:\/\//i.test(c)) return { href: c, external: true };
  if (c) {
    const path = ("/" + c.replace(/^\/+/, "")).replace(/\/+$/, "") || "/";
    if (known.has(path)) return { href: path, external: false };
    console.warn(`[hero] Tautan tombol "${c}" tidak cocok dengan halaman mana pun, diabaikan.`);
  }
  const path = PAGE_PATH[choice.trim()] ?? (known.has(choice.trim()) ? choice.trim() : fallback);
  return { href: path, external: false };
}

function Cta({ lang, label, target, className }: { lang: Lang; label: string; target: { href: string; external: boolean }; className: string }) {
  if (!label) return null;
  const cls = `btn ${className}`;
  if (target.external) return <a href={target.href} target="_blank" rel="noopener noreferrer" className={cls}>{label}</a>;
  return <Link href={localePath(lang, target.href)} className={cls}>{label}</Link>;
}

/**
 * Halaman muka (permintaan Pak Anam): hanya hero, eksklusif dan berbeda dari halaman lain.
 * Layar penuh tanpa scroll: teks di kiri, foto di kanan (50:50) penuh sampai tepi layar, tanpa sudut membulat.
 * Semua teks dan tombolnya dapat diubah dari Contentful (Pengaturan Situs). Header melayang di atasnya.
 */
export default async function HomePage({ lang }: { lang: Lang }) {
  const { settings: s, pages, articles } = await getContent(lang);
  const known = new Set(["/", "/beranda", "/etika", "/artikel", "/akademi", "/kontak", ...pages.map((p) => `/${p.slug}`), ...articles.map((a) => `/artikel/${a.slug}`)]);
  const t1 = resolveTarget(s.heroButton1Url, s.heroButton1Custom, "/etika", known);
  const t2 = resolveTarget(s.heroButton2Url, s.heroButton2Custom, "/akademi", known);
  const [before, mark, after] = splitTitle(s.heroTitle);

  return (
    <section className="relative grid min-h-svh lg:h-svh lg:grid-cols-2">
      {/* Teks */}
      <div className="flex items-center px-5 pb-28 pt-8 lg:pb-28 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+1.25rem))] lg:pr-14 lg:pt-10">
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
              {s.heroShowButton1 && <Cta lang={lang} label={s.heroButton1Label} target={t1} className="btn-primary" />}
              {s.heroShowButton2 && <Cta lang={lang} label={s.heroButton2Label} target={t2} className="btn-ghost text-meadow-dark" />}
            </div>
          )}
          <CmsHint lang={lang} what="Teks dan tombol" className="mt-8" />
        </div>
      </div>

      {/* Foto: penuh sampai tepi layar, tanpa sudut membulat. Di HP tampil di atas. */}
      <div className="relative order-first h-[44svh] min-h-[16rem] lg:order-none lg:h-full">
        <CmsHint lang={lang} what="Foto atau animasi (kosong = animasi kebun)" className="absolute left-3 top-16 z-10 max-w-[18rem] sm:left-4" />
        {s.heroImage ? (
          <div className="absolute inset-0 overflow-hidden">
            <Cover image={s.heroImage} seed="hero" eager width={1600} />
          </div>
        ) : (
          // Tanpa foto: animasi kebun memenuhi sisi kanan; tombolnya digeser ke bawah header.
          <div className="absolute inset-0 overflow-hidden">
            <HeroScene lang={lang} lift />
          </div>
        )}
      </div>
    </section>
  );
}
