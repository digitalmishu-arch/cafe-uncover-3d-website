import { site } from "@/data/site";

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export type Line = { name: string; price: number; qty: number };
export const lineTotal = (lines: Line[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);

export function orderMessage(table: string, branch: string, lines: Line[]) {
  return [
    `Hello Cafe Uncover! Order for Table ${table}`,
    `Branch: ${branch}`,
    "",
    ...lines.map((l) => `• ${l.name} × ${l.qty}: ${inr(l.price * l.qty)}`),
    "",
    `Total: ${inr(lineTotal(lines))}`,
    "My name: ",
  ].join("\n");
}
