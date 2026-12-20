import Link from "next/link";
import { ArrowRight, HandHeart, Scale, Sprout } from "lucide-react";
import { getContent } from "@/lib/content";
import { HOME_DEFAULTS } from "@/lib/types";
import Cover from "@/components/Cover";
import MeadowArt from "@/components/MeadowArt";
import { ArticleCard } from "@/components/Cards";
import FoodForest from "@/components/FoodForest";
import ThisMonth from "@/components/ThisMonth";
import EventList from "@/components/EventList";
import Reveal from "@/components/Reveal";

const ETHICS = [
  { icon: Sprout, title: "Peduli bumi", text: "Merawat tanah, air, dan semua makhluk hidup yang menopang kita.", tone: "bg-meadow text-paper [--edge:#2a4232]" },
  { icon: HandHeart, title: "Peduli sesama", text: "Memastikan setiap orang punya akses pada pangan, ruang, dan pengetahuan.", tone: "bg-bloom text-paper [--edge:#8f4f62]" },
  { icon: Scale, title: "Berbagi secukupnya", text: "Mengambil sesuai kebutuhan dan mengembalikan kelebihannya ke kebun dan komunitas.", tone: "bg-goldenrod text-ink [--edge:#a67c22]" },
];

function SectionHead({ eyebrow, title, link }: { eyebrow: string; title: string; link?: { href: string; label: string } }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{eyebrow}</p>
        <h2 className="mt-2 max-w-2xl text-4xl font-semibold sm:text-5xl">{title}</h2>
      </div>
      {link && (
        <Link href={link.href} className="inline-flex items-center gap-1.5 font-semibold text-meadow transition-all hover:gap-2.5">
          {link.label} <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export default async function Home() {
  const { settings: s, articles, events, plants, builtAt: buildTime } = await getContent();
  const h = s.home ?? HOME_DEFAULTS;
  const featured = [...articles.filter((a) => a.featured), ...articles.filter((a) => !a.featured)].slice(0, 3);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-8 lg:grid-cols-[1.1fr_1fr] lg:pt-14">
        <div>
          <p className="chip bg-paper text-meadow ring-1 ring-meadow/15">
            <span className="h-2 w-2 rounded-full bg-bloom" /> {s.tagline}
          </p>
          <h1 className="mt-6 text-5xl font-semibold text-ink sm:text-6xl lg:text-[4.4rem]">
            {s.heroTitle.split(" ").slice(0, -2).join(" ")}{" "}
            <span className="mark italic">{s.heroTitle.split(" ").slice(-2).join(" ")}</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">{s.heroSubtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/artikel" className="btn btn-primary">Mulai membaca <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/kegiatan" className="btn btn-ghost text-meadow-dark">Ikut kegiatan</Link>
          </div>
        </div>

        <div className="relative">
          <div className="absolute -right-4 -top-4 h-28 w-28 rounded-full bg-lavender/30 blur-2xl" aria-hidden="true" />
          <div className="relative aspect-[5/4] overflow-hidden rounded-[2.5rem] rounded-tl-[7rem] ring-1 ring-meadow/10">
            {s.heroImage ? <Cover image={s.heroImage} seed="hero" eager /> : <MeadowArt seed="beranda-padang" variant="Komunitas" className="h-full w-full" title="Ilustrasi padang bunga" />}
          </div>
          <div className="absolute -bottom-6 left-6 hidden rounded-2xl bg-paper px-5 py-4 shadow-xl shadow-meadow/10 ring-1 ring-meadow/10 sm:block">
            <p className="font-display text-3xl font-semibold text-meadow">{plants.length}</p>
            <p className="text-sm text-ink-soft">tanaman di pustaka</p>
          </div>
        </div>
      </section>

      {/* ── Tiga etika ──────────────────────────────────────────────────── */}
      {h.showEthics && (
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-5 md:grid-cols-3">
          {ETHICS.map((e, i) => (
            <Reveal key={e.title} delay={i * 120}>
              <div className={`raised h-full rounded-[2rem] p-8 ${e.tone}`}>
                <e.icon className="h-9 w-9" strokeWidth={1.6} />
                <h3 className="mt-5 text-2xl font-semibold">{e.title}</h3>
                <p className="mt-2 opacity-90">{e.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      )}

      {/* ── Artikel pilihan ─────────────────────────────────────────────── */}
      {h.showFeatured && featured.length > 0 && (
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionHead eyebrow={h.featuredEyebrow} title={h.featuredTitle} link={{ href: "/artikel", label: "Semua artikel" }} />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {featured[0] && <Reveal className="h-full lg:row-span-2"><ArticleCard a={featured[0]} large /></Reveal>}
          {featured.slice(1).map((a, i) => <Reveal key={a.slug} delay={(i + 1) * 120}><ArticleCard a={a} /></Reveal>)}
        </div>
      </section>
      )}

      {/* ── Kejutan: hutan pangan interaktif ────────────────────────────── */}
      {h.showFoodForest && (
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionHead eyebrow={h.foodForestEyebrow} title={h.foodForestTitle} />
        <p className="mt-3 max-w-2xl text-ink-soft">Arahkan kursor atau ketuk tiap bagian ilustrasi untuk melihat lapisannya dan tanaman yang cocok mengisinya.</p>
        <div className="mt-10"><FoodForest plants={plants} /></div>
      </section>
      )}

      {/* ── Tanam bulan ini ─────────────────────────────────────────────── */}
      {h.showThisMonth && (
      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal><ThisMonth plants={plants} /></Reveal>
      </section>
      )}

      {/* ── Kegiatan ────────────────────────────────────────────────────── */}
      {h.showEvents && (
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionHead eyebrow={h.eventsEyebrow} title={h.eventsTitle} link={{ href: "/kegiatan", label: "Semua kegiatan" }} />
        <div className="mt-10"><EventList events={events} limit={2} buildTime={buildTime} /></div>
      </section>
      )}

      {/* ── Ajakan ──────────────────────────────────────────────────────── */}
      {h.showAbout && (
      <section className="mx-auto max-w-6xl px-5 py-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-meadow px-8 py-14 text-paper sm:px-14">
            <svg className="absolute -right-10 -top-10 h-64 w-64 opacity-25 sway" viewBox="0 0 100 100" aria-hidden="true">
              <path d="M50 95 V40" stroke="#F2EEDF" strokeWidth="2.5" />
              <path d="M50 55 C 30 55, 18 40, 20 22 C 38 22, 50 34, 50 55 Z" fill="#D6A83F" />
              <path d="M50 68 C 68 68, 80 56, 80 42 C 64 42, 50 50, 50 68 Z" fill="#B86F83" />
            </svg>
            <h2 className="relative max-w-2xl text-4xl font-semibold sm:text-5xl">{s.aboutTitle}</h2>
            <p className="relative mt-4 max-w-2xl text-paper/85">{s.aboutBody.split("\n")[0]}</p>
            <Link href="/tentang" className="btn btn-gold relative mt-8">Kenali 12 prinsip permakultur <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </Reveal>
      </section>
      )}
    </>
  );
}
