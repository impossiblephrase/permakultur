"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CloudRain, Sun } from "lucide-react";
import type { Plant } from "@/lib/types";
import { MONTHS } from "@/lib/types";

/** "Tanam bulan ini": dihitung di browser pengunjung, jadi selalu sesuai bulan berjalan
 *  walaupun situsnya statis dan terakhir di-build berbulan-bulan lalu. */
export default function ThisMonth({ plants }: { plants: Plant[] }) {
  const [m, setM] = useState<number | null>(null);
  useEffect(() => {
    const idx = Number(new Intl.DateTimeFormat("en-US", { month: "numeric", timeZone: "Asia/Jakarta" }).format(new Date())) - 1;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setM(idx);
  }, []);
  if (m === null) return <div className="h-64 animate-pulse rounded-[2rem] bg-meadow/10" />;

  const month = MONTHS[m];
  const rainy = m >= 9 || m <= 2; // Okt–Mar
  const list = plants.filter((p) => p.plantingMonths.includes(month));

  return (
    <div className={`raised rounded-[2rem] p-8 sm:p-10 ${rainy ? "bg-lavender text-paper [--edge:#5f5880]" : "bg-goldenrod text-ink [--edge:#a67c22]"}`}>
      <div className="flex items-center gap-3">
        {rainy ? <CloudRain className="h-8 w-8" /> : <Sun className="h-8 w-8" />}
        <p className="font-semibold uppercase tracking-widest">{month} · musim {rainy ? "hujan" : "kemarau"}</p>
      </div>
      <h2 className="mt-4 text-4xl font-semibold sm:text-5xl">Yang bisa ditanam bulan ini</h2>
      <p className={`mt-3 max-w-xl ${rainy ? "text-paper/85" : "text-ink/80"}`}>
        {rainy
          ? "Tanah sedang lembap. Saat yang tepat untuk menanam pohon, stek, dan tanaman yang butuh banyak air di awal pertumbuhan."
          : "Hujan mulai jarang. Pilih tanaman tahan kering, tutup tanah dengan mulsa tebal, dan siapkan rorak sebelum hujan kembali."}
      </p>
      <div className="mt-6 flex flex-wrap gap-2.5">
        {list.length ? list.map((p) => (
          <Link key={p.name} href={`/tanaman?bulan=${encodeURIComponent(month)}`}
            className={`rounded-full px-4 py-2 font-semibold transition ${rainy ? "bg-paper/15 hover:bg-paper/30" : "bg-ink/10 hover:bg-ink/20"}`}>
            {p.name}
          </Link>
        )) : <span>Belum ada data tanaman untuk bulan ini.</span>}
      </div>
    </div>
  );
}
