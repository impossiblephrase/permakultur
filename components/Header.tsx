"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark } from "./Logo";

const NAV = [
  { href: "/artikel", label: "Artikel" },
  { href: "/tanaman", label: "Pustaka Tanaman" },
  { href: "/kegiatan", label: "Kegiatan" },
  { href: "/tentang", label: "Tentang Kami" },
];

export type NavItem = { href: string; label: string };

export default function Header({ siteName, extraNav = [] }: { siteName: string; extraNav?: NavItem[] }) {
  const items = [...NAV, ...extraNav];
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // Tutup menu saat pindah halaman: kita reset di handler klik tautan.

  const active = (href: string) => path === href || path.startsWith(href + "/");

  // Klik tautan ke halaman yang sedang dibuka (mis. logo saat di beranda):
  // jangan "pindah" ke halaman yang sama, cukup gulir halus ke paling atas.
  const samePage = (href: string) => (e: React.MouseEvent) => {
    setOpen(false);
    const here = path.replace(/\/$/, "") || "/";
    if (here === href) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header style={{ viewTransitionName: "site-header" }} className={`sticky top-0 z-50 transition-all bg-cloud/90 backdrop-blur-md ${scrolled ? "shadow-[0_6px_20px_-12px_#476B5040] ring-1 ring-meadow/10" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link href="/" className="flex items-center gap-2.5" onClick={samePage("/")}>
          <LogoMark />
          <span className="font-display text-xl font-semibold text-meadow-dark">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={samePage(n.href)}
              className={`rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${active(n.href) ? "bg-meadow text-paper" : "text-ink hover:bg-meadow-soft"}`}>
              {n.label}
            </Link>
          ))}
        </nav>

        <button className="rounded-full p-2 text-meadow-dark lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? "Tutup menu" : "Buka menu"} aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav className="border-t border-meadow/15 bg-cloud px-5 pb-5 pt-2 lg:hidden" aria-label="Navigasi seluler">
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={samePage(n.href)}
              className={`block rounded-xl px-4 py-3 text-lg font-medium ${active(n.href) ? "bg-meadow text-paper" : "text-ink"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
