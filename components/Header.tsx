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

  // Halaman muka (hero saja) memakai header melayang di atas hero, berbeda dari halaman lain.
  const landing = ["", "/en"].includes(path.replace(/\/+$/, ""));
  // Di halaman muka header redup dan transparan (supaya foto dan teks memenuhi layar), jelas saat disorot kursor atau difokus.
  const dim = "bg-cloud/85 shadow-[0_8px_24px_-12px_#476B5060] ring-1 ring-meadow/10 backdrop-blur-md transition-[opacity,background-color,box-shadow] duration-300 [@media(hover:hover)]:[&:not(:hover):not(:focus-within)]:bg-cloud/30 [@media(hover:hover)]:[&:not(:hover):not(:focus-within)]:opacity-60 [@media(hover:hover)]:[&:not(:hover):not(:focus-within)]:shadow-none";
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

  // Halaman muka: tanpa logo, menu berupa bilah melintang di tengah bawah (seperti kotak pencarian), redup sampai disorot.
  if (landing) {
    return (
      <header style={{ viewTransitionName: "site-header" }} className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex flex-col items-center px-4 pb-4 lg:pb-7">
        {open && (
          <nav className="pointer-events-auto mb-2 w-full max-w-sm rounded-3xl bg-cloud p-2 shadow-xl ring-1 ring-meadow/10 lg:hidden" aria-label={t.nav.mobile}>
            {items.map((n) => (
              <Link key={n.href} href={n.href} onClick={samePage(n.href)}
                className={`block rounded-xl px-4 py-3 text-lg font-medium ${active(n.href) ? "bg-meadow text-paper" : "text-ink"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
        )}
        <div className={`pointer-events-auto flex max-w-full items-center gap-1 rounded-full p-1.5 ${dim}`}>
          <nav className="hidden items-center gap-1 lg:flex" aria-label={t.nav.main}>
            {items.map((n) => (
              <Link key={n.href} href={n.href} onClick={samePage(n.href)}
                className={`rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${n.href === contact.href ? (active(n.href) ? "bg-meadow text-paper" : "bg-goldenrod text-ink hover:bg-goldenrod/80") : active(n.href) ? "bg-meadow text-paper" : "text-ink hover:bg-meadow-soft"}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <span className="mx-1 hidden h-6 w-px bg-meadow/20 lg:block" aria-hidden />
          <LangSwitch lang={lang} />
          <button className="flex items-center gap-2 rounded-full px-3 py-2 font-medium text-meadow-dark lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}>
            {open ? <X size={20} /> : <Menu size={20} />}
            <span className="text-[0.95rem]">{t.nav.menu}</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header style={{ viewTransitionName: "site-header" }} className={landing ? "absolute inset-x-0 top-0 z-50" : `sticky top-0 z-50 transition-all bg-cloud/90 backdrop-blur-md ${scrolled ? "shadow-[0_6px_20px_-12px_#476B5040] ring-1 ring-meadow/10" : ""}`}>
      <div className={landing ? "flex items-center justify-between gap-3 px-4 py-3 lg:px-10 lg:py-5" : "mx-auto flex max-w-7xl items-center justify-between px-5 py-3.5"}>
        <Link href={home} className={`flex items-center gap-2.5 ${landing ? `rounded-full py-1.5 pl-2 pr-4 ${dim}` : ""}`} onClick={samePage(home)}>
          <LogoMark />
          <span className="font-display text-xl font-semibold text-meadow-dark">{siteName}</span>
        </Link>

        <nav className={`hidden items-center gap-1 lg:flex ${landing ? `ml-auto rounded-full p-1.5 ${dim}` : ""}`} aria-label={t.nav.main}>
          {items.map((n) => (
            <Link key={n.href} href={n.href} onClick={samePage(n.href)}
              className={`rounded-full px-4 py-2 text-[0.95rem] font-medium transition-colors ${n.href === contact.href ? (active(n.href) ? "bg-meadow text-paper" : "bg-goldenrod text-ink hover:bg-goldenrod/80") : active(n.href) ? "bg-meadow text-paper" : "text-ink hover:bg-meadow-soft"}`}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className={landing ? `rounded-full ${dim}` : ""}><LangSwitch lang={lang} /></div>
          <button className={`rounded-full p-2 text-meadow-dark lg:hidden ${landing ? "bg-cloud/85 shadow ring-1 ring-meadow/10 backdrop-blur-md" : ""}`} onClick={() => setOpen((o) => !o)} aria-label={open ? t.nav.close : t.nav.open} aria-expanded={open}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <nav className={`bg-cloud px-5 pb-5 pt-2 lg:hidden ${landing ? "mx-4 rounded-3xl shadow-xl ring-1 ring-meadow/10" : "border-t border-meadow/15"}`} aria-label={t.nav.mobile}>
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
