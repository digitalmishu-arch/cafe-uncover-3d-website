"use client";
import { useRef, useState } from "react";
import { reviews } from "@/data/reviews";
import { Photo } from "./Bits";
export function ReviewCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const [i, setI] = useState(0);
  const go = (n: number) => { const t = track.current!; const k = (n + reviews.length) % reviews.length; t.scrollTo({ left: (t.children[k] as HTMLElement).offsetLeft - t.offsetLeft, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const sync = () => { const t = track.current!; setI(Math.round(t.scrollLeft / t.clientWidth)); };
  return (
    <section className="carousel" aria-roledescription="carousel" aria-label="Guest reviews">
      <ul ref={track} onScroll={sync} tabIndex={0} aria-label="Reviews, scroll sideways">{reviews.map((r, j) => (
        <li key={r.name} aria-label={`${j + 1} of ${reviews.length}`}><Photo src={r.photo} alt="" /><figure><h3>{r.pull}</h3><blockquote>{r.text}</blockquote><figcaption>{r.name}<span>{r.what}</span></figcaption></figure></li>
      ))}</ul>
      <div className="carousel-nav"><button type="button" className="round" aria-label="Previous review" onClick={() => go(i - 1)}>‹</button><p role="status">{i + 1} of {reviews.length}</p><button type="button" className="round" aria-label="Next review" onClick={() => go(i + 1)}>›</button></div>
    </section>
  );
}
