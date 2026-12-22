"use client";
import { useState } from "react";
import { Mail, MessageCircle } from "lucide-react";
import { dict, type Lang } from "@/lib/i18n";

/** Formulir tanpa server: pesan disusun di browser lalu dikirim lewat WhatsApp atau aplikasi email pengunjung. */
export default function ContactForm({ lang, whatsapp, email }: { lang: Lang; whatsapp?: string; email?: string }) {
  const t = dict(lang).contact;
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  const text = `${name.trim() ? t.greeting(name.trim()) + "\n\n" : ""}${msg.trim()}`;
  const ready = msg.trim().length > 0;
  const wa = whatsapp ? `https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(text)}` : "";
  const mail = email ? `mailto:${email}?subject=${encodeURIComponent(t.eyebrow)}&body=${encodeURIComponent(text)}` : "";
  const field = "mt-1.5 w-full rounded-2xl bg-cloud px-4 py-3 text-ink ring-1 ring-meadow/15 outline-none transition focus:ring-2 focus:ring-meadow";
  const disabled = "pointer-events-none opacity-50";

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <label className="block text-sm font-semibold">
        {t.name}
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.namePh} autoComplete="name" className={field} />
      </label>
      <label className="block text-sm font-semibold">
        {t.message}
        <textarea value={msg} onChange={(e) => setMsg(e.target.value)} placeholder={t.messagePh} rows={5} className={field} />
      </label>
      <div className="flex flex-wrap gap-3">
        {wa && (
          <a href={ready ? wa : undefined} target="_blank" rel="noopener noreferrer" aria-disabled={!ready} className={`btn btn-primary ${ready ? "" : disabled}`}>
            <MessageCircle className="h-4 w-4" aria-hidden /> {t.send}
          </a>
        )}
        {mail && (
          <a href={ready ? mail : undefined} aria-disabled={!ready} className={`btn btn-ghost text-meadow-dark ${ready ? "" : disabled}`}>
            <Mail className="h-4 w-4" aria-hidden /> {t.sendMail}
          </a>
        )}
      </div>
      <p className="text-sm text-ink-soft">{t.note}</p>
    </form>
  );
}
