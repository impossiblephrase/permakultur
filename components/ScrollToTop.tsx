"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Mengatur posisi scroll saat pindah halaman:
 * - Klik tautan → halaman baru selalu dibuka dari paling atas. Bawaan Next.js
 *   hanya menggulir sampai awal area isi, sehingga judul tertutup header.
 * - Tombol Back/Forward → kembali ke posisi scroll terakhir di halaman itu.
 */
const positions = new Map<string, number>();

export default function ScrollToTop() {
  const pathname = usePathname();
  const fromHistory = useRef(false);
  // Selama transisi berlangsung, Next.js ikut menggeser scroll; gerakan itu jangan dicatat.
  const navigating = useRef(false);

  useEffect(() => {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    let ticking = false;
    const save = () => positions.set(location.pathname, window.scrollY);
    const onScroll = () => {
      if (ticking || navigating.current) return;
      ticking = true;
      requestAnimationFrame(() => { if (!navigating.current) save(); ticking = false; });
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== location.origin || a.pathname === location.pathname) return;
      save();
      navigating.current = true;
    };
    const onPop = () => { fromHistory.current = true; navigating.current = true; };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  useEffect(() => {
    const top = fromHistory.current ? positions.get(pathname) ?? 0 : 0;
    fromHistory.current = false;
    const go = () => window.scrollTo({ top, left: 0, behavior: "instant" });
    go();
    // Ulangi sebentar setelahnya, karena Next.js dan animasi transisi bisa menggeser posisi.
    const raf = requestAnimationFrame(go);
    const timers = [80, 250].map((ms) => window.setTimeout(go, ms));
    const done = window.setTimeout(() => { navigating.current = false; }, 320);
    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); clearTimeout(done); };
  }, [pathname]);

  return null;
}
