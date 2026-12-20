import Link from "next/link";
import { AtSign, Mail, MapPin, MessageCircle } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { LogoMark } from "./Logo";
import HomeLink from "./HomeLink";

export default function Footer({ s, pages = [] }: { s: SiteSettings; pages?: { href: string; label: string }[] }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mt-24 overflow-hidden bg-meadow-dark text-cloud">
      {/* Siluet rumput di tepi atas footer */}
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="absolute -top-px left-0 h-8 w-full" aria-hidden="true">
        <path d="M0 0 H1200 V8 C1100 30 1000 4 900 18 S700 34 600 14 S400 2 300 22 S100 30 0 10 Z" fill="#F2EEDF" />
      </svg>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pb-10 pt-20 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <HomeLink label={`${s.siteName}, ke beranda`} className="inline-flex items-center gap-3 rounded-full transition-opacity hover:opacity-85">
            <LogoMark className="h-11 w-11" />
            <span className="font-display text-2xl font-semibold">{s.siteName}</span>
          </HomeLink>
          <p className="mt-4 max-w-sm text-cloud/80">{s.tagline}</p>
        </div>

        <div>
          <h2 className="font-display text-lg text-goldenrod">Jelajahi</h2>
          <ul className="mt-3 space-y-2 text-cloud/85">
            <li><Link className="hover:text-goldenrod" href="/artikel">Artikel</Link></li>
            <li><Link className="hover:text-goldenrod" href="/tanaman">Pustaka Tanaman</Link></li>
            <li><Link className="hover:text-goldenrod" href="/kegiatan">Kegiatan</Link></li>
            <li><Link className="hover:text-goldenrod" href="/tentang">Tentang Kami & 12 Prinsip</Link></li>
            {pages.map((p) => <li key={p.href}><Link className="hover:text-goldenrod" href={p.href}>{p.label}</Link></li>)}
          </ul>
        </div>

        <div>
          <h2 className="font-display text-lg text-goldenrod">Hubungi kami</h2>
          <ul className="mt-3 space-y-2.5 text-cloud/85">
            {s.address && <li className="flex gap-2.5"><MapPin className="mt-1 h-4 w-4 shrink-0" />{s.address}</li>}
            {s.email && <li className="flex gap-2.5"><Mail className="mt-1 h-4 w-4 shrink-0" /><a className="hover:text-goldenrod" href={`mailto:${s.email}`}>{s.email}</a></li>}
            {s.whatsapp && <li className="flex gap-2.5"><MessageCircle className="mt-1 h-4 w-4 shrink-0" /><a className="hover:text-goldenrod" href={`https://wa.me/${s.whatsapp}`}>WhatsApp</a></li>}
            {s.instagram && <li className="flex gap-2.5"><AtSign className="mt-1 h-4 w-4 shrink-0" /><a className="hover:text-goldenrod" href={`https://instagram.com/${s.instagram}`}>{s.instagram}</a></li>}
          </ul>
        </div>
      </div>
      <div className="border-t border-cloud/15 py-5 text-center text-sm text-cloud/60">
        © {year} {s.siteName} · Konten boleh disebarkan ulang dengan menyebut sumber.
      </div>
    </footer>
  );
}
