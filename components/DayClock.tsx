"use client";
import { useEffect, useRef, useState } from "react";
import { Photo } from "./Bits";
import { gsap, lessMotion, ScrollTrigger } from "./Motion";

const day = [
  { h: 12, label: "Noon", title: "The gate opens", text: "Every branch starts at twelve. First coffee, quiet corners and the pick of the tables.", photo: "/photos/hero-interior.jpg", alt: "Daylight through the tall windows of the dining room", pos: "50% 50%" },
  { h: 14.5, label: "Lunch", title: "Three kitchens at once", text: "Someone wants butter chicken, someone wants noodles, someone wants pizza. Nobody has to win.", photo: "/photos/food-spread.jpg", alt: "Pizza, creamy penne, a grilled sandwich and shakes on a slatted table", pos: "50% 60%" },
  { h: 16.5, label: "Afternoon", title: "Pink corner, please", text: "The bloom-covered window is where everybody takes the photo. Order a shake and wait your turn.", photo: "/photos/floral.jpg", alt: "A glowing table beside a pink window frame with climbing roses", pos: "50% 60%" },
  { h: 18.5, label: "Early evening", title: "Out to the patio", text: "Leaves on every side and a striped awning overhead. Pets are welcome at Sector 12.", photo: "/photos/patio.jpg", alt: "The patio with its Uncover wall and a giant teddy bear", pos: "25% 50%" },
  { h: 20.5, label: "Dinner", title: "String lights and a full room", text: "The lamps come on and the kitchen hits its stride. Ask which evenings have live music.", photo: "/photos/interior2.jpg", alt: "A server takes an order at a courtyard table under warm lights", pos: "50% 70%" },
  { h: 23.5, label: "Late", title: "One last plate", text: "Sector 13 serves until 11:30 pm. Uncover Avenue keeps the lights on until 12:30.", photo: "/photos/banner.jpg", alt: "The Uncover gate glowing at night", pos: "50% 60%" },
];

const clockDigits = (h: number) => { const hr = Math.floor(h), m = Math.round((h - hr) * 60), x = hr > 12 ? hr - 12 : hr; return [Math.floor(x / 10), x % 10, Math.floor(m / 10), m % 10]; };
const Reel = ({ n }: { n: number }) => <span className="reel"><i style={{ transform: `translateY(${-n * 10}%)` }}>{Array.from({ length: 10 }, (_, i) => <b key={i}>{i}</b>)}</i></span>;

export function DayClock() {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const [lit, setLit] = useState(true);
  const [waves, setWaves] = useState(0);
  const digits = clockDigits(day[at].h);
  useEffect(() => {
    if (lessMotion()) return;
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>(".day-item");
      items.forEach((it, i) => {
        const set = () => { gsap.to(".hand-h", { rotation: day[i].h * 30, svgOrigin: "100 100", duration: 0.9, ease: "power2.inOut", overwrite: true }); gsap.to(".hand-m", { rotation: day[i].h * 360, svgOrigin: "100 100", duration: 0.9, ease: "power2.inOut", overwrite: true }); setAt(i); };
        ScrollTrigger.create({ trigger: it, start: "top 60%", end: "bottom 60%", onEnter: set, onEnterBack: set });
      });
      gsap.set(".hand-h", { rotation: 360, svgOrigin: "100 100" }); gsap.set(".hand-m", { rotation: 4320, svgOrigin: "100 100" });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <div className="day" ref={root} data-phase={at} data-lit={lit || undefined}>
      <div className="day-clock" aria-hidden="true">
        <svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#fffaf0" /><circle cx="100" cy="100" r="86" fill="none" stroke="#1c3fc0" strokeWidth="2.5" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={i % 3 ? "M100 22V30" : "M100 20V36"} stroke="#231303" strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />)}<g className="hand-h"><path d="M100 104V58" stroke="#c93422" strokeWidth="8" strokeLinecap="round" /></g><g className="hand-m"><path d="M100 108V36" stroke="#231303" strokeWidth="5" strokeLinecap="round" /></g><circle cx="100" cy="100" r="7" fill="#231303" /></svg>
        <div className="odo"><Reel n={digits[0]} /><Reel n={digits[1]} /><em>:</em><Reel n={digits[2]} /><Reel n={digits[3]} /><small>pm</small></div>
      </div>
      <ol>{day.map((d) => <li className="day-item" key={d.label}><Photo src={d.photo} alt={d.alt} pos={d.pos} /><div><p className="day-when">{d.label}</p><h2>{d.title}</h2><p>{d.text}</p></div></li>)}</ol>
      <div className="play">
        <button type="button" className="lamp" aria-pressed={lit} onClick={() => setLit(!lit)}><svg viewBox="0 0 90 120" aria-hidden="true"><path d="M45 0V34" stroke="currentColor" strokeWidth="3" /><path d="M14 74Q18 34 45 34t31 40Z" fill="#c93422" /><circle className="lamp-bulb" cx="45" cy="80" r="12" /></svg><span>{lit ? "Switch the lamp off" : "Switch the lamp on"}</span></button>
        <button type="button" className="teddy" onClick={() => setWaves(waves + 1)}><svg viewBox="0 0 130 130" aria-hidden="true"><g fill="#e3bd86"><circle cx="40" cy="26" r="12" /><circle cx="90" cy="26" r="12" /><circle cx="65" cy="44" r="32" /><ellipse cx="65" cy="100" rx="34" ry="30" /><ellipse cx="28" cy="96" rx="10" ry="19" transform="rotate(24 28 96)" /><ellipse className="teddy-arm" key={waves} data-wave={waves > 0 || undefined} cx="102" cy="78" rx="10" ry="21" transform="rotate(28 102 78)" /></g><ellipse cx="65" cy="54" rx="14" ry="10" fill="#fff1d8" /><circle cx="53" cy="40" r="4" fill="#231303" /><circle cx="77" cy="40" r="4" fill="#231303" /><ellipse cx="65" cy="50" rx="5" ry="3.5" fill="#231303" /><ellipse cx="65" cy="104" rx="19" ry="17" fill="#fff1d8" /></svg><span role="status">{waves ? (waves > 4 ? "Teddy needs a shake after that" : "Teddy waves back") : "Say hello to the patio teddy"}</span></button>
      </div>
    </div>
  );
}
