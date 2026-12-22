export default function PageHead({ eyebrow, title, lead, children }: { eyebrow?: string; title: string; lead?: string; children?: React.ReactNode }) {
  return (
    <header className="mx-auto max-w-7xl px-5 pb-6 pt-5 sm:pb-8 sm:pt-10">
      {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-bloom-dark sm:mb-3">{eyebrow}</p>}
      <h1 className="max-w-4xl text-[2rem] font-semibold sm:text-[2.75rem] lg:text-5xl">{title}</h1>
      {lead && <p className="mt-3 max-w-2xl text-ink-soft sm:mt-4 sm:text-[1.0625rem]">{lead}</p>}
      {children}
    </header>
  );
}
