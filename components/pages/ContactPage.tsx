import { AtSign, Mail, MapPin, MessageCircle } from "lucide-react";
import { getContent } from "@/lib/content";
import { dict, type Lang } from "@/lib/i18n";
import PageHead from "@/components/PageHead";
import CmsHint from "@/components/CmsHint";
import ContactForm from "@/components/ContactForm";

export default async function ContactPage({ lang }: { lang: Lang }) {
  const t = dict(lang).contact;
  const { settings: s, heads } = await getContent(lang);
  const items = [
    s.whatsapp && { icon: MessageCircle, label: t.whatsapp, value: `+${s.whatsapp.replace(/\D/g, "")}`, href: `https://wa.me/${s.whatsapp.replace(/\D/g, "")}` },
    s.email && { icon: Mail, label: t.email, value: s.email, href: `mailto:${s.email}` },
    s.instagram && { icon: AtSign, label: t.instagram, value: `@${s.instagram.replace(/^@/, "")}`, href: `https://instagram.com/${s.instagram.replace(/^@/, "")}` },
    s.address && { icon: MapPin, label: t.address, value: s.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string }[];

  return (
    <>
      <PageHead eyebrow={heads.kontak.eyebrow} title={heads.kontak.title} lead={heads.kontak.lead}>
        <CmsHint lang={lang} what="Label, judul, dan pengantar halaman" className="mt-6" />
      </PageHead>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[1fr_1.1fr]">
        <ul className="grid content-start gap-4">
          <li><CmsHint lang={lang} what="WhatsApp, email, Instagram, alamat" /></li>
          {items.length === 0 && <li className="rounded-3xl bg-paper p-6 text-ink-soft ring-1 ring-meadow/10">{t.noChannel}</li>}
          {items.map((c) => (
            <li key={c.label}>
              <a href={c.href} target={c.href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer"
                className="raised flex items-center gap-4 rounded-3xl bg-paper p-5 ring-1 ring-meadow/10 transition-transform hover:-translate-y-0.5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-meadow text-paper"><c.icon className="h-6 w-6" aria-hidden /></span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-bloom-dark">{c.label}</span>
                  <span className="block break-words text-lg font-semibold text-ink">{c.value}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
        <div className="raised rounded-[2rem] bg-paper p-6 ring-1 ring-meadow/10 sm:p-8">
          <h2 className="text-2xl font-semibold">{t.formTitle}</h2>
          <div className="mt-5"><ContactForm lang={lang} whatsapp={s.whatsapp} email={s.email} /></div>
        </div>
      </section>
    </>
  );
}
