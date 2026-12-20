"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Layer, Plant } from "@/lib/types";
import { LAYERS } from "@/lib/types";

const INFO: Record<Layer, { tinggi: string; text: string }> = {
  Kanopi: { tinggi: "> 10 m", text: "Pohon tertinggi yang menangkap sinar matahari paling banyak dan menaungi lapisan di bawahnya." },
  "Sub-kanopi": { tinggi: "3–10 m", text: "Pohon buah berukuran sedang yang tumbuh nyaman di bawah kanopi atau di celahnya." },
  Semak: { tinggi: "1–3 m", text: "Perdu dan semak yang bisa dipangkas rutin, sering kali sumber sayur daun harian." },
  Herba: { tinggi: "< 1 m", text: "Bumbu dapur, tanaman obat, dan bunga penarik serangga baik." },
  "Penutup tanah": { tinggi: "merambat di tanah", text: "Selimut hidup yang menahan air, menekan gulma, dan melindungi tanah dari terik." },
  Umbi: { tinggi: "di dalam tanah", text: "Tanaman yang menyimpan pangan di akar dan rimpang, sekaligus menggemburkan tanah." },
  Rambat: { tinggi: "memanjat", text: "Memanfaatkan ruang vertikal dengan memanjat pohon, pagar, atau para-para." },
};

const G = { meadow: "#476B50", dark: "#34513C", light: "#9DB08F", gold: "#D6A83F", bloom: "#B86F83", lav: "#8B83A8", cloud: "#F2EEDF", ink: "#22332A" };

export default function FoodForest({ plants }: { plants: Plant[] }) {
  const [active, setActive] = useState<Layer>("Kanopi");
  const list = plants.filter((p) => p.layer === active);
  const op = (l: Layer) => (active === l ? 1 : 0.28);
  const layerProps = (l: Layer) => ({
    role: "button" as const,
    tabIndex: 0,
    "aria-label": `Lapis ${l}`,
    "aria-pressed": active === l,
    onClick: () => setActive(l),
    onMouseEnter: () => setActive(l),
    onFocus: () => setActive(l),
    onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setActive(l); } },
    style: { opacity: op(l), transition: "opacity .35s", cursor: "pointer", outline: "none" },
  });

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
      <div className="raised overflow-hidden rounded-[2rem] bg-paper ring-1 ring-meadow/10">
        <svg viewBox="0 0 800 520" className="block h-auto w-full" aria-label="Ilustrasi hutan pangan tujuh lapis">
          <rect width="800" height="430" fill={G.cloud} />
          <circle cx="690" cy="80" r="38" fill={G.gold} opacity=".9" />

          {/* Kanopi */}
          <g {...layerProps("Kanopi")}>
            <rect x="232" y="150" width="26" height="280" rx="6" fill={G.ink} />
            <circle cx="245" cy="135" r="105" fill={G.dark} />
            <circle cx="175" cy="160" r="62" fill={G.meadow} />
            <circle cx="315" cy="150" r="66" fill={G.meadow} />
            <circle cx="250" cy="70" r="55" fill={G.meadow} />
            {[[200, 120], [290, 110], [240, 175], [320, 190], [170, 190]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" fill={G.gold} />)}
          </g>

          {/* Rambat: merambati batang pohon kanopi */}
          <g {...layerProps("Rambat")}>
            <path d="M245 430 C 215 400, 275 370, 245 340 S 215 280, 245 250 S 275 200, 250 185" stroke={G.bloom} strokeWidth="5" fill="none" strokeLinecap="round" />
            {[[228, 405], [262, 365], [226, 300], [262, 262], [232, 222]].map(([x, y], i) => (
              <g key={i}>
                <ellipse cx={x} cy={y} rx="13" ry="7" fill={G.bloom} transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />
                <circle cx={x + (i % 2 ? 14 : -14)} cy={y + 8} r="5" fill={G.lav} />
              </g>
            ))}
          </g>

          {/* Sub-kanopi */}
          <g {...layerProps("Sub-kanopi")}>
            <rect x="557" y="240" width="18" height="190" rx="5" fill={G.ink} />
            <circle cx="566" cy="225" r="68" fill={G.meadow} />
            <circle cx="520" cy="250" r="40" fill={G.light} />
            <circle cx="612" cy="248" r="42" fill={G.light} />
            {[[540, 215], [590, 205], [565, 260], [610, 270]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="9" fill={G.bloom} />)}
            {/* pisang */}
            <rect x="682" y="300" width="12" height="130" rx="4" fill={G.dark} />
            <path d="M688 305 C 650 270, 640 300, 625 320 C 650 315, 670 312, 688 305 Z" fill={G.meadow} />
            <path d="M688 305 C 726 268, 740 296, 756 318 C 730 314, 708 311, 688 305 Z" fill={G.meadow} />
            <path d="M688 305 C 680 262, 696 250, 704 262 C 698 280, 694 292, 688 305 Z" fill={G.light} />
          </g>

          {/* Semak */}
          <g {...layerProps("Semak")}>
            {[[420, 375, 52], [470, 390, 40], [110, 385, 46], [70, 398, 32]].map(([x, y, r], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r={r} fill={i % 2 ? G.light : G.meadow} />
                {Array.from({ length: 4 }, (_, k) => <circle key={`r${k}`} cx={x - r / 2 + k * (r / 3)} cy={y - r / 3 + (k % 2) * 12} r="5" fill={G.bloom} />)}
              </g>
            ))}
          </g>

          {/* Herba */}
          <g {...layerProps("Herba")}>
            {[330, 350, 372, 520, 540, 150, 170, 640, 760].map((x, i) => (
              <g key={i}>
                <path d={`M${x} 430 L${x - 6} 392 M${x} 430 L${x + 5} 388 M${x} 430 L${x} 384`} stroke={G.meadow} strokeWidth="4" strokeLinecap="round" />
                <circle cx={x} cy="382" r="6" fill={i % 3 === 0 ? G.lav : i % 3 === 1 ? G.gold : G.bloom} />
              </g>
            ))}
          </g>

          {/* Tanah */}
          <rect y="430" width="800" height="90" fill={G.ink} />

          {/* Penutup tanah */}
          <g {...layerProps("Penutup tanah")}>
            <path d="M0 432 C 40 414, 80 434, 120 420 S 200 432, 240 420 S 320 434, 360 420 S 440 432, 480 420 S 560 434, 600 420 S 680 432, 720 420 S 780 430, 800 424 V 440 H 0 Z" fill={G.light} />
            {Array.from({ length: 18 }, (_, i) => <ellipse key={i} cx={20 + i * 45} cy={422 + (i % 2) * 5} rx="11" ry="6" fill={G.meadow} />)}
          </g>

          {/* Umbi */}
          <g {...layerProps("Umbi")}>
            {[[90, 470], [380, 478], [470, 462], [620, 480], [720, 468]].map(([x, y], i) => (
              <g key={i}>
                <path d={`M${x} 440 L${x} ${y - 12}`} stroke={G.gold} strokeWidth="2" />
                <ellipse cx={x} cy={y} rx="22" ry="12" fill={i % 2 ? G.bloom : G.gold} transform={`rotate(${i % 2 ? 20 : -15} ${x} ${y})`} />
              </g>
            ))}
            {[[180, 470], [300, 488], [540, 495]].map(([x, y], i) => <path key={i} d={`M${x} 440 C ${x - 10} ${y - 10}, ${x + 14} ${y}, ${x} ${y + 14}`} stroke={G.cloud} strokeWidth="2" fill="none" opacity=".5" />)}
          </g>
        </svg>
      </div>

      <div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Pilih lapis">
          {LAYERS.map((l, i) => (
            <button key={l} role="tab" aria-selected={active === l} onClick={() => setActive(l)}
              className={`raised-sm chip !px-3.5 !py-1.5 !text-[0.85rem] ${active === l ? "bg-meadow text-paper" : "bg-paper text-ink ring-1 ring-meadow/15 hover:bg-meadow-soft"}`}>
              <span className="opacity-60">{i + 1}</span> {l}
            </button>
          ))}
        </div>

        <div key={active} className="raised mt-6 rounded-3xl bg-paper p-6 ring-1 ring-meadow/10" aria-live="polite">
          <p className="text-sm font-semibold uppercase tracking-widest text-bloom-dark">Lapis {LAYERS.indexOf(active) + 1} · {INFO[active].tinggi}</p>
          <h3 className="mt-1 text-3xl font-semibold">{active}</h3>
          <p className="mt-2 text-ink-soft">{INFO[active].text}</p>
          {list.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {list.map((p) => (
                <li key={p.name} className="flex items-baseline justify-between gap-3 border-b border-dashed border-meadow/20 pb-2">
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-right text-sm italic text-ink-soft">{p.latinName}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-ink-soft">Belum ada tanaman untuk lapis ini di pustaka.</p>
          )}
          <Link href={`/tanaman?lapis=${encodeURIComponent(active)}`} className="mt-5 inline-flex items-center gap-1.5 font-semibold text-meadow hover:gap-2.5 transition-all">
            Lihat di pustaka tanaman <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
