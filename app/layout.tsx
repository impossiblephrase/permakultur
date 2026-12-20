import type { Metadata } from "next";
import { ViewTransition } from "react";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollToTop from "@/components/ScrollToTop";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/utils";

export async function generateMetadata(): Promise<Metadata> {
  const { settings: s } = await getContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${s.siteName} · ${s.tagline}`, template: `%s · ${s.siteName}` },
    description: s.heroSubtitle,
    openGraph: { title: s.siteName, description: s.heroSubtitle, type: "website", locale: "id_ID" },
    alternates: { types: { "application/rss+xml": "/feed.xml" } },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { settings, source, pages } = await getContent();
  const menuPages = pages.filter((p) => p.showInMenu).map((p) => ({ href: `/${p.slug}`, label: p.title }));
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain min-h-screen">
        <a href="#isi" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-meadow focus:px-4 focus:py-2 focus:text-paper">Langsung ke isi</a>
        <Header siteName={settings.siteName} extraNav={menuPages} />
        <main id="isi">
          {/* Saat pindah halaman: isi lama memudar keluar, isi baru masuk sambil naik perlahan */}
          <ViewTransition default="page">
            <div>{children}</div>
          </ViewTransition>
        </main>
        <ScrollToTop />
        <Footer s={settings} pages={menuPages} />
        {source === "demo" && (
          <div className="fixed bottom-4 left-4 z-50 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-cloud shadow-lg" title="Isi CONTENTFUL_SPACE_ID & CONTENTFUL_ACCESS_TOKEN untuk memakai konten asli">
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-goldenrod align-middle" />Mode demo · konten contoh
          </div>
        )}
      </body>
    </html>
  );
}
