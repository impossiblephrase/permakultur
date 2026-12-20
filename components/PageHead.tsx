export default function PageHead({ eyebrow, title, lead }: { eyebrow?: string; title: string; lead?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-8 pt-5 sm:pb-10 sm:pt-16">
      {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark sm:mb-3">{eyebrow}</p>}
      <h1 className="max-w-3xl text-[2.25rem] font-semibold sm:text-6xl">{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-ink-soft sm:mt-5 sm:text-lg">{lead}</p>}
    </header>
  );
}
