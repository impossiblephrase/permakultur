export default function PageHead({ eyebrow, title, lead }: { eyebrow: string; title: string; lead?: string }) {
  return (
    <header className="mx-auto max-w-6xl px-5 pb-10 pt-10 sm:pt-16">
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-5xl font-semibold sm:text-6xl">{title}</h1>
      {lead && <p className="mt-5 max-w-2xl text-lg text-ink-soft">{lead}</p>}
    </header>
  );
}
