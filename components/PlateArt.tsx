import type { ReactNode } from "react";
import type { Art } from "@/data/menu";

/*
 * Drawn plates. Each `kind` is one dish shape, seen on a 200 x 200 plate.
 * `a` is the main colour, `b` the second colour, `bits` the garnish.
 * Positions come from a seeded generator so server and browser agree.
 */
const r1 = (n: number) => Math.round(n * 10) / 10;
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
/** n points spread evenly inside a circle (golden-angle spiral, slightly jittered). */
function spread(n: number, radius: number, seed = 7, cx = 100, cy = 100) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const d = Math.sqrt((i + 0.5) / n) * radius;
    const t = i * 2.39996 + r() * 0.5;
    return { x: r1(cx + Math.cos(t) * d), y: r1(cy + Math.sin(t) * d), k: r1(r() * 360), s: r1(0.8 + r() * 0.5) };
  });
}
const shade = "rgba(40,14,4,.28)";
const Herbs = ({ n = 9, c = "#3f7d35", rad = 42, seed = 31 }) => (
  <>{spread(n, rad, seed).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="4.4" ry="2" fill={c} transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}</>
);
const Dip = ({ x = 100, y = 100, c = "#c8321f", r = 17 }) => (
  <><circle cx={x} cy={y} r={r + 4} fill="#fffaf0" stroke={shade} /><circle cx={x} cy={y} r={r} fill={c} /><path d={`M${x - r * 0.5} ${y - r * 0.4}q${r * 0.5} -${r * 0.4} ${r} 0`} stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" fill="none" strokeLinecap="round" /></>
);
const Bowl = ({ c, children }: { c: string; children?: ReactNode }) => (
  <><circle cx="100" cy="100" r="70" fill="#1c3a9e" /><circle cx="100" cy="100" r="63" fill="#12276f" /><circle cx="100" cy="101" r="59" fill={c} />{children}</>
);
const Swirl = ({ c = "#fff6e0" }) => <path d="M100 100c4-6 13-3 12 5-1 11-18 14-26 4-9-13 3-31 21-29 22 3 30 28 17 44" fill="none" stroke={c} strokeWidth="4.5" strokeLinecap="round" opacity=".85" />;
const Lemon = ({ x, y, c = "#ffd94a" }: { x: number; y: number; c?: string }) => (
  <g transform={`translate(${x} ${y})`}><circle r="15" fill={c} /><circle r="12" fill="#fff4b5" />{[0, 60, 120, 180, 240, 300].map((a) => <path key={a} d="M0 0L-4 -10.5A11 11 0 0 1 4 -10.5Z" fill={c} transform={`rotate(${a})`} />)}</g>
);
const Naan = ({ x, y, s = 1, rot = 0, c = "#efd3a0", bits }: { x: number; y: number; s?: number; rot?: number; c?: string; bits?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0-52C26-50 38-20 34 12 31 38 14 50-3 49-24 48-36 30-34 6-31-24-20-53 0-52Z" fill={c} stroke="#b9803e" strokeWidth="2.5" />
    {spread(9, 32, 17, 0, 0).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx={6 * p.s} ry={4 * p.s} fill="#a5662b" opacity=".6" transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}
    {bits && spread(16, 34, 5, 0, 0).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="3.6" ry="1.7" fill={bits} transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}
  </g>
);
const Chunks = ({ n, c, rad = 40, size = 20, seed = 3, char = false }: { n: number; c: string; rad?: number; size?: number; seed?: number; char?: boolean }) => (
  <>{spread(n, rad, seed).map((p, i) => (
    <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.k})`}>
      <rect x={-size / 2} y={-size / 2 + 2} width={size} height={size} rx="5" fill={shade} />
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx="5" fill={c} />
      {char && <path d={`M${-size / 3} ${-size / 5}h${size * 0.66}M${-size / 3} ${size / 5}h${size * 0.66}`} stroke="#4a1d0c" strokeWidth="2.6" opacity=".65" strokeLinecap="round" />}
    </g>
  ))}</>
);
const Momo = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}><circle cy="2.5" r="19" fill={shade} /><circle r="19" fill="#fbf0d8" />{Array.from({ length: 9 }, (_, i) => <path key={i} d="M0-3Q5-9 3-16" stroke="#cfae7d" strokeWidth="1.8" fill="none" transform={`rotate(${i * 40})`} />)}<circle r="4" fill="#e6cb9b" /></g>
);
const Tumbler = ({ a, top, children }: { a: string; top: string; children?: ReactNode }) => (
  <>
    <circle cx="100" cy="100" r="66" fill="#f7a6c1" /><circle cx="100" cy="100" r="59" fill="none" stroke="#fff6e0" strokeWidth="2" strokeDasharray="3 6" />
    <path d="M113 60L128 20l12 3" stroke="#d5402a" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M66 52H134L125 156Q124 163 117 163H83Q76 163 75 156Z" fill="#fff" fillOpacity=".55" />
    <path d="M70 66H130L122 153Q121.5 158 116 158H84Q78.500 158 78 153Z" fill={a} />
    <ellipse cx="100" cy="66" rx="30" ry="7" fill={top} />
    {children}
    <path d="M77 78l5 62" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".5" />
  </>
);
const Pizza = ({ a, children }: { a: string; children?: ReactNode }) => (
  <>
    <circle cx="100" cy="103" r="70" fill={shade} /><circle cx="100" cy="100" r="70" fill="#c98544" /><circle cx="100" cy="100" r="60" fill={a} />{children}
    {[0, 60, 120].map((d) => <path key={d} d="M30 100H170" stroke="#7c3a17" strokeWidth="2" opacity=".55" transform={`rotate(${d + 15} 100 100)`} />)}
  </>
);
const Wing = ({ x, y, rot, a }: { x: number; y: number; rot: number; a: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}><path d="M0 14V34" stroke="#fff1d8" strokeWidth="7" strokeLinecap="round" /><path d="M0-26C16-26 20-8 14 6 10 16 5 20 0 20S-10 16-14 6C-20-8-16-26 0-26Z" fill={a} stroke={shade} strokeWidth="2" /><path d="M-7-14q5-6 10-4" stroke="#fff" strokeWidth="3.5" fill="none" opacity=".45" strokeLinecap="round" /></g>
);

const kinds: Record<string, (p: { a: string; b: string; bits?: string }) => ReactNode> = {
  corn: () => <>{spread(110, 56, 11).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="6" ry="4.8" fill={i % 4 ? "#f6b93b" : "#e2932a"} stroke="#b86d18" strokeWidth=".8" transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}<Herbs n={16} rad={50} /></>,
  patties: ({ a }) => <>{[[70, 72], [118, 64], [138, 106], [104, 134], [62, 118]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y + 3} r="22" fill={shade} /><circle cx={x} cy={y} r="22" fill={a} /><circle cx={x} cy={y} r="14" fill="none" stroke="#7c3a17" strokeWidth="3" strokeDasharray="9 7" opacity=".5" /></g>)}<Dip x={99} y={98} c="#5b9b46" r={12} /></>,
  tikka: ({ a, bits }) => <><Chunks n={9} c={a} rad={48} size={27} char /><Herbs c={bits ?? "#3f7d35"} n={12} rad={52} /><Lemon x={146} y={136} /></>,
  corndog: () => <>{[-24, 8].map((r, i) => <g key={i} transform={`translate(${82 + i * 34} 98) rotate(${r})`}><path d="M0 40V66" stroke="#e8c88f" strokeWidth="6" strokeLinecap="round" /><rect x="-14" y="-52" width="28" height="98" rx="14" fill="#cf8a34" stroke={shade} strokeWidth="2" /><path d="M-8-40Q8-34-6-24T-6-6 -6 12 -4 30" stroke="#c8321f" strokeWidth="4" fill="none" strokeLinecap="round" /></g>)}</>,
  wings: ({ a, bits }) => <>{[[66, 78, -40], [104, 66, 10], [140, 88, 60], [122, 126, 120], [76, 126, -110]].map(([x, y, r], i) => <Wing key={i} x={x} y={y} rot={r} a={a} />)}<Herbs c={bits ?? "#3f7d35"} n={16} rad={50} /></>,
  prawn: () => <>{[0, 72, 144, 216, 288].map((r) => <g key={r} transform={`rotate(${r} 100 100) translate(100 58)`}><path d="M-17 11A19 19 0 1 1 16 13" fill="none" stroke="#e8703a" strokeWidth="14" strokeLinecap="round" /><path d="M-12-6l5 6M0-12v8M12-6l-5 6" stroke="#b5401c" strokeWidth="2.5" /><path d="M16 15l12 5-12 6z" fill="#c8321f" /></g>)}<Lemon x={100} y={100} /></>,
  momo: () => <>{[0, 60, 120, 180, 240, 300].map((d) => <Momo key={d} x={r1(100 + Math.cos((d * Math.PI) / 180) * 42)} y={r1(100 + Math.sin((d * Math.PI) / 180) * 42)} />)}<Dip r={13} /></>,
  jhol: ({ a }) => <Bowl c={a}>{[[80, 82], [122, 86], [84, 124], [122, 126]].map(([x, y], i) => <Momo key={i} x={x} y={y} />)}<Herbs n={12} rad={50} /></Bowl>,
  fries: ({ a }) => <>{spread(24, 46, 9).map((p, i) => <rect key={i} x={p.x - 22} y={p.y - 4.5} width="44" height="9" rx="4" fill={i % 3 ? a : "#eb8f3c"} stroke={shade} strokeWidth="1.5" transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}<Herbs c="#fff6e0" n={26} rad={54} seed={5} /><Herbs n={7} /></>,
  noodles: ({ a }) => <><circle cx="100" cy="100" r="56" fill={a} />{[0, 40, 80, 120, 160, 200, 240, 280, 320].map((r) => <path key={r} d="M52 100C60 60 110 50 126 82 138 108 102 126 88 106" fill="none" stroke={r % 80 ? "#fff1c4" : "#a85f1f"} strokeOpacity={r % 80 ? 0.75 : 0.5} strokeWidth="4" strokeLinecap="round" transform={`rotate(${r} 100 100)`} />)}<Herbs c="#c8321f" n={9} /><Herbs n={9} seed={8} /></>,
  curry: ({ a, b }) => <Bowl c={a}><Swirl c={b} /><Herbs n={8} /></Bowl>,
  chunky: ({ a, b }) => <Bowl c={a}><Chunks n={7} c={b} rad={42} size={21} /><Swirl /><Herbs n={7} /></Bowl>,
  ricebowl: ({ a }) => <Bowl c="#fbf3df">{spread(60, 54, 4).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="4" ry="1.700" fill="#e2d3ab" transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}<g transform="translate(16 -10)"><Chunks n={6} c={a} rad={26} size={18} /></g><circle cx="74" cy="124" r="15" fill="#fff" /><circle cx="74" cy="124" r="7.5" fill="#f4a72c" /><Herbs n={8} /></Bowl>,
  bao: () => <>{[[70, 84, -18], [130, 84, 18], [100, 132, 0]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-30 4C-30-26 30-26 30 4Z" fill="#fff8e8" stroke="#dcc59c" strokeWidth="2" /><path d="M-28 4q7-8 14 0t14 0 14 0 14 0v7h-56z" fill="#5fa04e" /><rect x="-26" y="8" width="52" height="10" rx="5" fill="#b5401c" /><path d="M-30 18H30Q28 30 0 30T-30 18Z" fill="#fff8e8" stroke="#dcc59c" strokeWidth="2" /></g>)}</>,
  pizza: ({ a, b }) => <Pizza a={a}>{spread(13, 50, 21).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6.5 * p.s} fill={b} />)}<Herbs n={12} rad={50} /></Pizza>,
  pepperoni: ({ a, b }) => <Pizza a={a}>{spread(11, 48, 21).map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="10.5" fill={b} /><circle cx={p.x} cy={p.y} r="6" fill="#d9573f" /></g>)}<path d="M54 84q20 18 42 0t46 12M58 122q22-12 40 2t42-6" stroke="#ffc53a" strokeWidth="3.5" fill="none" strokeLinecap="round" /></Pizza>,
  penne: ({ a }) => <>{spread(34, 50, 13).map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.k})`}><rect x="-15" y="-5.500" width="30" height="11" rx="3" fill={a} stroke={shade} strokeWidth="1.5" /><ellipse cx="14" rx="2.5" ry="4.500" fill={shade} /></g>)}<Herbs n={10} /></>,
  mac: () => <><rect x="38" y="52" width="124" height="96" rx="26" fill="#d5402a" /><rect x="46" y="60" width="108" height="80" rx="20" fill="#f3ad33" />{spread(34, 40, 6).map((p, i) => { const x = r1(100 + (p.x - 100) * 1.2), y = r1(100 + (p.y - 100) * 0.82); return <path key={i} d="M-6 4A7 7 0 1 1 6 4" fill="none" stroke={i % 3 ? "#ffd977" : "#d98a22"} strokeWidth="5" strokeLinecap="round" transform={`translate(${x} ${y}) rotate(${p.k})`} />; })}<Herbs n={7} rad={30} /></>,
  biryani: () => <Bowl c="#f3c76a">{spread(120, 55, 4).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="6" ry="1.800" fill={["#fff6e0", "#f29a2e", "#fde3a0"][i % 3]} transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}<Chunks n={4} c="#a5481f" rad={32} size={20} /><Herbs n={12} rad={48} /></Bowl>,
  naan: ({ bits }) => <><Naan x={82} y={104} rot={-22} s={0.98} bits={bits} /><Naan x={122} y={98} rot={18} s={0.98} bits={bits} /></>,
  bignaan: () => <Naan x={100} y={101} s={1.5} rot={12} bits="#4c8a3f" />,
  fillet: ({ a, b }) => <><path d="M42 104C52 66 104 54 148 74c10 6 12 22 2 32-24 28-84 34-108-2Z" fill={a} stroke={shade} strokeWidth="2.5" /><path d="M68 78l12 38M92 70l12 46M116 68l10 42" stroke="#7c3a17" strokeWidth="4" opacity=".55" strokeLinecap="round" /><Lemon x={74} y={142} c={b} /><Lemon x={104} y={148} c={b} /><path d="M126 146q14-2 24-16M134 143l-2-9M142 138l-3-8" stroke="#3f7d35" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  mushroom: () => <Bowl c="#e4cfa4">{spread(9, 44, 3).map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.k})`}><path d="M-13 0A13 12 0 0 1 13 0L6 2V11H-6V2Z" fill="#fbf0d8" stroke="#8a6238" strokeWidth="2" /></g>)}<Herbs n={10} /></Bowl>,
  timbale: () => <><ellipse cx="100" cy="138" rx="54" ry="16" fill="#f3ad33" />{["#fff6e0", "#5fa04e", "#fff6e0", "#d5402a", "#fff6e0"].map((c, i) => <path key={i} d={`M58 ${122 - i * 15}a42 12 0 0 0 84 0v12a42 12 0 0 1-84 0z`} fill={c} stroke={shade} />)}<ellipse cx="100" cy="62" rx="42" ry="12" fill="#f6c65a" /><Herbs n={4} rad={12} /></>,
  eggs: () => <Bowl c="#fffaf0">{[[80, 92], [122, 108]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="24" fill="#fff" stroke="#e6dcc3" strokeWidth="2" /><circle cx={x} cy={y} r="11" fill="#f49f26" /></g>)}<path d="M54 118q18 24 42 14t46 4M66 66q24-14 60 2" stroke="#d5502a" strokeWidth="6" fill="none" strokeLinecap="round" opacity=".85" /><Herbs n={10} rad={48} /></Bowl>,
  toast: () => <>{[[-14, 74, 90], [12, 126, 110]].map(([r, x, y], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M-30-30Q-38-46-18-46H18Q38-46 30-30V32Q30 40 22 40H-22Q-30 40-30 32Z" fill="#b97332" /><path d="M-23-28Q-28-39-15-39H15Q28-39 23-28V28Q23 33 18 33H-18Q-23 33-23 28Z" fill="#a9cc5e" /><g transform="translate(-100 -100)"><Herbs c="#c8321f" n={9} rad={22} /></g></g>)}</>,
  croissant: () => <><path d="M36 122C36 74 70 52 100 52s64 22 64 70c-8 8-20 6-26-4-8-14-22-20-38-20s-30 6-38 20c-6 10-18 12-26 4Z" fill="#dc9440" stroke="#9a5a1f" strokeWidth="3" /><path d="M58 70l10 38M82 56l4 42M118 56l-4 42M142 70l-10 38" stroke="#9a5a1f" strokeWidth="3" strokeLinecap="round" /><path d="M54 128q10-12 20-4t18-6 18 6 18-2 18 6q-4 14-20 12-26-6-52 0-16 2-20-12Z" fill="#5fa04e" /><circle cx="86" cy="132" r="8" fill="#d5402a" /><circle cx="114" cy="132" r="8" fill="#d5402a" /></>,
  platter: ({ a, b }) => <><rect x="32" y="60" width="136" height="80" rx="16" fill="#3a1f10" />{[0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${i * 24})`}><path d="M38 76H162" stroke="#cfc7b8" strokeWidth="3" />{[0, 1, 2, 3, 4].map((j) => <rect key={j} x={46 + j * 22} y="66" width="19" height="20" rx="6" fill={(i + j) % 2 ? a : b} stroke={shade} strokeWidth="1.5" />)}</g>)}<Dip x={150} y={148} c="#5b9b46" r={13} /></>,
  nachos: () => <>{spread(15, 50, 15).map((p, i) => <path key={i} d="M0-17L16 12H-16Z" fill={i % 2 ? "#f0b03c" : "#e39a2a"} stroke="#a5661b" strokeWidth="2" strokeLinejoin="round" transform={`translate(${p.x} ${p.y}) rotate(${p.k})`} />)}<path d="M58 88q18 22 36 4t44 10M66 126q20-16 38-2t34-6" stroke="#ffe38a" strokeWidth="9" fill="none" strokeLinecap="round" />{spread(6, 42, 5).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="6" fill="#6aa84a" stroke="#3f7d35" strokeWidth="2.5" />)}</>,
  slider: () => <>{[66, 134].map((x) => <g key={x} transform={`translate(${x} 100)`}><path d="M-30-6C-30-36 30-36 30-6Z" fill="#d98f3f" stroke="#9a5a1f" strokeWidth="2" /><path d="M-32-5q8 9 16 0t16 0 16 0 16 0v7h-64z" fill="#5fa04e" /><rect x="-30" y="3" width="60" height="13" rx="6" fill="#e9b04a" /><path d="M-30 17H30Q30 32 18 32H-18Q-30 32-30 17Z" fill="#d98f3f" stroke="#9a5a1f" strokeWidth="2" /></g>)}<Dip x={100} y={148} r={10} /></>,
  glass: ({ a, b }) => <Tumbler a={a} top={b}><rect x="84" y="72" width="15" height="15" rx="3" fill="#fff" opacity=".35" transform="rotate(12 91 79)" /><rect x="104" y="82" width="15" height="15" rx="3" fill="#fff" opacity=".3" transform="rotate(-14 111 89)" /></Tumbler>,
  shake: ({ a, b }) => <Tumbler a={a} top="#fff6e0"><path d="M72 64c-4-12 8-18 14-14 2-12 22-14 26-2 10-4 20 6 15 16Z" fill="#fff6e0" /><rect x="86" y="32" width="17" height="17" rx="3" fill={b} transform="rotate(-14 94 40)" /><path d="M74 76q8 26 4 50M126 76q-10 20-5 46M98 74q6 20 0 40" stroke={b} strokeWidth="5" fill="none" strokeLinecap="round" opacity=".75" /></Tumbler>,
  boba: ({ a }) => <Tumbler a={a} top="#fff6e0">{spread(15, 21, 3, 100, 137).map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="5" fill="#2a1410" />)}</Tumbler>,
  brownie: () => <><path d="M46 96l46-16 40 18v32l-44 20-42-20z" fill="#4a2414" /><path d="M46 96l46-16 40 18-44 19z" fill="#6d3a20" /><circle cx="118" cy="84" r="25" fill="#fff6e0" stroke="#e2d3ab" strokeWidth="2" /><path d="M96 78q8-20 24-19t23 19q-7 10-12 1t-11 3-12-2-12-2Z" fill="#3c1f13" /><path d="M52 150q30 12 92-6" stroke="#3c1f13" strokeWidth="5" fill="none" strokeLinecap="round" /></>,
  saag: ({ a, b }) => <><Naan x={146} y={104} s={0.84} rot={14} c={b} /><circle cx="82" cy="100" r="50" fill="#1c3a9e" /><circle cx="82" cy="100" r="43" fill="#47702c" />{spread(18, 38, 9, 82, 100).map((p, i) => <ellipse key={i} cx={p.x} cy={p.y} rx="8" ry="4" fill="#6a9440" transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}{spread(4, 26, 3, 82, 100).map((p, i) => <rect key={i} x={p.x - 8} y={p.y - 8} width="16" height="16" rx="4" fill={a} stroke={shade} transform={`rotate(${p.k} ${p.x} ${p.y})`} />)}</>,
};

export const artKinds = Object.keys(kinds);

export function PlateArt({ art }: { art: Art }) {
  const draw = kinds[art.kind];
  if (!draw) throw new Error(`No drawing for "${art.kind}"`);
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <circle cx="100" cy="100" r="99" fill="#fffaf0" />
      <circle cx="100" cy="100" r="93" fill="none" stroke="#1c3fc0" strokeWidth="2.5" />
      <circle cx="100" cy="100" r="79" fill="#f3ead6" />
      {draw({ a: art.a ?? "#e0913a", b: art.b ?? "#fff6e0", bits: art.bits })}
    </svg>
  );
}
