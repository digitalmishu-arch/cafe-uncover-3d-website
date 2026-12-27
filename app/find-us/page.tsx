import type { Metadata } from "next";
import { BranchChooser } from "@/components/BranchChooser";
export const metadata: Metadata = { title: "Find us", description: "Cafe Uncover at Sector 12, Sector 13 and Uncover Avenue in Dwarka. Addresses, hours and phone numbers." };
export default function Page() {
  return <div className="page"><header className="page-head"><h1>Three doors in Dwarka</h1><p>Choose a branch for its address, hours and phone number.</p></header><BranchChooser /></div>;
}
