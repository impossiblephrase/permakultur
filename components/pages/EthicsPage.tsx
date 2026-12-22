import { HandHeart, Scale, Sprout } from "lucide-react";
import { getContent } from "@/lib/content";
import { type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import Reveal from "@/components/Reveal";
import CmsHint from "@/components/CmsHint";

const TONES = ["bg-meadow text-paper [--edge:#2a4232]", "bg-paper text-ink ring-1 ring-meadow/10", "bg-goldenrod-soft text-ink [--edge:#d9c48c]", "bg-paper text-ink ring-1 ring-meadow/10", "bg-bloom-soft text-ink [--edge:#d8b6bd]", "bg-lavender-soft text-ink [--edge:#c3bed3]"];
const ETHIC_STYLE = [
  { icon: Sprout, tone: "bg-meadow text-paper [--edge:#2a4232]" },
  { icon: HandHeart, tone: "bg-bloom text-paper [--edge:#8f4f62]" },
  { icon: Scale, tone: "bg-goldenrod text-ink [--edge:#a67c22]" },
];

export default async function EthicsPage({ lang }: { lang: Lang }) {
  const { principles, ethics, heads } = await getContent(lang);
  const ETHICS = ethics.map((e, i) => ({ ...e, ...ETHIC_STYLE[i % ETHIC_STYLE.length] }));
  return (
    <>
      <PageHead eyebrow={heads.etika.eyebrow} title={heads.etika.title} lead={heads.etika.lead}>
        <CmsHint lang={lang} what="Label, judul, dan pengantar halaman" className="mt-6" />
      </PageHead>
      <section className="mx-auto max-w-7xl px-5">
        <CmsHint lang={lang} what="Tiga etika" className="mb-5" />
        <div className="grid gap-5 md:grid-cols-3">
          {ETHICS.map((e, i) => (
            <Reveal key={e.title} delay={i * 120}>
              <div className={`raised h-full rounded-[2rem] p-8 ${e.tone}`}>
                <e.icon className="h-9 w-9" strokeWidth={1.6} />
                <h2 className="mt-5 text-2xl font-semibold">{e.title}</h2>
                <p className="mt-2 opacity-90">{e.summary}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-24 max-w-7xl px-5">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{heads.prinsip.eyebrow}</p>
        <h2 className="mt-2 text-4xl font-semibold sm:text-5xl">{heads.prinsip.title}</h2>
        <p className="mt-3 max-w-2xl text-ink-soft">{heads.prinsip.lead}</p>
        <CmsHint lang={lang} what="Label, judul, pengantar, dan 12 prinsip" className="mt-4" />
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
