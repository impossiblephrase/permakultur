import type { Metadata } from "next";
import ReactMarkdown from "react-markdown";
import { getContent } from "@/lib/content";
import PageHead from "@/components/PageHead";
import MeadowArt from "@/components/MeadowArt";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = { title: "Tentang Kami" };

const TONES = ["bg-meadow text-paper [--edge:#2a4232]", "bg-paper text-ink ring-1 ring-meadow/10", "bg-goldenrod-soft text-ink [--edge:#d9c48c]", "bg-paper text-ink ring-1 ring-meadow/10", "bg-bloom-soft text-ink [--edge:#d8b6bd]", "bg-lavender-soft text-ink [--edge:#c3bed3]"];

export default async function AboutPage() {
  const { settings: s, principles } = await getContent();
  return (
    <>
      <PageHead eyebrow="Tentang Kami" title={s.aboutTitle} />
      <section className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="prose prose-meadow max-w-none">
          <ReactMarkdown>{s.aboutBody}</ReactMarkdown>
        </div>
        <div className="raised aspect-[4/3] overflow-hidden rounded-[2rem] rounded-br-[6rem] ring-1 ring-meadow/10">
          <MeadowArt seed="tentang" variant="Desain" className="h-full w-full" />
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">Prinsip desain</p>
        <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">12 prinsip permakultur</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">Dirumuskan oleh David Holmgren, salah satu pencetus permakultur. Anggap ini sebagai kompas, bukan aturan baku.</p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {principles.map((p, i) => (
            <Reveal key={p.number} delay={(i % 3) * 100}>
              <li className={`raised flex h-full flex-col rounded-3xl p-7 ${TONES[i % TONES.length]}`}>
                <span className="font-display text-5xl font-semibold italic opacity-40">{String(p.number).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl font-semibold">{p.title}</h3>
                <p className="mt-2 opacity-85">{p.summary}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
