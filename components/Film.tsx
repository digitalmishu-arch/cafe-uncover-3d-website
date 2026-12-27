"use client";
import { useEffect, useRef, useState } from "react";
import { branches } from "@/data/branches";
import { categories, dish, dishes, filmPlates } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Mark, Photo, Plate } from "./Bits";
import type { Cafe } from "@/lib/cafe3d";
import { Go, gsap, lessMotion, ScrollTrigger, useMotion } from "./Motion";
import { useTable } from "./TableContext";

/*
 * The walk-in film. One sticky stage, one scrubbed timeline, one forward move:
 * gate > reception > night floor > your table > out to the night street.
 *
 * It has two pictures behind the same captions:
 *   "3d"    a low-poly cafe with a single camera path (lib/cafe3d.ts)
 *   "photo" real photos with openings cut out, used while 3D loads or if WebGL fails
 * People who prefer reduced motion get the photo scenes stacked, with no animation.
 *
 * The openings are cut out of the real photos. Numbers are % of each photo.
 * If you swap a photo, re-measure its opening here.
 */
type Pt = [number, number];
const arc = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n: number): Pt[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const cut = (hole: Pt[]) =>
  `polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${[...hole, hole[0]].map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(", ")}, 0% 0%)`;

const ARCH = { left: 42, right: 58.4, top: 39.5, spring: 46.5, bottom: 81.6 };
const archCut = cut([[ARCH.left, ARCH.bottom], ...arc((ARCH.left + ARCH.right) / 2, ARCH.spring, (ARCH.right - ARCH.left) / 2, ARCH.spring - ARCH.top, 180, 360, 24), [ARCH.right, ARCH.bottom]]);
const ovalCut = cut(arc(42.8, 53.1, 6.3, 8.8, 0, 360, 40));

/** Where each chapter comes to rest, in timeline units. */
const STOPS = [
  { at: 0, name: "The gate" },
  { at: 3.9, name: "Reception" },
  { at: 6.7, name: "The floor" },
  { at: 10, name: "Your table" },
  { at: 12.6, name: "You’re in" },
];
const END = 12.8;
type Mode = "photo" | "3d";

export function Film() {
  const root = useRef<HTMLElement>(null);
  const { scrollTo } = useMotion();
  const { table } = useTable();
  const [chapter, setChapter] = useState(0);
  const [mode, setMode] = useState<Mode>("photo");
  const canvas = useRef<HTMLCanvasElement>(null);
  const cafe = useRef<Cafe | null>(null);
  const time = useRef(0);
  const tableNo = useRef(table);

  useEffect(() => { tableNo.current = table; cafe.current?.setTable(table); }, [table]);

  // Load the 3D cafe. Any failure keeps the photo version, which is already on screen.
  useEffect(() => {
    const ready = () => window.dispatchEvent(new Event("uncover:film"));
    const saver = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const probe = document.createElement("canvas").getContext("webgl2");
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    if (lessMotion() || saver || !probe) { ready(); return; }
    const cv = canvas.current!;
    let live = true, seen = true, frame = 0, last = 0;
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); setMode("photo"); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    const fit = () => cafe.current?.resize();
    import("@/lib/cafe3d")
      .then((m) => m.createCafe(cv, { plates: filmPlates.map((id) => dish(id).photo!), menu: categories, table: tableNo.current }))
      .then((c) => {
        if (!live) { c.dispose(); return; }
        cafe.current = c;
        c.setTable(tableNo.current);
        setMode("3d");
        ready();
        io.observe(cv); addEventListener("resize", fit); cv.addEventListener("webglcontextlost", lost);
        const loop = (now: number) => { frame = requestAnimationFrame(loop); if (seen && now - last > 12) { last = now; c.render(time.current, now / 1000); } };
        frame = requestAnimationFrame(loop);
      })
      .catch(ready);
    return () => { live = false; cancelAnimationFrame(frame); io.disconnect(); removeEventListener("resize", fit); cv.removeEventListener("webglcontextlost", lost); cafe.current?.dispose(); cafe.current = null; };
  }, []);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    const mm = gsap.matchMedia(el);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const q = gsap.utils.selector(el);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6,
          onUpdate: (s) => { const t = s.progress * END; let i = 0; STOPS.forEach((c, j) => { if (t >= c.at - 0.9) i = j; }); setChapter(i); },
        },
      });
      const say = (sel: string, at: number) => tl.fromTo(q(sel), { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out" }, at);
      const hush = (sel: string, at: number) => tl.to(q(sel), { autoAlpha: 0, y: -36, duration: 0.4 }, at);

      tl.to(time, { current: END, duration: END }, 0);
      const photo = mode === "photo";

      // 1. The gate doors swing in, then we walk through the arch.
      if (photo) tl.to(q(".door-l"), { rotateY: 98, duration: 1.5, ease: "power1.inOut" }, 0.25)
        .to(q(".door-r"), { rotateY: -98, duration: 1.5, ease: "power1.inOut" }, 0.25)
        .to(q(".set-gate"), { scale: 1.25, duration: 1.4 }, 0)
        .to(q(".set-gate"), { scale: 8, duration: 1.9, ease: "power2.in" }, 1.4)
        .to(q(".set-gate"), { autoAlpha: 0, duration: 0.35 }, 2.95)
        .fromTo(q(".set-hall"), { scale: 1 }, { scale: 1.08, duration: 3.2 }, 0.8);
      hush(".say-gate", 0.9);
      // 2. Reception. The menu board drops on its chains.
      if (photo) tl.fromTo(q(".board"), { yPercent: -130, rotate: -5, autoAlpha: 1 }, { yPercent: 0, rotate: 0, duration: 0.9, ease: "back.out(1.5)" }, 2.75);
      say(".say-hall", 3.05);
      hush(".say-hall", 4.35);
      if (photo) tl.to(q(".board"), { yPercent: -130, rotate: 3, duration: 0.6, ease: "power1.in" }, 4.35)
        .set(q(".board"), { autoAlpha: 0 }, 5)
        // 3. Through the oval window to the night floor.
        .set(q(".scene-floor"), { autoAlpha: 1 }, 0.5)
        .to(q(".set-hall"), { scale: 15, duration: 1.7, ease: "power2.in" }, 4.4)
        .to(q(".set-hall"), { autoAlpha: 0, duration: 0.35 }, 5.75)
        .fromTo(q(".scene-floor .photo"), { scale: 1 }, { scale: 1.14, duration: 3.4 }, 4.6)
        .fromTo(q(".mirrorball"), { yPercent: -140 }, { yPercent: 0, duration: 0.8, ease: "power2.out" }, 5.6);
      say(".say-floor", 6);
      hush(".say-floor", 7.15);
      // 4. Sit down: the room tips up and away, the table comes to meet you.
      if (photo) tl.to(q(".scene-floor"), { yPercent: -22, duration: 1.1, ease: "power1.in" }, 7.3)
        .fromTo(q(".scene-table"), { autoAlpha: 1, yPercent: 101, rotateX: -38 }, { yPercent: 0, rotateX: 0, duration: 1.2, ease: "power2.out" }, 7.3);
      if (!photo) tl.fromTo(q(".landings"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 8.85);
      say(".say-table", 8.1);
      q(".landing").forEach((p, i) => {
        if (!photo) tl.fromTo(p, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 8.95 + i * 0.22);
        else tl.fromTo(p, { autoAlpha: 0, y: -260, scale: 1.7, rotate: i % 2 ? 22 : -22 }, { autoAlpha: 1, y: 0, scale: 1, rotate: 0, duration: 0.55, ease: "bounce.out" }, 8.45 + i * 0.32);
      });
      // 5. Photo: the middle of the table opens on to the patio. 3D: the camera rises out to the street.
      if (!photo) tl.to(q(".table-rest"), { autoAlpha: 0, duration: 0.4 }, 10.45).set(q(".scene-in"), { autoAlpha: 1 }, 10.4);
      else tl.set(q(".scene-in"), { autoAlpha: 1 }, 10.4)
        .fromTo(q(".scene-in"), { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(120% at 50% 50%)", duration: 1.3, ease: "power2.in" }, 10.4)
        .fromTo(q(".scene-in .photo"), { scale: 1.35 }, { scale: 1, duration: 2 }, 10.4)
        .to(q(".scene-table .table-rest"), { scale: 1.35, duration: 1.3, ease: "power2.in" }, 10.4)
        .set(q(".scene-table"), { autoAlpha: 0 }, 11.75);
      say(".say-in", 11.6);
      tl.to({}, { duration: END - tl.duration() });

      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom 80px", onToggle: (s) => html.classList.toggle("in-film", s.isActive) });
      return () => { st.kill(); html.classList.remove("in-film"); };
    });
    return () => mm.revert();
  }, [mode]);

  const jump = (i: number) => {
    const el = root.current!;
    scrollTo(el.offsetTop + (el.offsetHeight - innerHeight) * (STOPS[i].at / END));
  };

  return (
    <section className={`film is-${mode}`} data-mode={mode} ref={root} aria-label="Walk into Cafe Uncover">
      <div className="stage">
        <canvas ref={canvas} className="film-3d" aria-hidden="true" />
        <div className="scene scene-floor">
          <Photo src="/photos/hero-interior-film.webp" alt="The long dining room at Cafe Uncover, lamps lit" eager pos="50% 60%" />
          <div className="night" aria-hidden="true"><i /><i /><i /><i /></div>
          <svg className="mirrorball" viewBox="0 0 120 260" aria-hidden="true"><path d="M60 0V150" stroke="#fff6e0" strokeWidth="2" /><circle cx="60" cy="200" r="50" fill="#cfd9ff" /><g fill="none" stroke="#5a6fc4" strokeWidth="2"><ellipse cx="60" cy="200" rx="18" ry="50" /><ellipse cx="60" cy="200" rx="36" ry="50" /><path d="M60 150V250M13 184H107M10 200H110M13 216H107M24 168H96M24 232H96" /></g><path d="M36 172l14-8 2 12-14 8zM70 206h14v10H70z" fill="#fff" /><path d="M28 206h12v10H28z" fill="#f7a6c1" /><path d="M72 172l14 6-2 10-14-6z" fill="#ffe38a" /></svg>
          <div className="say say-floor"><h2>The lights go low</h2><p>Live-music evenings, soft lamps and a room that’s wide awake.</p></div>
        </div>

        <div className="scene scene-hall">
          <div className="set set-hall"><div className="cutout" style={{ clipPath: ovalCut }}><Photo src="/photos/chef-film.webp" alt="Brick and blue walls, hanging ferns and wooden tables inside the cafe" eager /></div></div>
          <div className="board">
            <div className="board-in">
              <p>On the menu</p>
              <ul>{categories.map((c) => <li key={c}><Go href={`/menu/?category=${encodeURIComponent(c)}`}>{c}</Go><span>{dishes.filter((d) => d.cat === c).length}</span></li>)}</ul>
            </div>
          </div>
          <div className="say say-hall"><h2>First, a hello</h2><p>The menu hangs at reception. Three kitchens are already firing.</p></div>
        </div>

        <div className="scene scene-gate">
          <div className="set set-gate">
            <div className="cutout" style={{ clipPath: archCut }}><Photo src="/photos/banner-film.webp" alt="The lit entrance gate of Uncover at dusk, with a striped wooden arch" eager /></div>
            <div className="doors" aria-hidden="true" style={{ left: `${ARCH.left}%`, top: `${ARCH.top}%`, width: `${ARCH.right - ARCH.left}%`, height: `${ARCH.bottom - ARCH.top}%` }}>
              <div className="door door-l"><Mark /></div><div className="door door-r"><Mark /></div>
            </div>
          </div>
          <div className="say say-gate"><h1>Cafe Uncover</h1><p>Dwarka, New Delhi. Scroll to open the gate.</p></div>
        </div>

        <div className="scene scene-table">
          <div className="table-rest">
            <div className="say say-table"><h2>This one’s yours</h2><p>Table {table}. Take a seat and add what you fancy.</p></div>
            <ul className="landings">
              {filmPlates.map((id) => { const d = dish(id); return (
                <li className="landing" key={id}><Plate dish={d} /><div><b>{d.name}</b><span>{inr(d.price)}</span></div><AddButton dish={d} /></li>
              ); })}
            </ul>
          </div>
        </div>

        <div className="scene scene-in">
          <Photo src="/photos/patio-film.webp" alt="The leafy patio with its Uncover wall, striped awning and wooden tables" eager pos="38% 50%" />
          <div className="say say-in">
            <h2>You’re in</h2>
            <p>Pick your Uncover, or go straight to the food.</p>
            <ul>{branches.map((b) => <li key={b.id}><Go href={`/find-us/#${b.id}`} className={`door-link c-${b.colour}`}><b>{b.short}</b><span>{b.tag}</span></Go></li>)}</ul>
            <Go href="/menu/" className="btn btn-butter">Open the menu</Go>
          </div>
        </div>

        <div className="film-rail">
          <ol>{STOPS.map((s, i) => <li key={s.name}><button type="button" aria-label={`Go to: ${s.name}`} aria-current={i === chapter ? "step" : undefined} onClick={() => jump(i)}><span>{s.name}</span></button></li>)}</ol>
          <button type="button" className="textlink" onClick={() => jump(STOPS.length - 1)} data-gone={chapter === STOPS.length - 1 || undefined}>Skip the walk</button>
        </div>
      </div>
    </section>
  );
}
