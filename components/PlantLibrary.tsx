"use client";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Search, X } from "lucide-react";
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

/** Indeks bulan sekarang (0–11) di browser; -1 saat build/server agar HTML statis tidak "membeku" di bulan build. */
const noopSubscribe = () => () => {};
function useCurrentMonth() {
  return useSyncExternalStore(noopSubscribe, () => new Date().getMonth(), () => -1);
}

export default function PlantLibrary({ plants }: { plants: Plant[] }) {
  const [layer, setLayer] = useState("Semua");
  const [month, setMonth] = useState("Semua");
  const [q, setQ] = useState("");
  const now = useCurrentMonth();
  const nowName = now >= 0 ? MONTHS[now] : null;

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

  const hasFilter = layer !== "Semua" || month !== "Semua" || q.trim() !== "";
  const reset = () => { setLayer("Semua"); setMonth("Semua"); setQ(""); };

  const select = "rounded-full text-[0.95rem] bg-paper py-2.5 pl-4 pr-9 ring-1 ring-meadow/15 outline-none focus:ring-2 focus:ring-meadow";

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
          options={[{ value: "Semua", label: "Semua bulan tanam" }, ...MONTHS.map((m) => ({ value: m, label: m === nowName ? `${m} · bulan ini` : m }))]}
        />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-ink-soft">
        <p className="flex items-center gap-3" aria-live="polite">
          <span>{hasFilter ? <><strong className="font-semibold text-ink">{list.length}</strong> dari {plants.length} tanaman</> : `${plants.length} tanaman`}</span>
          {hasFilter && (
            <button type="button" onClick={reset} className="inline-flex items-center gap-1 rounded-full bg-paper px-3 py-1 font-semibold text-meadow-dark ring-1 ring-meadow/20 transition hover:bg-meadow-soft/60 focus-visible:outline-2 focus-visible:outline-meadow">
              <X className="h-3.5 w-3.5" aria-hidden /> Hapus filter
            </button>
          )}
        </p>
        {nowName && (
          <p className="flex items-center gap-2">
            <span className="inline-block h-2.5 w-5 rounded-full bg-meadow/10 outline-2 outline-offset-2 outline-goldenrod" aria-hidden />
            Bingkai emas = bulan ini ({nowName})
          </p>
        )}
      </div>

      {list.length === 0 && (
        <div className="mt-6 rounded-3xl bg-paper p-10 text-center ring-1 ring-meadow/10">
          <p className="font-display text-2xl font-semibold">Belum ada tanaman yang cocok</p>
          <p className="mt-2 text-ink-soft">Coba kata kunci lain atau longgarkan filternya.</p>
          <button type="button" onClick={reset} className="btn btn-gold mt-5">Hapus filter</button>
        </div>
      )}

      <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => {
          const src = imgSrc(p.image, 700);
          const plantNow = !!nowName && p.plantingMonths.includes(nowName as Plant["plantingMonths"][number]);
          return (
            <article key={p.name} className="raised flex flex-col overflow-hidden rounded-3xl bg-paper ring-1 ring-meadow/10">
              <div className={`h-1.5 ${LAYER_DOT[p.layer] ?? "bg-meadow"}`} aria-hidden />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {src && <img src={src} alt={p.image?.alt || p.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />}
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`chip ${LAYER_TONE[p.layer] ?? "bg-meadow-soft"}`}>{p.layer}</span>
                  {plantNow && <span className="chip bg-goldenrod text-ink">Waktunya tanam</span>}
                </div>
                <h3 className="mt-3 text-xl font-semibold sm:text-[1.375rem]">{p.name}</h3>
                <p className="text-sm italic text-ink-soft">{p.latinName}</p>
                <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-ink-soft">{p.description}</p>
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
                      <div key={m} title={m === nowName ? `${m} (bulan ini)` : m} className={`h-2.5 rounded-full ${p.plantingMonths.includes(m) ? "bg-meadow" : "bg-meadow/10"} ${m === nowName ? "outline-2 outline-offset-2 outline-goldenrod" : ""}`} />
                    ))}
                  </div>
                  <div className="mt-1 grid grid-cols-12 text-center text-[0.65rem] font-semibold text-ink-soft" aria-hidden="true">
                    {MONTHS.map((m) => <span key={m} className={m === nowName ? "text-ink" : ""}>{m[0]}</span>)}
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
