"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { localePath, type Lang } from "@/lib/i18n";

/** Tautan ke beranda. Kalau sudah di beranda, cukup gulir halus ke paling atas. */
export default function HomeLink({ className, children, label, lang }: { className?: string; children: React.ReactNode; label?: string; lang: Lang }) {
  const home = localePath(lang, "/");
  const path = usePathname();
  return (
    <Link
      href={home}
      aria-label={label}
      className={className}
      onClick={(e) => {
        if ((path.replace(/\/$/, "") || "/") === (home.replace(/\/$/, "") || "/")) {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      {children}
    </Link>
  );
}
