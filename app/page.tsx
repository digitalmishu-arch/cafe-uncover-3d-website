import type { CSSProperties } from "react";
import { branches } from "@/data/branches";
import { categories, dish, dishes, winterSpecials } from "@/data/menu";
import { reviews, ratings } from "@/data/reviews";
import { inr } from "@/lib/whatsapp";
import { AddButton, Badge, Marquee, Photo, Plate } from "@/components/Bits";
import { Film } from "@/components/Film";
import { Go } from "@/components/Motion";
import { Snow } from "@/components/Snow";

const floaters = ["margherita-pizza", "veg-momos", "brownie-shake", "uncover-butter-chicken", "alfredo-pasta", "crispy-corn"];
const rails = [
  { word: "Food", cats: ["Small Plates", "Pizza & Pasta", "Indian Mains", "Dimsum & Asian"] },
  { word: "Drinks, dessert and brunch", cats: ["Drinks & Dessert", "Continental", "Platters & Brunch", "Winter Specials"] },
];
const faces: Record<string, string> = { "Small Plates": "tandoori-paneer", "Dimsum & Asian": "veg-momos", "Pizza & Pasta": "mediterranean-pizza", "Indian Mains": "uncover-butter-chicken", Continental: "avocado-smash-toast", "Platters & Brunch": "macho-nachos", "Drinks & Dessert": "mango-bubble-tea", "Winter Specials": "paneer-da-saag-makki-roti" };
const tones = ["tomato", "butter", "teal", "pink"];

export default function Home() {
  const quote = reviews[0];
  return (
    <>
      <Film />
      <section className="welcome">
        <div className="floaters" aria-hidden="true">{floaters.map((id, i) => <Plate key={id} dish={dish(id)} className={`f${i + 1}`} />)}</div>
        <h2>Three kitchens, one long table</h2>
        <p>Naan from the tandoor, noodles from the wok and pizza from the oven, all at the same table. Bring the family, the whole gang or the dog.</p>
        <Go href="/about/" className="btn btn-line">Spend a day here</Go>
        <Badge />
      </section>

      <section className="rails" aria-label="Menu sections">
        {rails.map((r, i) => (
          <div key={r.word}>
            <Marquee speed={38} reverse={i % 2 === 1} className="word-band">{Array.from({ length: 6 }, (_, j) => <span key={j} aria-hidden={j > 0 || undefined}>{r.word}</span>)}</Marquee>
            <Marquee speed={46} reverse={i % 2 === 0} className="card-band">
              {r.cats.map((c, j) => (
                <Go key={c} href={`/menu/?category=${encodeURIComponent(c)}`} className={`cat-card c-${tones[(j + i) % 4]}`}>
                  <Plate dish={dish(faces[c])} /><b>{c}</b><span>{dishes.filter((d) => d.cat === c).length} dishes</span>
                </Go>
              ))}
            </Marquee>
          </div>
        ))}
        <div className="center"><Go href="/menu/" className="btn btn-butter">See all {dishes.length} dishes</Go></div>
      </section>

      <section className="winter-tease">
        <Snow />
        <div className="winter-copy"><h2>Saag season is here</h2><p>Three winter plates, slow greens and hot bread. They leave when the cold does.</p><Go href="/whats-new/" className="btn btn-butter">See what’s new</Go></div>
        <ul>{winterSpecials.map((id) => { const d = dish(id); return <li key={id}><Plate dish={d} /><b>{d.name}</b><span>{inr(d.price)}</span><AddButton dish={d} /></li>; })}</ul>
      </section>

      <section className="spotlight">
        <Photo src={quote.photo} alt="The patio at Cafe Uncover" pos="20% 50%" />
        <figure><blockquote>{quote.text}</blockquote><figcaption>{quote.name}, birthday host</figcaption>
          <p className="spot-scores">{ratings.slice(0, 3).map((r) => <span key={r.where}><b>{r.score}</b> {r.where}</span>)}</p>
          <Go href="/reviews/" className="btn btn-ink">Read the reviews</Go></figure>
      </section>

      <section className="find-tease">
        <h2>Three doors in Dwarka</h2>
        <ul className="arches">{branches.map((b, i) => (
          <li key={b.id} style={{ "--i": i } as CSSProperties}><Go href={`/find-us/#${b.id}`} className={`arch c-${b.colour}`}><Photo src={b.photo} alt="" pos={b.photoPos} /><b>{b.short}</b><span>{b.tag}</span></Go></li>
        ))}</ul>
        <div className="center"><Go href="/reserve/" className="btn btn-butter">Reserve a table</Go></div>
      </section>
    </>
  );
}
