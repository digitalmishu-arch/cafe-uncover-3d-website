"use client";
import { useEffect, useRef } from "react";
import { dish, winterSpecials } from "@/data/menu";
import { Plate } from "./Bits";
import { gsap } from "./Motion";
import { Snow } from "./Snow";

/** Pinned winter opening: scroll and the hills part, the cafe lights up and a covered dish rises. */
export function WinterScene() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia(root.current!);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(root.current);
      gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.5 } })
        .to(q(".w-moon"), { yPercent: 60, duration: 3 }, 0)
        .to(q(".w-far"), { yPercent: 14, scale: 1.05, duration: 3 }, 0)
        .to(q(".w-hut"), { yPercent: -6, scale: 1.22, duration: 3 }, 0)
        .fromTo(q(".w-lights circle"), { opacity: 0.12 }, { opacity: 1, stagger: 0.06, duration: 0.3 }, 0.4)
        .fromTo(q(".w-window"), { fill: "#1a2f86" }, { fill: "#ffe38a", duration: 0.5 }, 0.7)
        .to(q(".w-near"), { yPercent: 26, scale: 1.18, duration: 3 }, 0)
        .to(q(".w-title"), { yPercent: -30, autoAlpha: 0, duration: 0.6 }, 1.1)
        .fromTo(q(".w-dish"), { yPercent: 130 }, { yPercent: 0, duration: 0.9, ease: "power2.out" }, 1.25)
        .to(q(".w-dish .cloche"), { yPercent: -95, rotate: 16, duration: 0.7, ease: "power2.inOut" }, 2)
        .fromTo(q(".w-after"), { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.3)
        .to({}, { duration: 0.4 });
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="winter-pin" ref={root}>
      <div className="winter-stage">
        <svg className="w-moon" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffe38a" /><circle cx="34" cy="38" r="8" fill="#f2cf63" /><circle cx="63" cy="62" r="11" fill="#f2cf63" /></svg>
        <svg className="w-layer w-far" viewBox="0 0 1440 500" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M-200 500V250Q60 90 300 220T760 170t420 60 460-70V500Z" fill="#2c4bc4" />{[120, 260, 980, 1130, 1300].map((x, i) => <path key={x} d={`M${x} ${250 - (i % 2) * 20}l34 80h-18l26 60h-84l26-60h-18Z`} fill="#17349f" />)}</svg>
        <svg className="w-hut" viewBox="0 0 520 330" aria-hidden="true">
          <path d="M30 330V98H490V330Z" fill="#a94a33" /><path d="M168 76V24h184v52Z" fill="#1d1512" /><path d="M14 132Q260 70 506 132L490 96Q260 40 30 96Z" fill="#fffaf0" />
          <rect className="w-window" x="58" y="170" width="92" height="96" rx="8" fill="#ffe38a" /><rect className="w-window" x="370" y="170" width="92" height="96" rx="8" fill="#ffe38a" /><path d="M104 170V266M58 218H150M416 170V266M370 218H462" stroke="#5b2415" strokeWidth="6" />
          <path d="M190 330V210a70 70 0 0 1 140 0V330Z" fill="#1d1512" /><path className="w-window" d="M206 330V212a54 54 0 0 1 108 0V330Z" fill="#ffe38a" />
          <text x="260" y="61" textAnchor="middle" className="w-sign">uncover</text>
          <g className="w-lights">{Array.from({ length: 17 }, (_, i) => <circle key={i} cx={34 + i * 28.2} cy={146 + Math.round(Math.abs(Math.sin(i * 0.8)) * 12)} r="6" fill={["#ffe38a", "#f7a6c1", "#38c5b5", "#ff7a62"][i % 4]} />)}</g>
        </svg>
        <svg className="w-layer w-near" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 300V120Q300 10 640 110T1440 70V300Z" fill="#fffaf0" /></svg>
        <Snow n={44} />
        <header className="w-title"><h1>Winter is under the lid</h1><p>Three saag plates are on for the season. Scroll to lift the first.</p></header>
        <div className="w-dish" aria-hidden="true"><Plate dish={dish(winterSpecials[1])} /><svg className="cloche" viewBox="0 0 120 80"><circle cx="60" cy="9" r="7" fill="#c93422" /><path d="M6 76C6 38 28 16 60 16s54 22 54 60Z" fill="#c93422" /><path d="M22 62c3-18 12-28 24-32" stroke="#ffb7a8" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></div>
        <p className="w-after">{dish(winterSpecials[1]).name}. Two more are hiding in the snow.</p>
      </div>
    </section>
  );
}
