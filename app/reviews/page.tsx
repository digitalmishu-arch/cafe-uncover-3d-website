import type { Metadata } from "next";
import { ratings, ratingsDate } from "@/data/reviews";
import { PhotoWall } from "@/components/PhotoWall";
import { ReviewCarousel } from "@/components/ReviewCarousel";
export const metadata: Metadata = { title: "Reviews", description: "What Dwarka says about Cafe Uncover on Google, Swiggy, Zomato and District." };
export default function Page() {
  return <div className="page"><header className="page-head"><h1>Dwarka has already voted</h1><p>Scores for Sector 12, as listed on {ratingsDate}.</p></header>
    <ul className="wall">{ratings.map((r) => <li key={r.where} className={`c-${r.colour}`}><b>{r.score}</b><span>out of 5</span><h2>{r.where}</h2><p>{r.count}</p></li>)}</ul><ReviewCarousel /><PhotoWall /></div>;
}
