import type { Metadata } from "next";
import { dish, winterSpecials } from "@/data/menu";
import { inr } from "@/lib/whatsapp";
import { AddButton, Plate } from "@/components/Bits";
import { WinterScene } from "@/components/WinterScene";
import { SledgeRide } from "@/components/SledgeRide";
export const metadata: Metadata = { title: "What’s new", description: "Winter specials at Cafe Uncover: three saag plates with hot bread." };
export default function Page() {
  return <div className="page page-winter"><WinterScene /><SledgeRide />
    <section className="specials" aria-label="All winter specials"><h2>All three, no sledge required</h2><ul>{winterSpecials.map((id) => { const d = dish(id); return <li key={id}><Plate dish={d} /><div><b>{d.name}</b><p>{d.note}</p></div><b>{inr(d.price)}</b><AddButton dish={d} /></li>; })}</ul></section></div>;
}
