"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { LogoMark } from "./Logo";
import LangSwitch from "./LangSwitch";
import { dict, localePath, type Lang } from "@/lib/i18n";

export type NavItem = { href: string; label: string };

export default function Header({ siteName, lang, extraNav = [] }: { siteName: string; lang: Lang; extraNav?: NavItem[] }) {
  const t = dict(lang);
  const nav: NavItem[] = [
    { href: localePath(lang, "/beranda"), label: t.nav.home },
    { href: localePath(lang, "/etika"), label: t.nav.ethics },
    { href: localePath(lang, "/artikel"), label: t.nav.articles },
    { href: localePath(lang, "/akademi"), label: t.nav.academy },
  ];
  const contact: NavItem = { href: localePath(lang, "/kontak"), label: t.nav.contact };
  const items = [...nav, ...extraNav, contact];
  const home = localePath(lang, "/");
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
    const strip = (p: string) => p.replace(/\/$/, "") || "/";
    if (strip(path) === strip(href)) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <header style={{ viewTransitionName: "site-header" }} className={`sticky top-0 z-50 transition-all bg-cloud/90 backdrop-blur-md ${scrolled ? "shadow-[0_6px_20px_-12px_#476B5040] ring-1 ring-meadow/10" : ""}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5">
        <Link href={home} className="flex items-center gap-2.5" onClick={samePage(home)}>
          <LogoMark />
          <span className="font-display text-xl font-semibold text-meadow-dark">{siteName}</span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t.nav.main}>
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={samePage(n.href)}
              className={`rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${n.href === contact.href ? (active(n.href) ? "bg-meadow text-paper" : "bg-goldenrod text-ink hover:bg-goldenrod/80") : active(n.href) ? "bg-meadow text-paper" : "text-ink hover:bg-meadow-soft"}`}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LangSwitch lang={lang} />
          <button className="rounded-full p-2 text-meadow-dark lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-meadow/15 bg-cloud px-5 pb-5 pt-2 lg:hidden" aria-label={t.nav.mobile}>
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
