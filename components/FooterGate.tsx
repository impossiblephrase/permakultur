"use client";

import { usePathname } from "next/navigation";

/** Footer disembunyikan di halaman muka (hanya hero), tampil di halaman lain. */
export default function FooterGate({ children }: { children: React.ReactNode }) {
  const path = usePathname().replace(/\/+$/, "");
  if (path === "" || path === "/en") return null;
  return <>{children}</>;
}
