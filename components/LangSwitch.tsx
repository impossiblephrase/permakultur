"use client";
import { usePathname } from "next/navigation";
import { LANGS, dict, pagePath, parsePath, type Lang } from "@/lib/i18n";

const LABEL: Record<Lang, { short: string; name: string }> = {
  id: { short: "ID", name: "Bahasa Indonesia" },
  en: { short: "EN", name: "English" },
};

/** Pilihan bahasa. Memakai <a> biasa (bukan <Link>) karena tiap bahasa punya root layout sendiri,
 *  jadi berpindah bahasa memang memuat ulang halaman. */
export default function LangSwitch({ lang, className = "" }: { lang: Lang; className?: string }) {
  const { path } = parsePath(usePathname() || "/");
  const t = dict(lang).langSwitch;
  return (
    <div role="group" aria-label={t.label} className={`inline-flex items-center rounded-full bg-paper p-0.5 text-[0.8rem] font-bold ring-1 ring-meadow/15 ${className}`}>
      {LANGS.map((l) => {
        const on = l === lang;
        return (
          <a key={l} href={pagePath(l, path)}
            lang={l} hrefLang={l} aria-current={on ? "true" : undefined} title={LABEL[l].name}
            className={`rounded-full px-2.5 py-1.5 transition-colors ${on ? "bg-meadow text-paper" : "text-ink-soft hover:bg-meadow-soft"}`}>
            <span aria-hidden>{LABEL[l].short}</span>
            <span className="sr-only">{LABEL[l].name}</span>
          </a>
        );
      })}
    </div>
  );
}
