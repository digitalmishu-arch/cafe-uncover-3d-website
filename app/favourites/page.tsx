import type { Metadata } from "next";
import { FavList } from "@/components/FavList";
export const metadata: Metadata = { title: "Favourites", description: "Six plates Cafe Uncover regulars come back for." };
export default function Page() {
  return <div className="page page-favs"><header className="page-head"><h1>The ones people come back for</h1><p>Six plates in order. Point at a name to see it served.</p></header><FavList /></div>;
}
