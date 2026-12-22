import { Pencil } from "lucide-react";
import { getContent } from "@/lib/content";
import type { Lang } from "@/lib/i18n";

const TEXT: Record<Lang, string> = {
  id: "bisa dikelola (add/edit/unpublish [delete]) melalui Contentful CMS",
  en: "can be managed (add/edit/unpublish [delete]) via Contentful CMS",
};

/**
 * Label kecil bergaris putus-putus yang menandai bagian situs yang isinya dikelola lewat Contentful.
 * Tampil bila "Tampilkan petunjuk" di Pengaturan Situs aktif (bawaan: aktif); matikan di sana bila tidak diperlukan.
 */
export default async function CmsHint({ lang, what, className = "" }: { lang: Lang; what?: string; className?: string }) {
  const { settings } = await getContent(lang);
  if (!settings.showCmsHints) return null;
  return (
    <p className={`inline-flex max-w-full items-start gap-1.5 rounded-xl border border-dashed border-meadow/45 bg-paper/90 px-3 py-1.5 text-xs font-medium leading-snug text-meadow-dark shadow-sm ${className}`}>
      <Pencil className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
      <span>{what && <strong className="font-bold">{what}</strong>}{what ? " · " : ""}{TEXT[lang]}</span>
    </p>
  );
}
