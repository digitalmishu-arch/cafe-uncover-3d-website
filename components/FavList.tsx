"use client";
import { useState } from "react";
import { dish, favourites } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Plate } from "./Bits";
export function FavList() {
  const [i, setI] = useState(0);
  const f = favourites[i], d = dish(f.id);
  return (
    <div className="favs">
      <div className="fav-view" aria-live="polite">
        <Plate dish={d} key={d.id} />
        <div className="fav-label"><b data-fav-name>{d.name}</b><p>{f.why}</p><div><span>{inr(d.price)}</span><AddButton dish={d}>Add to table</AddButton></div></div>
      </div>
      <ol>{favourites.map((x, j) => { const y = dish(x.id); return (
        <li key={x.id}><button type="button" aria-pressed={i === j} onPointerEnter={(e) => e.pointerType === "mouse" && setI(j)} onFocus={() => setI(j)} onClick={() => setI(j)}><i>{j + 1}</i><b>{y.name}</b></button></li>
      ); })}</ol>
    </div>
  );
}
