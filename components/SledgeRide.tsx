"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { dish, winterSpecials } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Plate } from "./Bits";
import { Snow } from "./Snow";

const STOPS = [32, 58, 84];
const MIN = 13, MAX = 87;
/** Height of the snow line (in % from the top) at x%. */
const hill = (x: number) => 66 - 9 * Math.sin((x / 100) * Math.PI * 2.4 + 0.5) - 3 * Math.sin((x / 100) * Math.PI * 5);
const line = "M0 100 " + Array.from({ length: 81 }, (_, i) => `L${(i * 1.25).toFixed(2)} ${hill(i * 1.25).toFixed(2)}`).join(" ") + " L100 100Z";

export function SledgeRide() {
  const box = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(MIN);
  const [ratio, setRatio] = useState(0.5);
  const [seen, setSeen] = useState<number[]>([]);
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setRatio(e.contentRect.height / e.contentRect.width));
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  const near = STOPS.findIndex((s) => Math.abs(s - x) < 9);
  const move = (n: number) => {
    const v = Math.min(MAX, Math.max(MIN, n));
    setX(v);
    const i = STOPS.findIndex((s) => Math.abs(s - v) < 9);
    if (i >= 0) setSeen((s) => (s.includes(i) ? s : [...s, i]));
  };
  const down = (e: PointerEvent<HTMLDivElement>) => { const r = box.current!.getBoundingClientRect(); drag.current = ((e.clientX - r.left) / r.width) * 100 - x; e.currentTarget.setPointerCapture(e.pointerId); };
  const slide = (e: PointerEvent) => { if (drag.current === null) return; const r = box.current!.getBoundingClientRect(); move(((e.clientX - r.left) / r.width) * 100 - drag.current); };
  const key = (e: KeyboardEvent) => { const d = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4 }[e.key]; if (d) { e.preventDefault(); move(x + d); } if (e.key === "Home") { e.preventDefault(); move(MIN); } if (e.key === "End") { e.preventDefault(); move(MAX); } };
  const tilt = Math.max(-20, Math.min(20, (Math.atan((hill(x + 1) - hill(x - 1)) * 0.5 * ratio) * 180) / Math.PI));
  const current = dish(winterSpecials[near >= 0 ? near : (seen.at(-1) ?? 0)]);
  const found = near >= 0 || seen.length > 0;

  return (
    <div className="ride">
      <div className="ride-scene" ref={box}>
        <Snow />
        <svg className="ride-moon" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#ffe38a" /><circle cx="36" cy="40" r="7" fill="#f2cf63" /><circle cx="62" cy="62" r="10" fill="#f2cf63" /></svg>
        <svg className="ride-hill" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={line} fill="#8ea6f2" transform="translate(0 -7)" /><path d={line} fill="#fffaf0" /></svg>
        {STOPS.map((s, i) => (
          <div key={s} className={`ride-stop ${seen.includes(i) ? "is-open" : ""}`} style={{ left: `${s}%`, top: `${hill(s)}%` }} aria-hidden="true">
            <Plate dish={dish(winterSpecials[i])} />
            <svg className="cloche" viewBox="0 0 120 80"><circle cx="60" cy="9" r="7" fill="#c93422" /><path d="M6 76C6 38 28 16 60 16s54 22 54 60Z" fill="#c93422" /><path d="M22 62c3-18 12-28 24-32" stroke="#ffb7a8" strokeWidth="6" fill="none" strokeLinecap="round" /></svg>
          </div>
        ))}
        <div className="sledge" role="slider" tabIndex={0} aria-label="Sledge. Slide it to lift each cover" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={Math.round(x)} aria-valuetext={near >= 0 ? `At ${dish(winterSpecials[near]).name}` : "Between dishes"} style={{ left: `${x}%`, top: `${hill(x)}%`, "--tilt": `${tilt}deg` } as React.CSSProperties} onPointerDown={down} onPointerMove={slide} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} onKeyDown={key}>
          <svg viewBox="0 0 150 130" aria-hidden="true">
            <path d="M10 120H122q20 0 18-22" fill="none" stroke="#7c3a17" strokeWidth="6" strokeLinecap="round" /><path d="M36 118V98M100 118V98" stroke="#7c3a17" strokeWidth="6" /><rect x="16" y="88" width="106" height="13" rx="6" fill="#c93422" />
            <g fill="#e3bd86"><circle cx="46" cy="22" r="9" /><circle cx="80" cy="22" r="9" /><circle cx="63" cy="36" r="24" /><ellipse cx="60" cy="72" rx="26" ry="22" /><ellipse cx="86" cy="86" rx="15" ry="9" /></g><circle cx="86" cy="86" r="5" fill="#fff1d8" />
            <ellipse cx="68" cy="43" rx="11" ry="8" fill="#fff1d8" /><circle cx="56" cy="33" r="3" fill="#231303" /><circle cx="76" cy="33" r="3" fill="#231303" /><ellipse cx="68" cy="39" rx="4" ry="3" fill="#231303" />
            <path d="M42 56q20 10 42 0" stroke="#0b7a70" strokeWidth="9" strokeLinecap="round" fill="none" /><path d="M46 58l-16 14" stroke="#0b7a70" strokeWidth="9" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div className="ride-card" aria-live="polite">
        {found ? <><Plate dish={current} /><div><h2>{current.name}</h2><p>{current.note}.</p><p className="ride-price">{inr(current.price)}</p></div><AddButton dish={current}>Add to table</AddButton></>
          : <p className="ride-hint">Drag the teddy’s sledge along the snow to lift each cover. You can use the arrow keys too.</p>}
      </div>
      <p className="fine">{seen.length} of {STOPS.length} covers lifted</p>
    </div>
  );
}
