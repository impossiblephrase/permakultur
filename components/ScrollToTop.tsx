"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Mengatur posisi scroll saat pindah halaman:
 * - Klik tautan → halaman baru selalu dibuka dari paling atas. Bawaan Next.js
 *   hanya menggulir sampai awal area isi, sehingga judul tertutup header.
 * - Tombol Back/Forward → kembali ke posisi scroll terakhir di halaman itu.
 *
 * Scroll dilakukan SEKALI di useLayoutEffect, yaitu sebelum browser mengambil
 * gambar halaman baru untuk animasi transisi. Jadi tidak ada scroll yang terjadi
 * di tengah animasi; Safari iOS bisa "melorot" (overscroll) kalau itu terjadi.
 * Komponen ini diletakkan SETELAH <main> agar efeknya berjalan setelah
 * pengaturan scroll bawaan Next.js, sehingga hasil akhirnya milik kita.
 */
const positions = new Map<string, number>();

export default function ScrollToTop() {
  const pathname = usePathname();
  const fromHistory = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    let ticking = false;
    const save = () => positions.set(location.pathname, window.scrollY);
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => { save(); ticking = false; });
    };
    // Catat posisi tepat saat tautan diklik, sebelum apa pun menggeser halaman.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && a.target !== "_blank" && a.origin === location.origin) save();
    };
    const onPop = () => { fromHistory.current = true; };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useLayoutEffect(() => {
    const restoring = fromHistory.current;
    fromHistory.current = false;
    const top = restoring ? positions.get(pathname) ?? 0 : 0;
    // Simpan target lebih dulu, supaya event scroll susulan tidak menimpa catatan halaman ini.
    positions.set(pathname, top);
    window.scrollTo(0, top);
  }, [pathname]);

  return null;
}
