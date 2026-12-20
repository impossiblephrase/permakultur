"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Tautan ke beranda. Kalau sudah di beranda, cukup gulir halus ke paling atas. */
export default function HomeLink({ className, children, label }: { className?: string; children: React.ReactNode; label?: string }) {
  const path = usePathname();
  return (
    <Link
      href="/"
      aria-label={label}
      className={className}
      onClick={(e) => {
        if ((path.replace(/\/$/, "") || "/") === "/") {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      {children}
    </Link>
  );
}
