/* eslint-disable @next/next/no-html-link-for-pages -- 404 global: halaman ini berdiri di luar kedua root layout, jadi memakai tautan biasa */
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "404 · Permakultur" };

/** Halaman 404 untuk seluruh situs. Karena ada dua root layout, halaman ini membawa <html> sendiri
 *  dan menampilkan kedua bahasa; bahasa dipilih dari awalan alamat di browser. */
export default function GlobalNotFound() {
  return (
    <html lang="id" suppressHydrationWarning>
      <body className="grain min-h-screen">
        <section className="mx-auto flex max-w-xl flex-col items-center px-5 py-24 text-center">
          <svg viewBox="0 0 120 120" className="sway h-40 w-40" aria-hidden="true">
            <path d="M60 110 V55" stroke="#476B50" strokeWidth="4" strokeLinecap="round" />
            <path d="M60 70 C 40 70, 28 56, 30 38 C 48 38, 60 50, 60 70 Z" fill="#476B50" />
            <path d="M60 82 C 78 82, 90 70, 90 56 C 74 56, 60 64, 60 82 Z" fill="#B86F83" />
            <ellipse cx="60" cy="110" rx="36" ry="6" fill="#D6A83F" opacity=".5" />
          </svg>
          <h1 className="mt-6 text-5xl font-semibold" data-lang="id">Halaman ini belum tumbuh</h1>
          <p className="mt-4 text-lg text-ink-soft" data-lang="id">Mungkin bijinya belum ditanam, atau sudah dipindah ke bedengan lain.</p>
          <h2 className="mt-10 text-2xl font-semibold text-ink-soft" lang="en">This page hasn&apos;t sprouted yet</h2>
          <p className="mt-2 text-ink-soft" lang="en">Maybe the seed hasn&apos;t been planted, or it has moved to another bed.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="/" className="btn btn-primary">Kembali ke beranda</a>
            <a href="/en/" className="btn btn-ghost text-meadow-dark">Back to home</a>
          </div>
        </section>
      </body>
    </html>
  );
}
