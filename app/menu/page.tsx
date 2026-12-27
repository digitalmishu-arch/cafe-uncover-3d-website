import type { Metadata } from "next";
import { MenuExplorer } from "@/components/MenuExplorer";
export const metadata: Metadata = { title: "Menu", description: "Search the Cafe Uncover menu by dish or section, with prices and a veg filter." };
export default function Page() {
  return <div className="page"><header className="page-head"><h1>Add it, and it lands on your table</h1><p>Tap a plate for the details. Prices are from the online menu, so check with the cafe before you order.</p></header><MenuExplorer /></div>;
}
