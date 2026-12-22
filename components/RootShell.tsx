import type { Metadata } from "next";
import { ViewTransition } from "react";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "../app/globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FooterGate from "@/components/FooterGate";
import ScrollToTop from "@/components/ScrollToTop";
import { getContent } from "@/lib/content";
import { alternates, dict, localePath, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/utils";

/** Metadata dasar per bahasa; halaman mengisi judul & alternates miliknya sendiri. */
export async function shellMetadata(lang: Lang): Promise<Metadata> {
  const { settings: s } = await getContent(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${s.siteName} · ${s.tagline}`, template: `%s · ${s.siteName}` },
    description: s.heroSubtitle,
    openGraph: { title: s.siteName, description: s.heroSubtitle, type: "website", locale: dict(lang).ogLocale },
    alternates: alternates(lang, "/"),
  };
}

/** Root layout bersama. Tiap bahasa punya root layout sendiri supaya <html lang> benar sejak HTML pertama. */
export default async function RootShell({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const t = dict(lang);
  const { settings, source, pages } = await getContent(lang);
  const menuPages = pages.filter((p) => p.showInMenu).map((p) => ({ href: localePath(lang, `/${p.slug}`), label: p.title }));
  return (
    <html lang={t.htmlLang} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain min-h-screen">
        <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-meadow focus:px-4 focus:py-2 focus:text-paper">{t.skip}</a>
        <Header siteName={settings.siteName} lang={lang} extraNav={menuPages} />
        <main id="isi">
          {/* Saat pindah halaman: isi lama memudar keluar, isi baru masuk sambil naik perlahan */}
          <ViewTransition default="page">
            <div>{children}</div>
          </ViewTransition>
        </main>
        <ScrollToTop />
        <FooterGate><Footer s={settings} lang={lang} pages={menuPages} /></FooterGate>
        {source === "demo" && (
          <div className="fixed bottom-4 left-4 z-50 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cloud shadow-lg" title={t.demo.title}>
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-goldenrod align-middle" />{t.demo.badge}
          </div>
        )}
      </body>
    </html>
  );
}
