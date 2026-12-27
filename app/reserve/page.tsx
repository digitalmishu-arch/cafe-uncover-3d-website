import type { Metadata } from "next";
import { ClubForm, ReserveForm } from "@/components/ReserveForms";
export const metadata: Metadata = { title: "Reserve", description: "Write your reservation request for Cafe Uncover and send it on WhatsApp." };
export default function Page() {
  return <div className="page"><header className="page-head"><h1>Save us a table</h1><p>Fill this in and we’ll write the WhatsApp message for you.</p></header><ReserveForm />
    <section className="club" id="club"><div><h2>The Uncover Club</h2><p>Want to hear about live-music nights and new plates first? Introduce yourself and the cafe can take it from there.</p></div><ClubForm /></section></div>;
}
