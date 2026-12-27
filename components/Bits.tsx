"use client";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import type { Dish } from "@/data/menu";
import { site } from "@/data/site";
import { PlateArt } from "./PlateArt";
import { useTable } from "./TableContext";

/** The Uncover mark: a dish cover being lifted off its plate. */
export function Mark({ className = "" }: { className?: string }) {
  return (
    <svg className={`mark ${className}`} viewBox="0 0 64 56" aria-hidden="true" focusable="false">
      <g className="mark-lid"><path d="M10 36C10 20 20 11 32 11s22 9 22 25Z" fill="currentColor" /><circle cx="32" cy="7" r="4" fill="currentColor" /><path d="M18 31c1-8 5-12 10-14" stroke="var(--mark-cut,#17349f)" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
      <path d="M4 44H60Q56 53 46 53H18Q8 53 4 44Z" fill="currentColor" />
    </svg>
  );
}

/** Photo with two safety nets: the live copy, then a branded panel. Never a blank box. */
export function Photo({ src, alt, className = "", pos, eager }: { src: string; alt: string; className?: string; pos?: string; eager?: boolean }) {
  const ref = useRef<HTMLImageElement>(null);
  const fail = () => {
    const el = ref.current;
    if (!el) return;
    const file = src.split("/").pop()!.replace("-film.webp", ".jpg");
    if (!el.dataset.tried && src.startsWith("/photos/")) { el.dataset.tried = "1"; el.src = site.photoBackup + file; }
    else el.parentElement?.classList.add("photo-missing");
  };
  // Catches an error that fired before React attached the handler.
  useEffect(() => { const el = ref.current; if (el?.complete && el.naturalWidth === 0) fail(); });
  return (
    <span className={`photo ${className}`}>
      <img ref={ref} src={src} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" onError={fail} style={pos ? { objectPosition: pos } : undefined} />
    </span>
  );
}

/** A dish on its plate: the real photo when there is one of that exact dish, else a drawing of it. */
export function Plate({ dish, className = "", style }: { dish: Dish; className?: string; style?: CSSProperties }) {
  return (
    <span className={`plate ${className}`} style={style} data-dish={dish.id}>
      <PlateArt art={dish.art} />
      {dish.photo && <img src={dish.photo} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
    </span>
  );
}

export function VegDot({ veg }: { veg: boolean }) {
  return <span className={`vegdot ${veg ? "is-veg" : "is-nonveg"}`} role="img" aria-label={veg ? "Vegetarian" : "Contains meat, fish or egg"} />;
}

export function AddButton({ dish, children = "Add", className = "", after }: { dish: Dish; children?: ReactNode; className?: string; after?: () => void }) {
  const { add } = useTable();
  return (
    <button type="button" className={`btn btn-butter ${className}`} data-add={dish.id} aria-label={`Add ${dish.name} to your table`} onClick={() => { add(dish.id); after?.(); }}>
      {children}
    </button>
  );
}

/** Endless band. The extra copies fill wide screens and are hidden from assistive tech and keyboard. */
export function Marquee({ children, speed = 40, reverse, className = "" }: { children: ReactNode; speed?: number; reverse?: boolean; className?: string }) {
  return (
    <div className={`marquee ${reverse ? "is-reverse" : ""} ${className}`} style={{ "--speed": `${speed}s` } as CSSProperties}>
      <div className="marquee-run">{children}</div>
      {[1, 2, 3].map((n) => <div key={n} className="marquee-run" aria-hidden="true" inert>{children}</div>)}
    </div>
  );
}

export function Badge({ text = "Cafe Uncover, Dwarka. Lift the lid. " }: { text?: string }) {
  return (
    <div className="badge" aria-hidden="true">
      <svg viewBox="0 0 200 200"><defs><path id="badge-ring" d="M100 100m-74 0a74 74 0 1 1 148 0a74 74 0 1 1-148 0" /></defs><text><textPath href="#badge-ring" textLength="455">{text}</textPath></text></svg>
      <Mark />
    </div>
  );
}
