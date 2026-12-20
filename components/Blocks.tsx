import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUpRight } from "lucide-react";
import type { Block } from "@/lib/types";
import { imgSrc } from "@/lib/utils";
import { dict, type Lang } from "@/lib/i18n";

/** Teks Markdown dengan gaya bacaan situs. */
export function Prose({ children, className = "" }: { children: string; className?: string }) {
  return (
    <div className={`prose prose-meadow ${className || "max-w-none"}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  );
}

const isExternal = (url: string) => /^https?:\/\//.test(url);

function BlockView({ b, lang }: { b: Block; lang: Lang }) {
  switch (b.type) {
    case "text":
      return (
        <section className="max-w-3xl">
          {b.heading && <h2 className="mb-4 text-3xl font-semibold">{b.heading}</h2>}
          <Prose>{b.body}</Prose>
        </section>
      );

    case "image": {
      const src = imgSrc(b.image, 1600);
      if (!src) return null;
      return (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={b.image?.alt ?? ""} loading="lazy" className="raised w-full rounded-[2rem] ring-1 ring-meadow/10" />
          {b.caption && <figcaption className="mt-3 text-sm text-ink-soft">{b.caption}</figcaption>}
        </figure>
      );
    }

    case "gallery":
      return (
        <section>
          {b.heading && <h2 className="mb-6 text-3xl font-semibold">{b.heading}</h2>}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3">
            {b.images.map((img, i) => (
              <a key={i} href={imgSrc(img, 2000) ?? "#"} target="_blank" rel="noopener noreferrer"
                className="raised group block overflow-hidden rounded-2xl ring-1 ring-meadow/10" title={img.alt || dict(lang).blocks.openImage}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imgSrc(img, 800) ?? ""} alt={img.alt} loading="lazy"
                  className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.04]" />
              </a>
            ))}
          </div>
        </section>
      );

    case "callout":
      return (
        <section>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-meadow px-8 py-12 text-paper sm:px-12">
            <h2 className="max-w-2xl text-3xl font-semibold sm:text-4xl">{b.heading}</h2>
            {b.body && <p className="mt-3 max-w-2xl text-paper/85">{b.body}</p>}
            {b.buttonLabel && b.buttonUrl && (
              <a href={b.buttonUrl} {...(isExternal(b.buttonUrl) ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className="btn btn-gold mt-7">
                {b.buttonLabel} {isExternal(b.buttonUrl) && <ArrowUpRight className="h-4 w-4" />}
              </a>
            )}
          </div>
        </section>
      );
  }
}

export default function Blocks({ blocks, lang }: { blocks: Block[]; lang: Lang }) {
  return <div className="space-y-16">{blocks.map((b, i) => <BlockView key={i} b={b} lang={lang} />)}</div>;
}
