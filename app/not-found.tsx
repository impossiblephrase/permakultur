import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
      <svg viewBox="0 0 120 120" className="sway h-40 w-40" aria-hidden="true">
        <path d="M60 110 V55" stroke="#476B50" strokeWidth="4" strokeLinecap="round" />
        <path d="M60 70 C 40 70, 28 56, 30 38 C 48 38, 60 50, 60 70 Z" fill="#476B50" />
        <path d="M60 82 C 78 82, 90 70, 90 56 C 74 56, 60 64, 60 82 Z" fill="#B86F83" />
        <ellipse cx="60" cy="110" rx="36" ry="6" fill="#D6A83F" opacity=".5" />
      </svg>
      <h1 className="mt-6 text-5xl font-semibold">Halaman ini belum tumbuh</h1>
      <p className="mt-4 text-lg text-ink-soft">Mungkin bijinya belum ditanam, atau sudah dipindah ke bedengan lain.</p>
      <Link href="/" className="btn btn-primary mt-8">Kembali ke beranda</Link>
    </section>
  );
}
