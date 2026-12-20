import type { Image } from "./types";
import type { Lang } from "./i18n";

export function formatDate(iso: string, withTime = false, lang: Lang = "id"): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00+07:00` : iso);
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Jakarta",
  }).format(d);
}

export function readingMinutes(markdown: string): number {
  const words = markdown.replace(/[#>*_|\-`]/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/** Hash string kecil yang deterministik, untuk ilustrasi generatif. */
export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function rng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://permakultur.pages.dev").replace(/\/$/, "");

/** URL gambar Contentful yang sudah dikecilkan & dikonversi ke WebP. */
export function imgSrc(img: Image | undefined, w = 1200): string | null {
  if (!img) return null;
  // SVG tidak bisa di-resize oleh layanan gambar Contentful, jadi dipakai apa adanya.
  if (!img.url.includes("ctfassets.net") || /\.svg($|\?)/i.test(img.url)) return img.url;
  return `${img.url}?w=${w}&fm=webp&q=75`;
}
