"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Article } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { ArticleCard } from "./Cards";
import { dict, type Lang } from "@/lib/i18n";

export default function ArticleBrowser({ articles, lang }: { articles: Article[]; lang: Lang }) {
  const t = dict(lang);
  const [cat, setCat] = useState<string>("Semua");
  const [q, setQ] = useState("");
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return articles.filter((a) =>
      (cat === "Semua" || a.category === cat) &&
      (!needle || `${a.title} ${a.excerpt} ${a.body}`.toLowerCase().includes(needle)));
  }, [articles, cat, q]);

  return (
    <>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {["Semua", ...CATEGORIES].map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`raised-sm chip !px-4 !py-2 !text-sm ${cat === c ? "bg-meadow text-paper" : "bg-paper text-ink ring-1 ring-meadow/15 hover:bg-meadow-soft"}`}>
              {c === "Semua" ? t.articles.all : t.category[c as keyof typeof t.category]}
            </button>
          ))}
        </div>
        <label className="relative block md:w-72">
          <span className="sr-only">{t.articles.search}</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.articles.searchPlaceholder}
            className="w-full rounded-full bg-paper py-2.5 pl-10 pr-4 ring-1 ring-meadow/15 outline-none focus:ring-2 focus:ring-meadow" />
        </label>
      </div>

      {list.length ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((a) => <ArticleCard key={a.slug} a={a} lang={lang} />)}
        </div>
      ) : (
        <p className="mt-10 rounded-3xl bg-paper p-8 text-center text-ink-soft ring-1 ring-meadow/10">{t.articles.empty}</p>
      )}
    </>
  );
}
