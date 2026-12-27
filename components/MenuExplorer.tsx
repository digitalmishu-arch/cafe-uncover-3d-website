"use client";
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { categories, dish, dishes, type Dish } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Marquee, Plate, VegDot } from "./Bits";
import { Dialog, lessMotion } from "./Motion";

/** The unfiltered menu reads as three bands. Bakehouse gathers the baked things from across the sections. */
const BAKES = ["uncover-croissant-sandwich", "avocado-smash-toast", "brownie-with-ice-cream", "vada-pao-slider", "uncover-family-naan"];
const bands: { word: string; rows: [string, Dish[]][] }[] = [
  { word: "Beverages", rows: [["Shakes, tea and coffee", dishes.filter((d) => d.cat === "Drinks & Dessert" && !BAKES.includes(d.id))]] },
  { word: "Food", rows: categories.filter((c) => c !== "Drinks & Dessert").map((c) => [c, dishes.filter((d) => d.cat === c && !BAKES.includes(d.id))]) },
  { word: "Bakehouse", rows: [["Baked and buttery", BAKES.map(dish)]] },
];
const tones = ["tomato", "teal", "pink", "butter"];
const toneOf = (d: Dish) => tones[categories.indexOf(d.cat) % 4];
/** What to put next to a dish. Simple house rules, not sales data. */
const partners: Record<string, string[]> = {
  "Small Plates": ["cold-coffee", "honey-chilli-potato"], "Dimsum & Asian": ["matcha-bubble-tea", "crispy-corn"], "Pizza & Pasta": ["brownie-shake", "macho-nachos"],
  "Indian Mains": ["garlic-naan", "uncover-dal-makhani"], Continental: ["cold-coffee", "brownie-with-ice-cream"], "Platters & Brunch": ["mango-bubble-tea", "butter-naan"],
  "Drinks & Dessert": ["avocado-smash-toast", "macho-nachos"], "Winter Specials": ["uncover-dal-makhani", "brownie-with-ice-cream"],
};
const pairs = (d: Dish) => [...partners[d.cat], "margherita-pizza"].filter((id) => id !== d.id).map(dish).filter((x) => x.veg || !d.veg).slice(0, 2);

function Row({ d, onOpen }: { d: Dish; onOpen: (d: Dish) => void }) {
  return (
    <li className={`menu-row c-${toneOf(d)}`} data-dish-row={d.id}>
      <button type="button" className="menu-open" aria-label={`${d.name}, details`} onClick={() => onOpen(d)}>
        <Plate dish={d} /><span className="menu-text"><b><VegDot veg={d.veg} />{d.name}</b><small>{d.note}</small></span>
      </button>
      <div className="menu-buy"><b>{inr(d.price)}</b><AddButton dish={d} /></div>
    </li>
  );
}
function Rail({ title, list, onOpen }: { title: string; list: Dish[]; onOpen: (d: Dish) => void }) {
  const ref = useRef<HTMLUListElement>(null);
  const by = (n: number) => ref.current!.scrollBy({ left: n * ref.current!.clientWidth * 0.8, behavior: lessMotion() ? "auto" : "smooth" });
  return (
    <section className="rail" aria-label={title}>
      <header><h3>{title}</h3><div><button type="button" className="round" aria-label={`Back through ${title}`} onClick={() => by(-1)}>‹</button><button type="button" className="round" aria-label={`More ${title}`} onClick={() => by(1)}>›</button></div></header>
      <ul ref={ref}>{list.map((d) => <Row key={d.id} d={d} onOpen={onOpen} />)}</ul>
    </section>
  );
}

export function MenuExplorer() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");
  const [veg, setVeg] = useState(false);
  const [shown, setShown] = useState<Dish | null>(null);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const query = useDeferredValue(q.trim().toLowerCase());

  // Links such as /menu/?category=Continental open on that section.
  useEffect(() => {
    const c = new URLSearchParams(location.search).get("category");
    if (c && categories.includes(c)) setCat(c);
  }, []);
  const pick = (c: string) => {
    setCat(c);
    history.replaceState(history.state, "", c === "All" ? location.pathname : `?category=${encodeURIComponent(c)}`);
  };

  const list = useMemo(() => dishes.filter((d) => (cat === "All" || d.cat === cat) && (!veg || d.veg) && query.split(/\s+/).every((w) => `${d.name} ${d.note} ${d.cat}`.toLowerCase().includes(w))), [cat, veg, query]);
  const groups = categories.map((c) => [c, list.filter((d) => d.cat === c)] as const).filter(([, l]) => l.length);
  const plain = cat === "All" && !veg && !query;
  const show = (d: Dish) => { setShown(d); setOpen(true); };
  const reset = () => { setQ(""); setVeg(false); pick("All"); };

  return (
    <>
      <div className="tools">
        <label className="search"><span className="sr">Search the menu</span><input type="search" value={q} placeholder="Search dishes" onChange={(e) => setQ(e.target.value)} /></label>
        <label className="switch"><input type="checkbox" checked={veg} onChange={(e) => setVeg(e.target.checked)} /><i aria-hidden="true" />Veg only</label>
        <div className="chips" role="group" aria-label="Menu sections" data-lenis-prevent-touch>{["All", ...categories].map((c) => <button type="button" key={c} aria-pressed={cat === c} onClick={() => pick(c)}>{c}</button>)}</div>
        <p className="found" role="status">{list.length} {list.length === 1 ? "dish" : "dishes"}</p>
      </div>
      {groups.length === 0 && <div className="none"><h2>No dish matches that</h2><p>Try a shorter word, or clear the filters.</p><button type="button" className="btn btn-butter" onClick={reset}>Clear filters</button></div>}
      {plain
        ? bands.map((b, i) => (
          <div className="band" key={b.word}>
            <h2 className="sr">{b.word}</h2>
            <div aria-hidden="true"><Marquee speed={30} reverse={i % 2 === 1} className="word-band">{Array.from({ length: 6 }, (_, j) => <span key={j}>{b.word}</span>)}</Marquee></div>
            {b.rows.map(([title, l]) => <Rail key={title} title={title} list={l} onOpen={show} />)}
          </div>
        ))
        : groups.map(([c, l]) => <section className="menu-group" key={c} aria-label={c}><h2>{c}</h2><ul>{l.map((d) => <Row key={d.id} d={d} onOpen={show} />)}</ul></section>)}
      <Dialog open={open} onClose={close} label={shown?.name ?? "Dish"} className="dish-card">
        {shown && (
          <div className={`dish-in c-${toneOf(shown)}`} key={shown.id}>
            <button type="button" className="round" aria-label="Close dish" onClick={close}>×</button>
            <div className="dish-stage"><Plate dish={shown} /><svg className="cloche" viewBox="0 0 120 80" aria-hidden="true"><circle cx="60" cy="9" r="7" fill="#ffe38a" /><path d="M6 76C6 38 28 16 60 16s54 22 54 60Z" fill="#ffe38a" /><path d="M22 62c3-18 12-28 24-32" stroke="#fffaf0" strokeWidth="6" fill="none" strokeLinecap="round" /></svg></div>
            <div className="dish-info"><h2>{shown.name}</h2>
              <p className="dish-facts"><VegDot veg={shown.veg} /> {shown.veg ? "Vegetarian" : "Non-vegetarian"}, from {shown.cat}</p>
              <p>{shown.note}.</p>
              {!shown.photo && <p className="fine">Drawn plate. The real one may be plated differently.</p>}
              <div className="dish-buy"><b data-dish-price>{inr(shown.price)}</b><AddButton dish={shown} after={close}>Add to table</AddButton></div>
              <div className="dish-pairs"><h3>Good beside it</h3><ul>{pairs(shown).map((d) => <li key={d.id}><button type="button" onClick={() => setShown(d)}><Plate dish={d} /><span>{d.name}<small>{inr(d.price)}</small></span></button></li>)}</ul></div></div>
          </div>
        )}
      </Dialog>
    </>
  );
}
