"use client";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Photo } from "./Bits";

const pics = [
  ["patio", "The leafy patio"], ["floral", "Pink bloom corner"], ["food-spread", "The full spread"], ["interior2", "Courtyard evening"], ["pizza-pasta", "Pizza and pasta night"],
  ["banner", "The gate, lit"], ["chef", "Brick and ferns"], ["thali", "Off the grill"], ["hero-interior", "The long room"],
] as const;
/** Resting place of each print: x%, y%, tilt. The phone layout uses two columns. */
const wide = [[3, 6, -5], [25, 2, 4], [44, 9, -3], [64, 3, 5], [80, 12, -4], [8, 52, 4], [32, 55, -6], [55, 54, 3], [76, 56, -3]];
const tall = [[2, 1, -4], [50, 3, 4], [6, 21, 3], [51, 23, -4], [2, 41, -3], [49, 43, 5], [6, 61, 4], [51, 63, -3], [27, 81, 2]];

export function PhotoWall() {
  const wall = useRef<HTMLDivElement>(null);
  const [moved, setMoved] = useState<Record<number, [number, number]>>({});
  const [order, setOrder] = useState(pics.map((_, i) => i));
  const grab = useRef<{ i: number; x: number; y: number; from: [number, number] } | null>(null);
  const place = (i: number, x: number, y: number, el: HTMLElement) => {
    // Keep at least part of every print on the wall.
    const w = wall.current!, minX = -el.offsetLeft - el.offsetWidth * 0.4, maxX = w.clientWidth - el.offsetLeft - el.offsetWidth * 0.6, minY = -el.offsetTop, maxY = w.clientHeight - el.offsetTop - el.offsetHeight * 0.7;
    setMoved((m) => ({ ...m, [i]: [Math.min(maxX, Math.max(minX, x)), Math.min(maxY, Math.max(minY, y))] }));
  };
  const top = (i: number) => setOrder((o) => [...o.filter((x) => x !== i), i]);
  const down = (i: number) => (e: PointerEvent<HTMLDivElement>) => { grab.current = { i, x: e.clientX, y: e.clientY, from: moved[i] ?? [0, 0] }; e.currentTarget.setPointerCapture(e.pointerId); top(i); };
  const drag = (e: PointerEvent<HTMLDivElement>) => { const g = grab.current; if (g) place(g.i, g.from[0] + e.clientX - g.x, g.from[1] + e.clientY - g.y, e.currentTarget); };
  const drop = () => { grab.current = null; };
  const key = (i: number) => (e: KeyboardEvent<HTMLDivElement>) => { const d = ({ ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] } as Record<string, number[]>)[e.key]; if (!d) return; e.preventDefault(); const f = moved[i] ?? [0, 0]; top(i); place(i, f[0] + d[0], f[1] + d[1], e.currentTarget); };
  return (
    <section className="photowall" aria-label="Photo wall">
      <header><h2>The photo wall</h2><p>Pick up a print and move it anywhere.</p><button type="button" className="textlink" style={{ visibility: Object.keys(moved).length ? "visible" : "hidden" }} onClick={() => setMoved({})}>Tidy the wall</button></header>
      <div className="wall-board" ref={wall}>{pics.map(([file, cap], i) => (
        <div key={file} className="print" tabIndex={0} role="group" aria-roledescription="movable photo" aria-label={`${cap}. Use the arrow keys to move it`} onPointerDown={down(i)} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} onKeyDown={key(i)}
          style={{ "--wx": `${wide[i][0]}%`, "--wy": `${wide[i][1]}%`, "--tx": `${tall[i][0]}%`, "--ty": `${tall[i][1]}%`, zIndex: order.indexOf(i) + 1, transform: `translate(${moved[i]?.[0] ?? 0}px, ${moved[i]?.[1] ?? 0}px) rotate(${wide[i][2]}deg)` } as React.CSSProperties}>
          <Photo src={`/photos/${file}.jpg`} alt="" /><span>{cap}</span>
        </div>
      ))}</div>
    </section>
  );
}
