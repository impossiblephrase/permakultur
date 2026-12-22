"use client";
import { memo, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { CloudRain, Compass, Pause, Play } from "lucide-react";
import { hash, rng } from "@/lib/utils";
import { dict, type Lang } from "@/lib/i18n";

/**
 * Lanskap permakultur yang hidup (pengganti ilustrasi statis di beranda).
 *  • Seharian: subuh → pagi → siang → sore → magrib → malam (mulai dari jam pengunjung).
 *  • Geser waktu, jeda/putar, tombol Hujan (air mengalir lewat parit ke kolam),
 *    tombol Lihat rancangan (zona 0–2, lintasan matahari, aliran air).
 *  • Ketuk tanah untuk menanam.
 * Semua digambar dengan SVG + CSS; warna siang/malam dihitung di JS tanpa merender ulang React.
 */

const W = 600, H = 480;
type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB) => `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

// Langit sepanjang hari: jam, warna atas, warna bawah, warna matahari, tingkat gelap (0 = terang, 1 = malam)
const KEYS = [
  { h: 0, top: "#1d2342", bot: "#343b62", sun: "#D6A83F", night: 1 },
  { h: 4.5, top: "#262c4e", bot: "#4a4670", sun: "#D6A83F", night: 0.9 },
  { h: 5.6, top: "#8B83A8", bot: "#E9B49B", sun: "#E58E6B", night: 0.35 },
  { h: 6.8, top: "#CBD6CB", bot: "#F3E2BE", sun: "#E3A24D", night: 0.05 },
  { h: 9, top: "#DCE6D6", bot: "#F7F3E6", sun: "#D6A83F", night: 0 },
  { h: 15, top: "#DCE6D6", bot: "#F7F3E6", sun: "#D6A83F", night: 0 },
  { h: 16.8, top: "#D9D6C4", bot: "#F5DFB4", sun: "#E3A24D", night: 0.05 },
  { h: 17.8, top: "#8B83A8", bot: "#E49A86", sun: "#E0745F", night: 0.35 },
  { h: 18.8, top: "#3d4068", bot: "#7a6485", sun: "#C85F55", night: 0.8 },
  { h: 20, top: "#232948", bot: "#3a4166", sun: "#D6A83F", night: 1 },
  { h: 24, top: "#1d2342", bot: "#343b62", sun: "#D6A83F", night: 1 },
].map((k) => ({ ...k, topC: hex(k.top), botC: hex(k.bot), sunC: hex(k.sun) }));

// Warna daratan (siang). Malam dan hujan mencampurnya ke warna gelap/abu.
const LAND: Record<string, string> = {
  hill1: "#C9D3BC", hill2: "#9DB08F", hill3: "#476B50", crownA: "#34513C", crownB: "#5B8561",
  trunk: "#7B6048", wall: "#F2EEDF", roof: "#B86F83", pond: "#A9A3C2", soil: "#A67C22", sprout: "#6E9672",
  stem: "#34513C", bloom: "#B86F83", gold: "#D6A83F", lav: "#8B83A8", white: "#FAF8F1", cloud: "#FAF8F1",
  water: "#8B83A8", rain: "#B8B2D0", raincloud: "#8E93A8", ink: "#22332A",
};
const LAND_C = Object.fromEntries(Object.entries(LAND).map(([k, v]) => [k, hex(v)])) as Record<string, RGB>;
const NIGHT_TINT = hex("#1b2342"), RAIN_TINT = hex("#7f8798");

function sample(h: number) {
  let i = 0;
  while (i < KEYS.length - 2 && h >= KEYS[i + 1].h) i++;
  const a = KEYS[i], b = KEYS[i + 1], f = clamp((h - a.h) / (b.h - a.h));
  return { top: mix(a.topC, b.topC, f), bot: mix(a.botC, b.botC, f), sun: mix(a.sunC, b.sunC, f), night: a.night + (b.night - a.night) * f };
}

function apply(root: HTMLElement, svg: SVGSVGElement, minutes: number, rainK: number) {
  const h = minutes / 60;
  const k = sample(h);
  const q = (id: string) => svg.querySelector(`[data-hs="${id}"]`) as SVGElement | null;
  const set = (id: string, attr: string, val: string) => q(id)?.setAttribute(attr, val);

  const gray = rainK * 0.4;
  set("top", "stop-color", css(mix(k.top, RAIN_TINT, gray)));
  set("bot", "stop-color", css(mix(k.bot, RAIN_TINT, gray)));

  // Matahari: terbit 06.00, terbenam 18.00
  const ps = (h - 6) / 12;
  const sunOn = ps > -0.07 && ps < 1.07;
  const sx = 40 + 520 * ps, sy = 300 - Math.sin(Math.PI * clamp(ps)) * 215;
  q("sun")?.setAttribute("transform", `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`);
  set("sun", "opacity", sunOn ? String(1 - rainK * 0.75) : "0");
  set("sundisc", "fill", css(k.sun));

  // Bulan: terbit 18.00, terbenam 06.00
  const pm = (((h - 18) % 24) + 24) % 24 / 12;
  const moonOn = pm < 1.07;
  const mx = 40 + 520 * pm, my = 300 - Math.sin(Math.PI * clamp(pm)) * 215;
  q("moon")?.setAttribute("transform", `translate(${mx.toFixed(1)} ${my.toFixed(1)})`);
  set("moon", "opacity", moonOn ? String(clamp((k.night - 0.12) / 0.5) * (1 - rainK * 0.8)) : "0");

  set("stars", "opacity", String(smooth(0.35, 0.9, k.night) * (1 - rainK)));
  set("flies", "opacity", String(smooth(0.55, 0.95, k.night) * (1 - rainK)));
  set("birds", "opacity", String((1 - k.night) * (1 - rainK)));

  const glow = smooth(0.25, 0.8, k.night);
  q("win")?.setAttribute("style", `fill:${css(mix(hex("#CFD6C2"), hex("#FFD36B"), glow))}`);
  set("halo", "opacity", String(glow * 0.6));

  const nn = k.night * 0.58;
  for (const key in LAND_C) {
    const dayC = mix(LAND_C[key], RAIN_TINT, rainK * (key === "raincloud" ? 0 : 0.2));
    root.style.setProperty(`--hs-${key}`, css(mix(dayC, NIGHT_TINT, nn)));
  }
}

const subReduced = (cb: () => void) => {
  const m = window.matchMedia("(prefers-reduced-motion: reduce)");
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

const phaseKey = (h: number) =>
  h < 4.5 ? "night" : h < 5.75 ? "fajr" : h < 10 ? "morning" : h < 15 ? "noon" : h < 17.5 ? "afternoon" : h < 18.9 ? "maghrib" : "evening";
const pad = (n: number) => String(n).padStart(2, "0");

// ── Bentuk-bentuk tetap ──────────────────────────────────────────────────────
const HILL1 = `M0 250 C 120 198, 240 238, 330 214 S 520 188, ${W} 224 L${W} ${H} L0 ${H}Z`;
const HILL2 = `M0 300 C 110 262, 230 292, 340 268 S 520 256, ${W} 286 L${W} ${H} L0 ${H}Z`;
const HILL3 = `M0 352 C 130 320, 260 348, 380 330 S 540 320, ${W} 338 L${W} ${H} L0 ${H}Z`;
const SUN_ARC = Array.from({ length: 21 }, (_, i) => {
  const p = i / 20;
  return `${i ? "L" : "M"}${(40 + 520 * p).toFixed(1)} ${(300 - Math.sin(Math.PI * p) * 215).toFixed(1)}`;
}).join(" ");
const POND = { cx: 168, cy: 376, rx: 72, ry: 18 };
const FLOWS = [
  "M 52 292 C 68 312, 92 330, 112 364",
  "M 310 280 C 292 312, 244 336, 218 364",
  "M 190 300 C 186 324, 178 340, 172 358",
];

const r = rng(hash("hero-permakultur"));
const FLOWER_COLORS = ["bloom", "gold", "lav", "white"];
const FLOWERS = (() => {
  const out: { x: number; y: number; h: number; c: string; r: number; d: number }[] = [];
  let guard = 0;
  while (out.length < 26 && guard++ < 400) {
    const x = 14 + r() * (W - 28), y = 360 + r() * 108;
    const inPond = ((x - POND.cx) / (POND.rx + 14)) ** 2 + ((y - POND.cy) / (POND.ry + 12)) ** 2 < 1;
    const inBeds = x > 424 && x < 596 && y < 392;
    if (inPond || inBeds) continue;
    out.push({ x, y, h: 16 + r() * 26, c: FLOWER_COLORS[Math.floor(r() * 4)], r: 3.6 + r() * 2.6, d: r() * 4 });
  }
  return out;
})();
const STARS = Array.from({ length: 40 }, () => ({ x: 14 + r() * 572, y: 14 + r() * 190, s: 0.7 + r() * 1.3, t: r() < 0.25 }));
const DROPS = Array.from({ length: 44 }, () => ({ x: r() * (W + 60), d: r() * 1.1, s: 0.75 + r() * 0.5 }));
const FLIES = Array.from({ length: 10 }, () => ({ x: 20 + r() * 560, y: 330 + r() * 120, d: r() * 5 }));
const CLOUDS = [{ y: 62, s: 1, d: -20, t: 110 }, { y: 118, s: 0.7, d: -70, t: 140 }, { y: 36, s: 0.55, d: -45, t: 170 }];
const BIRDS = [
  { d: "M -30 110 C 160 60, 330 150, 640 90", t: 26, b: 0 },
  { d: "M 640 70 C 420 120, 200 40, -30 130", t: 33, b: -12 },
  { d: "M -30 165 C 200 125, 380 195, 640 145", t: 40, b: -22 },
];

const v = (name: string) => `var(--hs-${name})`;

function Label({ x, y, text }: { x: number; y: number; text: string }) {
  const w = text.length * 6.3 + 18;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-11} width={w} height={22} rx={11} fill="#FAF8F1" opacity=".96" />
      <text textAnchor="middle" y={4} fontSize={11} fontWeight={700} fill="#22332A" style={{ fontFamily: "var(--font-sans)" }}>{text}</text>
    </g>
  );
}
function Badge({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={10} fill="#D6A83F" stroke="#FAF8F1" strokeWidth={2} />
      <text textAnchor="middle" y={4} fontSize={12} fontWeight={800} fill="#22332A" style={{ fontFamily: "var(--font-sans)" }}>{n}</text>
    </g>
  );
}

const Tree = ({ x, y, rr, d, fruit }: { x: number; y: number; rr: number; d: number; fruit?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-3} y={-rr - 4} width={6} height={rr + 6} rx={2} style={{ fill: v("trunk") }} />
    <g className="hs-anim" style={{ transformOrigin: "50% 100%", animation: `sway ${6 + d}s ease-in-out ${-d}s infinite` }}>
      <circle cy={-rr - 10} r={rr} style={{ fill: v("crownA") }} />
      <circle cx={-rr * 0.28} cy={-rr - 10 - rr * 0.28} r={rr * 0.6} style={{ fill: v("crownB") }} opacity=".75" />
      {fruit && [[-9, -rr - 6], [8, -rr - 18], [2, -rr + 2], [-14, -rr - 20]].map(([fx, fy], i) => (
        <circle key={i} cx={fx} cy={fy} r={2.6} style={{ fill: v("gold") }} />
      ))}
    </g>
  </g>
);
const Windbreak = ({ x, y, ry, d }: { x: number; y: number; ry: number; d: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-2.5} y={-12} width={5} height={14} rx={2} style={{ fill: v("trunk") }} />
    <g className="hs-anim" style={{ transformOrigin: "50% 100%", animation: `sway ${5 + d}s ease-in-out ${-d}s infinite` }}>
      <ellipse cy={-ry - 6} rx={ry * 0.46} ry={ry} style={{ fill: v("crownA") }} />
      <ellipse cx={-3} cy={-ry - 12} rx={ry * 0.22} ry={ry * 0.7} style={{ fill: v("crownB") }} opacity=".7" />
    </g>
  </g>
);

// Isi SVG yang tidak berubah setiap frame (dibungkus memo agar tidak dirender ulang)
const Scene = memo(function Scene({ gid, motion, rain, zones, lang }: { gid: string; motion: boolean; rain: boolean; zones: boolean; lang: Lang }) {
  const hs = dict(lang).hero;
  return (
    <>
      <defs>
        <linearGradient id={`${gid}sky`} x1="0" y1="0" x2="0" y2="1">
          <stop data-hs="top" offset="0" stopColor="#DCE6D6" />
          <stop data-hs="bot" offset="1" stopColor="#F7F3E6" />
        </linearGradient>
        <radialGradient id={`${gid}halo`}>
          <stop offset="0" stopColor="#FFD36B" stopOpacity=".9" />
          <stop offset="1" stopColor="#FFD36B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${gid}sky)`} />

      {/* Bintang */}
      <g data-hs="stars" opacity="0">
        {STARS.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#FAF8F1" className={s.t ? "hs-anim" : undefined}
            style={s.t ? { animation: `hs-twinkle ${2.5 + (i % 4)}s ease-in-out ${-i * 0.37}s infinite` } : undefined} />
        ))}
      </g>

      {/* Matahari dan bulan */}
      <g data-hs="sun" transform="translate(300 100)">
        <circle r={74} fill="#D6A83F" opacity=".12" />
        <circle r={46} fill="none" stroke="#D6A83F" strokeWidth="1.5" strokeDasharray="3 8" opacity=".55" className="hs-anim" style={{ animation: "hs-spin 50s linear infinite" }} />
        <circle r={62} fill="none" stroke="#8B83A8" strokeWidth="1.2" strokeDasharray="2 10" opacity=".5" className="hs-anim" style={{ animation: "hs-spin 80s linear infinite reverse" }} />
        <circle r={36} fill="#D6A83F" opacity=".22" />
        <circle data-hs="sundisc" r={27} fill="#D6A83F" />
      </g>
      <g data-hs="moon" transform="translate(300 -100)" opacity="0">
        <circle r={44} fill="#F6F0DA" opacity=".13" />
        <circle r={25} fill="#F6F0DA" />
        <circle cx={-8} cy={-5} r={5} fill="#E2DCC1" />
        <circle cx={7} cy={8} r={3.6} fill="#E2DCC1" />
        <circle cx={9} cy={-9} r={2.4} fill="#E2DCC1" />
      </g>

      {/* Awan */}
      {CLOUDS.map((c, i) => (
        <g key={i} className="hs-anim" style={{ animation: `hs-drift ${c.t}s linear ${c.d}s infinite` }}>
          <g transform={`translate(0 ${c.y}) scale(${c.s})`} style={{ fill: v("cloud") }} opacity=".92">
            <ellipse cx={0} cy={0} rx={46} ry={14} /><circle cx={-16} cy={-8} r={16} /><circle cx={10} cy={-14} r={20} /><circle cx={30} cy={-4} r={13} />
          </g>
        </g>
      ))}

      {/* Burung */}
      {motion && (
        <g data-hs="birds">
          {BIRDS.map((b, i) => (
            <g key={i}>
              <animateMotion dur={`${b.t}s`} begin={`${b.b}s`} repeatCount="indefinite" path={b.d} />
              <g className="hs-anim" style={{ animation: "hs-flap .38s ease-in-out infinite alternate", transformOrigin: "50% 50%" }}>
                <path d="M-7 0 Q-3.5 -5 0 0 Q3.5 -5 7 0" fill="none" stroke="#22332A" strokeWidth="1.6" strokeLinecap="round" opacity=".7" />
              </g>
            </g>
          ))}
        </g>
      )}

      {/* Daratan */}
      <path d={HILL1} style={{ fill: v("hill1") }} />
      <Tree x={92} y={302} rr={34} d={0.8} />
      <Tree x={150} y={298} rr={24} d={1.6} />
      <path d={HILL2} style={{ fill: v("hill2") }} />
      <Tree x={236} y={300} rr={14} d={2} />
      <Tree x={264} y={302} rr={11} d={0.4} />
      <Tree x={382} y={300} rr={24} d={1.1} fruit />

      {/* Rumah (zona 0) */}
      <g transform="translate(470 304)">
        <g>
          {[0, 1, 2].map((i) => (
            <circle key={i} cx={17.5} cy={-60} r={3} fill="#FAF8F1" opacity="0" className="hs-anim"
              style={{ animation: `hs-smoke 5s ease-out ${i * 1.7}s infinite` }} />
          ))}
        </g>
        <rect x={13} y={-58} width={9} height={20} rx={1.5} style={{ fill: v("crownA") }} />
        <rect x={-26} y={-30} width={52} height={30} rx={2} style={{ fill: v("wall") }} />
        <polygon points="-35,-29 0,-58 35,-29" style={{ fill: v("roof") }} />
        <rect x={-5} y={-17} width={10} height={17} rx={2} style={{ fill: v("trunk") }} />
        <g data-hs="win" style={{ fill: "#CFD6C2" }}>
          <rect x={-21} y={-24} width={11} height={11} rx={2} />
          <rect x={10} y={-24} width={11} height={11} rx={2} />
        </g>
        <g data-hs="halo" opacity="0">
          <circle cx={-15.5} cy={-18.5} r={20} fill={`url(#${gid}halo)`} />
          <circle cx={15.5} cy={-18.5} r={20} fill={`url(#${gid}halo)`} />
        </g>
      </g>
      <Windbreak x={548} y={300} ry={34} d={0.5} />
      <Windbreak x={576} y={296} ry={27} d={1.3} />

      <path d={HILL3} style={{ fill: v("hill3") }} />

      {/* Kolam dan aliran air */}
      <g>
        <ellipse cx={POND.cx} cy={POND.cy + 4} rx={POND.rx + 5} ry={POND.ry + 3} style={{ fill: v("hill2") }} opacity=".5" />
        <ellipse cx={POND.cx} cy={POND.cy} rx={POND.rx} ry={POND.ry} className="hs-anim"
          style={{ fill: v("pond"), transformOrigin: "50% 50%", transition: "transform 4s ease", transform: rain ? "scale(1.14,1.18)" : "scale(1)" }} />
        <ellipse cx={POND.cx - 18} cy={POND.cy - 6} rx={26} ry={4} fill="#FAF8F1" opacity=".45" />
        {[0, 1, 2].map((i) => (
          <ellipse key={i} cx={POND.cx + 10} cy={POND.cy + 2} rx={50} ry={13} fill="none" stroke="#FAF8F1" strokeWidth="1.6" className="hs-anim" opacity="0"
            style={{ animation: `hs-ripple ${rain ? 1.6 : 4.2}s ease-out ${i * (rain ? 0.5 : 1.4)}s infinite` }} />
        ))}
        {FLOWS.map((d, i) => (
          <path key={i} d={d} fill="none" strokeLinecap="round" strokeWidth={rain ? 3.6 : 2.2} strokeDasharray="3 8" className="hs-anim"
            style={{ stroke: v("water"), opacity: rain ? 1 : 0.26, transition: "opacity 1.2s, stroke-width 1.2s", animation: `hs-flow ${rain ? 0.45 : 1.3}s linear infinite` }} />
        ))}
      </g>

      {/* Bedengan (zona 1) */}
      {[{ x: 436, y: 352, w: 78 }, { x: 498, y: 374, w: 86 }].map((b, i) => (
        <g key={i}>
          <rect x={b.x} y={b.y} width={b.w} height={15} rx={7.5} style={{ fill: v("soil") }} />
          {Array.from({ length: Math.floor(b.w / 12) }, (_, j) => (
            <g key={j} transform={`translate(${b.x + 10 + j * 12} ${b.y + 7})`}>
              <circle cy={-4} r={3.4} className="hs-anim" style={{ fill: v("sprout"), transformOrigin: "50% 100%", animation: `sway ${3 + (j % 3)}s ease-in-out ${-j * 0.4}s infinite` }} />
            </g>
          ))}
        </g>
      ))}

      {/* Bunga */}
      {FLOWERS.map((f, i) => (
        <g key={i} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)})`}>
          <g className="hs-anim" style={{ transformOrigin: "50% 100%", animation: `sway ${3.5 + (i % 4)}s ease-in-out ${-f.d}s infinite` }}>
            <line y2={-f.h} strokeWidth={1.6} strokeLinecap="round" style={{ stroke: v("stem") }} />
            <circle cy={-f.h} r={f.r} style={{ fill: v(f.c) }} />
            <circle cy={-f.h} r={f.r * 0.38} style={{ fill: v("gold") }} />
          </g>
        </g>
      ))}

      {/* Hujan */}
      <g className="hs-anim" style={{ opacity: rain ? 1 : 0, transition: "opacity 1s", pointerEvents: "none" }}>
        <g style={{ transform: rain ? "translateY(0)" : "translateY(-90px)", transition: "transform 1.4s cubic-bezier(.2,.8,.2,1)" }}>
          <g style={{ fill: v("raincloud") }} opacity=".95">
            <ellipse cx={150} cy={44} rx={120} ry={26} /><circle cx={92} cy={32} r={30} /><circle cx={168} cy={20} r={38} /><circle cx={226} cy={36} r={28} />
            <ellipse cx={420} cy={62} rx={110} ry={24} /><circle cx={372} cy={48} r={28} /><circle cx={440} cy={34} r={34} /><circle cx={494} cy={52} r={24} />
          </g>
        </g>
        {rain && DROPS.map((d, i) => (
          <line key={i} x1={d.x} y1={0} x2={d.x - 4} y2={13 * d.s} strokeWidth={1.7} strokeLinecap="round" className="hs-anim"
            style={{ stroke: v("rain"), animation: `hs-fall ${0.85 / d.s}s linear ${-d.d}s infinite` }} />
        ))}
      </g>

      {/* Kunang-kunang */}
      <g data-hs="flies" opacity="0">
        {FLIES.map((f, i) => (
          <g key={i} transform={`translate(${f.x.toFixed(0)} ${f.y.toFixed(0)})`}>
            <g className="hs-anim" style={{ animation: `hs-firefly ${7 + (i % 4)}s ease-in-out ${-f.d}s infinite` }}>
              <circle r={7} fill="#FFD36B" opacity=".25" />
              <circle r={2.2} fill="#FFE9A0" className="hs-anim" style={{ animation: `hs-blink ${2 + (i % 3)}s ease-in-out ${-f.d}s infinite` }} />
            </g>
          </g>
        ))}
      </g>

      {/* Lapisan rancangan */}
      <g style={{ opacity: zones ? 1 : 0, transition: "opacity .6s", pointerEvents: "none" }}>
        <path d={SUN_ARC} fill="none" stroke="#D6A83F" strokeWidth="2.2" strokeDasharray="6 7" strokeLinecap="round" />
        <Label x={128} y={146} text={hs.sunPath} />
        {[{ rx: 42, ry: 11 }, { rx: 100, ry: 27 }, { rx: 178, ry: 50 }].map((z, i) => (
          <ellipse key={i} cx={455} cy={326} rx={z.rx} ry={z.ry} fill="none" stroke="#FAF8F1" strokeWidth="2.4" strokeDasharray="7 6" />
        ))}
        {[{ rx: 42, ry: 11 }, { rx: 100, ry: 27 }, { rx: 178, ry: 50 }].map((z, i) => (
          <ellipse key={`g${i}`} cx={455} cy={326} rx={z.rx} ry={z.ry} fill="none" stroke="#D6A83F" strokeWidth="1.4" strokeDasharray="7 6" strokeDashoffset="6.5" />
        ))}
        <Badge x={413} y={329} n={0} />
        <Badge x={355} y={332} n={1} />
        <Badge x={277} y={338} n={2} />
        <Label x={176} y={338} text={hs.water} />
        <Label x={532} y={252} text={hs.windbreak} />
      </g>
    </>
  );
});

type Sprout = { id: number; x: number; y: number; c: string; k: number };

export default function HeroScene({ lang, className = "", controlsClass = "top-3 sm:top-4", lift = false }: { lang: Lang; className?: string; controlsClass?: string; lift?: boolean }) {
  const hs = dict(lang).hero;
  const gid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const reduced = useSyncExternalStore(subReduced, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);
  const [min, setMin] = useState(9 * 60 + 30);
  const [playing, setPlaying] = useState(true);
  const [rain, setRain] = useState(false);
  const [zones, setZones] = useState(false);
  const [hint, setHint] = useState(true);
  const [sprouts, setSprouts] = useState<Sprout[]>([]);
  const auto = playing && !reduced;

  const tRef = useRef(9 * 60 + 30);
  const autoRef = useRef(auto);
  const rainRef = useRef(rain);
  const idRef = useRef(0);
  useEffect(() => { autoRef.current = auto; }, [auto]);
  useEffect(() => { rainRef.current = rain; }, [rain]);
  useEffect(() => { const t = setTimeout(() => setHint(false), 12000); return () => clearTimeout(t); }, []);

  // Satu hari ≈ 96 detik. Hanya berjalan saat terlihat di layar.
  useEffect(() => {
    const root = rootRef.current, svg = svgRef.current;
    if (!root || !svg) return;
    const d = new Date();
    tRef.current = d.getHours() * 60 + d.getMinutes();
    let raf = 0, last = 0, rainK = 0, sig = "", lastLabel = -1;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (autoRef.current) tRef.current = (tRef.current + dt * 15) % 1440;
      const target = rainRef.current ? 1 : 0;
      rainK += Math.sign(target - rainK) * Math.min(Math.abs(target - rainK), dt * 0.7);
      const s = `${tRef.current.toFixed(1)}|${rainK.toFixed(3)}`;
      if (s !== sig) { sig = s; apply(root, svg, tRef.current, rainK); }
      const m = Math.floor(tRef.current / 3);
      if (m !== lastLabel) { lastLabel = m; setMin(Math.floor(tRef.current)); }
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
      else { cancelAnimationFrame(raf); raf = 0; }
    });
    io.observe(root);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const plant = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget, ctm = svg.getScreenCTM();
    if (!ctm) return;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(ctm.inverse());
    if (p.y < 296 || p.y > H - 6 || p.x < 8 || p.x > W - 8) return;
    if (((p.x - POND.cx) / POND.rx) ** 2 + ((p.y - POND.cy) / POND.ry) ** 2 < 1) return;
    const c = FLOWER_COLORS[Math.floor(Math.random() * 4)];
    const id = ++idRef.current;
    setSprouts((prev) => [...prev.slice(-17), { id, x: p.x, y: p.y, c, k: 0.65 + ((p.y - 290) / 190) * 0.6 }]);
    setHint(false);
  };

  const h = min / 60;
  const label = `${pad(Math.floor(min / 60))}.${pad(min % 60)}`;

  return (
    <div ref={rootRef} className={`relative h-full w-full select-none overflow-hidden ${className}`}>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full touch-manipulation"
        role="img" aria-label={hs.aria} onPointerDown={plant}>
        <Scene gid={gid} motion={!reduced} rain={rain} zones={zones} lang={lang} />
        {sprouts.map((s) => (
          <g key={s.id} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`} style={{ pointerEvents: "none" }}>
            <circle r={2} fill="none" stroke="#FAF8F1" strokeWidth="2" className="hs-anim" style={{ animation: "hs-ping .7s ease-out both" }} />
            <g transform={`scale(${s.k.toFixed(2)})`}>
              <g className="hs-anim" style={{ transformOrigin: "50% 100%", animation: "hs-grow .9s cubic-bezier(.2,.9,.3,1.2) both" }}>
                <path d="M0 0 C 0 -10, -2 -20, 0 -32" fill="none" strokeWidth="2.6" strokeLinecap="round" style={{ stroke: v("stem") }} />
                <ellipse cx={-8} cy={-14} rx={8} ry={3.6} transform="rotate(-32 -8 -14)" style={{ fill: v("sprout") }} />
                <ellipse cx={8} cy={-21} rx={8} ry={3.6} transform="rotate(32 8 -21)" style={{ fill: v("sprout") }} />
                <g transform="translate(0 -34)">
                  <g className="hs-anim" style={{ transformOrigin: "50% 50%", animation: "hs-grow .6s cubic-bezier(.2,.9,.3,1.3) .55s both" }}>
                    {[0, 72, 144, 216, 288].map((a) => (
                      <circle key={a} cx={5.4 * Math.cos((a * Math.PI) / 180)} cy={5.4 * Math.sin((a * Math.PI) / 180)} r={3.9} style={{ fill: v(s.c) }} />
                    ))}
                    <circle r={3} style={{ fill: v("gold") }} />
                  </g>
                </g>
              </g>
            </g>
          </g>
        ))}
      </svg>

      {/* Tombol kanan atas */}
      <div className={`absolute right-3 flex gap-2 sm:right-4 ${controlsClass}`}>
        <button type="button" aria-pressed={rain} onClick={() => setRain((x) => !x)} className="hs-chip">
          <CloudRain className="h-4 w-4" aria-hidden /> {hs.rain}
        </button>
        <button type="button" aria-pressed={zones} onClick={() => setZones((x) => !x)} className="hs-chip">
          <Compass className="h-4 w-4" aria-hidden /> {hs.design}
        </button>
      </div>

      {/* Petunjuk / legenda */}
      <p className={`pointer-events-none absolute inset-x-0 bottom-[4.4rem] ${lift ? "lg:bottom-[10rem]" : ""} mx-auto w-fit max-w-[92%] rounded-full bg-paper/90 px-3.5 py-1.5 text-center text-xs font-medium text-ink-soft shadow-sm backdrop-blur transition-opacity duration-500 sm:bottom-[4.9rem]`}
        style={{ opacity: zones || hint ? 1 : 0 }} aria-hidden={!(zones || hint)}>
        {zones ? hs.hintZones : hs.hintPlay}
      </p>

      {/* Kendali waktu */}
      <div className={`absolute inset-x-3 bottom-3 ${lift ? "lg:bottom-24" : ""} flex items-center gap-2.5 rounded-full bg-paper/92 py-1.5 pl-1.5 pr-4 shadow-lg ring-1 ring-meadow/15 backdrop-blur sm:inset-x-4 sm:bottom-4 sm:left-[11.5rem]`}>
        <button type="button" onClick={() => setPlaying((p) => !p)}
          aria-label={auto ? hs.pause : hs.play}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-meadow text-paper transition hover:bg-meadow-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-meadow">
          {auto ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4 translate-x-px" aria-hidden />}
        </button>
        <input type="range" min={0} max={1439} step={1} value={min} aria-label={hs.timeLabel}
          aria-valuetext={hs.time(hs.phases[phaseKey(h)], label)} className="hs-range min-w-0 flex-1"
          onChange={(e) => { const n = Number(e.target.value); tRef.current = n; setMin(n); setPlaying(false); }} />
        <span className="w-[4.9rem] shrink-0 text-right text-xs leading-tight text-ink-soft" aria-hidden>
          <strong className="block text-[0.8rem] font-bold text-ink">{hs.phases[phaseKey(h)]}</strong>
          <span className="tabular-nums">{label}</span>
        </span>
      </div>
    </div>
  );
}
