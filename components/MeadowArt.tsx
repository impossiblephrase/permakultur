import { hash, rng } from "@/lib/utils";

/**
 * Ilustrasi padang bunga generatif.
 * Dipakai sebagai sampul otomatis untuk artikel/kegiatan yang belum punya foto.
 * Setiap judul menghasilkan komposisi yang berbeda tapi selalu dalam palet 05.
 */
const C = {
  meadow: "#476B50", dark: "#34513C", light: "#9DB08F", pale: "#C9D3BC",
  gold: "#D6A83F", bloom: "#B86F83", lav: "#8B83A8", cloud: "#F2EEDF", paper: "#FAF8F1", ink: "#22332A",
};

type Props = { seed: string; variant?: string; className?: string; title?: string };

export default function MeadowArt({ seed, variant = "", className = "", title }: Props) {
  const r = rng(hash(seed + variant));
  const W = 600, H = 380;
  const sky = r() > 0.5 ? C.cloud : C.paper;
  const sunX = 80 + r() * 440, sunY = 70 + r() * 70, sunR = 34 + r() * 26;

  const hill = (base: number, amp: number) => {
    const a = base - r() * amp, b = base - r() * amp, c = base - r() * amp;
    return `M0 ${a} C ${150} ${b - amp}, ${300} ${c + amp * 0.6}, ${450} ${b} S ${W} ${c}, ${W} ${a} L ${W} ${H} L 0 ${H} Z`;
  };

  const flowerCount = variant === "Komunitas" ? 26 : 14 + Math.floor(r() * 8);
  const heads = [C.bloom, C.lav, C.gold, C.paper];
  const flowers = Array.from({ length: flowerCount }, (_, i) => {
    const x = 20 + r() * (W - 40);
    const base = H - 8 - r() * 60;
    const h = 30 + r() * 70;
    const col = heads[Math.floor(r() * heads.length)];
    const pr = 4 + r() * 4;
    const lean = (r() - 0.5) * 18;
    return { i, x, base, h, col, pr, lean };
  });

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={title ?? "Ilustrasi padang bunga"} preserveAspectRatio="xMidYMax slice">
      <rect width={W} height={H} fill={sky} />

      {variant === "Desain" &&
        [1, 2, 3, 4].map((k) => (
          <circle key={k} cx={sunX} cy={sunY} r={sunR + k * 34} fill="none" stroke={C.lav} strokeWidth="1.5" strokeDasharray="4 7" opacity={0.7 - k * 0.12} />
        ))}

      <circle cx={sunX} cy={sunY} r={sunR} fill={C.gold} />
      <circle cx={sunX} cy={sunY} r={sunR + 12} fill={C.gold} opacity=".18" />

      <path d={hill(230, 40)} fill={C.pale} />
      <path d={hill(275, 35)} fill={C.light} />
      <path d={hill(318, 30)} fill={C.meadow} />

      {variant === "Air" &&
        [0, 1, 2].map((k) => (
          <path key={k} d={`M -10 ${H - 52 + k * 16} q 25 -9 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0 t 50 0`}
            fill="none" stroke={k === 1 ? C.paper : C.lav} strokeWidth="3" strokeLinecap="round" opacity=".85" />
        ))}

      {variant === "Tanah" && (
        <g>
          <rect x="0" y={H - 46} width={W} height="46" fill={C.dark} />
          <rect x="0" y={H - 22} width={W} height="22" fill={C.ink} />
          {Array.from({ length: 40 }, (_, k) => (
            <circle key={k} cx={r() * W} cy={H - 40 + r() * 36} r={1.2 + r() * 2} fill={k % 3 ? C.gold : C.bloom} opacity=".8" />
          ))}
        </g>
      )}

      {variant === "Tanaman" &&
        [0, 1, 2].map((k) => {
          const x = 70 + k * 220 + r() * 60, y = H - 30;
          return (
            <g key={k} transform={`translate(${x} ${y}) rotate(${-30 + r() * 60})`}>
              <path d="M0 0 C -38 -40, -30 -110, 0 -140 C 30 -110, 38 -40, 0 0 Z" fill={C.dark} />
              <path d="M0 -4 L0 -132" stroke={C.light} strokeWidth="2" />
            </g>
          );
        })}

      {flowers.map((f) => (
        <g key={f.i}>
          <path d={`M${f.x} ${f.base} Q ${f.x + f.lean} ${f.base - f.h / 2}, ${f.x + f.lean * 1.4} ${f.base - f.h}`} stroke={C.dark} strokeWidth="1.6" fill="none" />
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={f.x + f.lean * 1.4 + Math.cos((a * Math.PI) / 180) * f.pr} cy={f.base - f.h + Math.sin((a * Math.PI) / 180) * f.pr} r={f.pr * 0.8} fill={f.col} />
          ))}
          <circle cx={f.x + f.lean * 1.4} cy={f.base - f.h} r={f.pr * 0.55} fill={f.col === C.gold ? C.bloom : C.gold} />
        </g>
      ))}
    </svg>
  );
}
