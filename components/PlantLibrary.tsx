"use client";
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { Plant } from "@/lib/types";
import { LAYERS, MONTHS } from "@/lib/types";
import { imgSrc } from "@/lib/utils";
import Dropdown from "./Dropdown";

const LAYER_TONE: Record<string, string> = {
  Kanopi: "bg-meadow text-paper",
  "Sub-kanopi": "bg-meadow-soft text-meadow-dark",
  Semak: "bg-bloom-soft text-bloom-dark",
  Herba: "bg-goldenrod-soft text-ink",
  "Penutup tanah": "bg-lavender-soft text-lavender-dark",
  Umbi: "bg-goldenrod text-ink",
  Rambat: "bg-bloom text-paper",
};

// Warna titik di pilihan lapis (lebih pekat daripada warna label agar terlihat)
const LAYER_DOT: Record<string, string> = {
  Kanopi: "bg-meadow",
  "Sub-kanopi": "bg-meadow/45",
  Semak: "bg-bloom",
  Herba: "bg-goldenrod",
  "Penutup tanah": "bg-lavender",
  Umbi: "bg-[#a67c22]",
  Rambat: "bg-bloom-dark",
};

export default function PlantLibrary({ plants }: { plants: Plant[] }) {
  const [layer, setLayer] = useState("Semua");
  const [month, setMonth] = useState("Semua");
  const [q, setQ] = useState("");

  // Baca ?lapis= dan ?bulan= dari tautan (mis. dari ilustrasi hutan pangan di beranda)
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const l = p.get("lapis"), b = p.get("bulan");
    /* eslint-disable react-hooks/set-state-in-effect */
    if (l && (LAYERS as readonly string[]).includes(l)) setLayer(l);
    if (b && (MONTHS as readonly string[]).includes(b)) setMonth(b);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const list = useMemo(() => {
    const n = q.trim().toLowerCase();
    return plants.filter((p) =>
      (layer === "Semua" || p.layer === layer) &&
      (month === "Semua" || p.plantingMonths.includes(month as Plant["plantingMonths"][number])) &&
      (!n || `${p.name} ${p.latinName} ${p.functions.join(" ")}`.toLowerCase().includes(n)));
  }, [plants, layer, month, q]);

  const select = "rounded-full bg-paper py-2.5 pl-4 pr-9 ring-1 ring-meadow/15 outline-none focus:ring-2 focus:ring-meadow";

  return (
    <>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="relative block">
          <span className="sr-only">Cari tanaman</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama atau fungsi…" className={`w-full !pl-10 ${select}`} />
        </label>
        <Dropdown
          label="Lapis"
          value={layer}
          onChange={setLayer}
          options={[
            { value: "Semua", label: "Semua lapis" },
            ...LAYERS.map((l) => ({ value: l, label: l, dot: LAYER_DOT[l] ?? "bg-meadow" })),
          ]}
        />
        <Dropdown
          label="Bulan tanam"
          value={month}
          onChange={setMonth}
          options={[{ value: "Semua", label: "Semua bulan tanam" }, ...MONTHS.map((m) => ({ value: m, label: m }))]}
        />
      </div>

      <p className="mt-6 text-sm text-ink-soft">{list.length} tanaman</p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => {
          const src = imgSrc(p.image, 700);
          return (
            <article key={p.name} className="raised flex flex-col overflow-hidden rounded-3xl bg-paper ring-1 ring-meadow/10">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {src && <img src={src} alt={p.image?.alt || p.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />}
              <div className="flex flex-1 flex-col p-6">
                <span className={`chip self-start ${LAYER_TONE[p.layer] ?? "bg-meadow-soft"}`}>{p.layer}</span>
                <h3 className="mt-3 text-2xl font-semibold">{p.name}</h3>
                <p className="text-sm italic text-ink-soft">{p.latinName}</p>
                <p className="mt-3 flex-1 text-ink-soft">{p.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {p.functions.map((f) => <span key={f} className="chip bg-cloud text-ink-soft">{f}</span>)}
                </div>
                {/* Kalender tanam mini: 12 kotak bulan */}
                <div className="mt-5" aria-label={`Bulan tanam: ${p.plantingMonths.join(", ")}`}>
                  <p className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                    <span className="font-semibold text-ink">Bulan tanam</span>
                    <span className="text-meadow-dark">{monthRanges(p.plantingMonths)}</span>
                  </p>
                  <div className="grid grid-cols-12 gap-1" aria-hidden="true">
                    {MONTHS.map((m) => (
                      <div key={m} title={m} className={`h-2.5 rounded-full ${p.plantingMonths.includes(m) ? "bg-meadow" : "bg-meadow/10"}`} />
                    ))}
                  </div>
                  <div className="mt-1 grid grid-cols-12 text-center text-[0.65rem] font-semibold text-ink-soft" aria-hidden="true">
                    {MONTHS.map((m) => <span key={m}>{m[0]}</span>)}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

/** ["Oktober","November","Desember"] → "Oktober – Desember"; menggabungkan bulan berurutan, termasuk yang melewati akhir tahun. */
function monthRanges(months: string[]): string {
  const idx = MONTHS.map((m, i) => (months.includes(m) ? i : -1)).filter((i) => i >= 0);
  if (!idx.length) return "Belum ada data";
  if (idx.length === 12) return "Sepanjang tahun";
  // Mulai dari bulan terpilih yang bulan sebelumnya tidak terpilih, agar rentang Nov–Jan tidak terpotong
  const start = idx.find((i) => !idx.includes((i + 11) % 12)) ?? idx[0];
  const order = Array.from({ length: 12 }, (_, k) => (start + k) % 12).filter((i) => idx.includes(i));
  const groups: number[][] = [];
  for (const i of order) {
    const g = groups[groups.length - 1];
    if (g && (g[g.length - 1] + 1) % 12 === i) g.push(i); else groups.push([i]);
  }
  return groups.map((g) => (g.length === 1 ? MONTHS[g[0]] : `${MONTHS[g[0]]} – ${MONTHS[g[g.length - 1]]}`)).join(", ");
}
