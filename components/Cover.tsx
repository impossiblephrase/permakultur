import { imgSrc } from "@/lib/content";
import type { Image } from "@/lib/types";
import MeadowArt from "./MeadowArt";

/** Foto dari Contentful kalau ada; kalau belum, ilustrasi generatif. */
export default function Cover({
  image, seed, variant, className = "", width = 1200, eager = false,
}: { image?: Image; seed: string; variant?: string; className?: string; width?: number; eager?: boolean }) {
  const src = imgSrc(image, width);
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={image?.alt ?? ""} className={`h-full w-full object-cover ${className}`} loading={eager ? "eager" : "lazy"} />;
  }
  return <MeadowArt seed={seed} variant={variant} className={`h-full w-full ${className}`} />;
}
