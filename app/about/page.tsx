import type { Metadata } from "next";
import { DayClock } from "@/components/DayClock";
import { Go } from "@/components/Motion";
export const metadata: Metadata = { title: "About", description: "A day at Cafe Uncover, from the gate opening at noon to the last plate." };
export default function Page() {
  return <div className="page"><header className="page-head"><h1>A day at Uncover</h1><p>Brick walls, a pink window, a leafy patio and a very large teddy bear. Here’s how twelve hours go.</p></header><DayClock /><div className="center pad"><Go href="/reserve/" className="btn btn-butter">Reserve a table</Go></div></div>;
}
