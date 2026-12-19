export default function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-8 pt-5 sm:pb-10 sm:pt-16">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{eyebrow}</p>
      <h1 className="mt-2 max-w-3xl text-[2.25rem] font-semibold sm:mt-3 sm:text-6xl">{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-ink-soft sm:mt-5 sm:text-lg">{lead}</p>}
    </header>
  );
}
