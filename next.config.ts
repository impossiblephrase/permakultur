import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Hasil build berupa HTML/CSS/JS statis di folder `out/`, bisa di-host gratis di mana saja.
  output: "export",
  // /artikel/judul → /artikel/judul/index.html (paling aman untuk hosting statis)
  trailingSlash: true,
  images: { unoptimized: true },
  // Transisi halus antarhalaman memakai View Transitions bawaan browser (lihat app/globals.css).
  // globalNotFound: 404 untuk situs dengan dua root layout (Indonesia & Inggris).
  experimental: { viewTransition: true, globalNotFound: true },
  // Mengizinkan `npm run dev` dibuka dari perangkat lain di jaringan rumah (mis. http://192.168.18.10:3000).
  // Tanpa ini Next 16 memblokir JavaScript mode dev, sehingga halaman tampak kosong.
  allowedDevOrigins: ["192.168.18.10", "192.168.*.*", "*.local"],
};

export default nextConfig;
