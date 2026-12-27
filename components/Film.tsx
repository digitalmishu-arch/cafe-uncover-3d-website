"use client";
import { useEffect, useRef, useState } from "react";
import { branches } from "@/data/branches";
import { categories, dish, filmPlates } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Plate } from "./Bits";
import type { Cafe } from "@/lib/cafe3d";
import { Go, gsap, lessMotion, ScrollTrigger, useMotion } from "./Motion";
import { useTable } from "./TableContext";

/*
 * The walk-in film. One sticky stage, one scrubbed timeline, one camera move:
 * street > gate > counter > night floor > your seat > out to the night street.
 *
 * The picture is always the 3D cafe, never a photo:
 *   "still"  the first frame, on screen from the first paint
 *   "3d"     the live scene (lib/cafe3d.ts)
 *   "frames" the same camera move as pre-rendered frames, for browsers without WebGL
 * People who prefer reduced motion get five still scenes and a button to play the walk.
 * After changing the 3D scene, run `npm run frames` to refresh public/film/.
 */
/** Where each chapter comes to rest, in timeline units. */
const STOPS = [
  { at: 0, name: "The gate" },
  { at: 3.9, name: "Reception" },
  { at: 6.7, name: "The floor" },
  { at: 10, name: "Your table" },
  { at: 12.6, name: "You’re in" },
];
const END = 12.8;
type Mode = "still" | "3d" | "frames";
const FRAMES = 96;
const frameSrc = (shape: string, i: number) => `/film/${shape}-${i}.webp`;
const PORTRAIT = "(max-aspect-ratio: 17/20)";

/** One picture from the film, in the shape that suits the screen. */
function Still({ at, className = "still", eager }: { at: number; className?: string; eager?: boolean }) {
  const i = Math.round((at / END) * (FRAMES - 1));
  // eslint-disable-next-line @next/next/no-img-element
  return <picture className={className}><source media={PORTRAIT} srcSet={frameSrc("tall", i)} /><img src={frameSrc("wide", i)} alt="" loading={eager ? "eager" : "lazy"} /></picture>;
}

/** Plays the pre-rendered frames on a plain canvas, following the same film time as the 3D scene. */
async function playFrames(cv: HTMLCanvasElement, time: { current: number }) {
  const c = cv.getContext("2d")!;
  const shape = matchMedia(PORTRAIT).matches ? "tall" : "wide";
  const shots: (HTMLImageElement | undefined)[] = [];
  const load = (i: number) => { const im = new Image(); im.src = frameSrc(shape, i); return im.decode().then(() => { shots[i] = im; }).catch(() => {}); };
  const all = Array.from({ length: FRAMES }, (_, i) => i);
  let live = true, frame = 0, drawn = "";
  await Promise.all(all.filter((i) => i % 6 === 0 || i === FRAMES - 1).map(load));
  void (async () => { for (const i of all) if (live && !shots[i]) await load(i); })();
  const paint = (im: HTMLImageElement, alpha: number) => { const k = Math.max(cv.width / im.width, cv.height / im.height), w = im.width * k, h = im.height * k; c.globalAlpha = alpha; c.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h); };
  const loop = () => {
    frame = requestAnimationFrame(loop);
    const f = Math.min(FRAMES - 1, Math.max(0, (time.current / END) * (FRAMES - 1)));
    let lo = Math.floor(f), hi = lo + 1;
    while (lo > 0 && !shots[lo]) lo--;
    while (hi < FRAMES - 1 && !shots[hi]) hi++;
    const w = Math.round(cv.clientWidth * Math.min(devicePixelRatio, 2)), h = Math.round(cv.clientHeight * Math.min(devicePixelRatio, 2));
    const key = `${f.toFixed(2)}/${lo}/${hi}/${w}/${h}`;
    if (key === drawn || !shots[lo]) return;
    drawn = key;
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    paint(shots[lo]!, 1);
    if (shots[hi]) paint(shots[hi]!, (f - lo) / (hi - lo));
  };
  loop();
  return () => { live = false; cancelAnimationFrame(frame); };
}

export function Film() {
  const root = useRef<HTMLElement>(null);
  const { scrollTo } = useMotion();
  const { table } = useTable();
  const [chapter, setChapter] = useState(0);
  const [mode, setMode] = useState<Mode>("still");
  const [walk, setWalk] = useState(false);
  const flat = useRef<HTMLCanvasElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cafe = useRef<Cafe | null>(null);
  const time = useRef(0);
  const tableNo = useRef(table);

  useEffect(() => { tableNo.current = table; cafe.current?.setTable(table); }, [table]);

  // Load the 3D cafe. Without WebGL the pre-rendered frames take over.
  useEffect(() => {
    const ready = () => window.dispatchEvent(new Event("uncover:film"));
    if (lessMotion() && !walk) { ready(); return; }
    let stop: (() => void) | undefined;
    const fallback = () => playFrames(flat.current!, time).then((off) => { if (!live) { off(); return; } stop = off; setMode("frames"); ready(); });
    const cv = canvas.current!;
    let live = true, seen = true, frame = 0, last = 0;
    const lost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); void fallback(); };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; });
    const fit = () => cafe.current?.resize();
    const probe = document.createElement("canvas").getContext("webgl2");
    probe?.getExtension("WEBGL_lose_context")?.loseContext();
    if (!probe) { void fallback(); return () => { live = false; stop?.(); }; }
    import("@/lib/cafe3d")
      .then((m) => m.createCafe(cv, { plates: filmPlates.map((id) => dish(id).photo!), menu: categories, table: tableNo.current }))
      .then((c) => {
        if (!live) { c.dispose(); return; }
        cafe.current = c;
        (cv as HTMLCanvasElement & { cafe?: Cafe }).cafe = c; // scripts/film-frames.mjs renders through this
        c.setTable(tableNo.current);
        setMode("3d");
        ready();
        io.observe(cv); addEventListener("resize", fit); cv.addEventListener("webglcontextlost", lost);
        const loop = (now: number) => { frame = requestAnimationFrame(loop); if (seen && now - last > 12) { last = now; c.render(time.current, now / 1000); } };
        frame = requestAnimationFrame(loop);
      })
      .catch(fallback);
    return () => { live = false; stop?.(); cancelAnimationFrame(frame); io.disconnect(); removeEventListener("resize", fit); cv.removeEventListener("webglcontextlost", lost); cafe.current?.dispose(); cafe.current = null; };
  }, [walk]);

  useEffect(() => {
    const el = root.current!;
    const html = document.documentElement;
    html.classList.toggle("walk-on", walk);
    const mm = gsap.matchMedia(el);
    mm.add(walk ? "all" : "(prefers-reduced-motion: no-preference)", () => {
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
      hush(".say-gate", 0.9);
      say(".say-hall", 3.05); hush(".say-hall", 4.35);
      say(".say-floor", 6); hush(".say-floor", 7.15);
      say(".say-table", 8.9);
      tl.fromTo(q(".landings"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 9.2);
      q(".landing").forEach((p, i) => { tl.fromTo(p, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, 9.25 + i * 0.12); });
      tl.to(q(".table-rest"), { autoAlpha: 0, duration: 0.4 }, 10.45);
      say(".say-in", 11.6);
      tl.to({}, { duration: END - tl.duration() });

      const st = ScrollTrigger.create({ trigger: el, start: "top bottom", end: "bottom 80px", onToggle: (s) => html.classList.toggle("in-film", s.isActive) });
      return () => { st.kill(); html.classList.remove("in-film"); };
    });
    return () => mm.revert();
  }, [walk]);

  const jump = (i: number) => {
    const el = root.current!;
    scrollTo(el.offsetTop + (el.offsetHeight - innerHeight) * (STOPS[i].at / END));
  };

  return (
    <section className={`film is-${mode}`} data-mode={mode} ref={root} aria-label="Walk into Cafe Uncover">
      <div className="stage">
        <Still at={0} className="poster" eager />
        <canvas ref={canvas} className="film-3d film-live" aria-hidden="true" />
        <canvas ref={flat} className="film-3d film-flat" aria-hidden="true" />
        <div className="scene scene-gate">
          <Still at={0} />
          <div className="say say-gate"><h1>Cafe Uncover</h1><p>Dwarka, New Delhi. <span className="cue">Scroll to open the gate.</span></p><button type="button" className="btn btn-butter play-walk" onClick={() => setWalk(true)}>Play the walk-in</button></div>
        </div>
        <div className="scene scene-hall">
          <Still at={STOPS[1].at} />
          <div className="say say-hall"><h2>First, a hello</h2><p>The menu hangs at reception. Three kitchens are already firing.</p></div>
        </div>
        <div className="scene scene-floor">
          <Still at={STOPS[2].at} />
          <div className="say say-floor"><h2>The lights go low</h2><p>Live-music evenings, soft lamps and a room that’s wide awake.</p></div>
        </div>
        <div className="scene scene-table">
          <Still at={STOPS[3].at} />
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
          <Still at={STOPS[4].at} />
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
