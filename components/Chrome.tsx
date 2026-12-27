"use client";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { branches } from "@/data/branches";
import { nav, site } from "@/data/site";
import { waLink } from "@/lib/whatsapp";
import { Mark } from "./Bits";
import { Dialog, Go, lessMotion, useMotion } from "./Motion";
import { useTable } from "./TableContext";

const isHere = (path: string, href: string) => path.replace(/\/$/, "") === href.replace(/\/$/, "");

export function Header() {
  const path = usePathname();
  const { count, setOpen } = useTable();
  const [menu, setMenu] = useState(false);
  const closeMenu = useCallback(() => setMenu(false), []);
  return (
    <header className={`top ${path === "/" ? "on-home" : ""}`}>
      <Go href="/" className="logo" aria-label="Cafe Uncover, home"><Mark /><span>uncover</span></Go>
      <nav aria-label="Main">
        {nav.map((n) => <Go key={n.href} href={n.href} aria-current={isHere(path, n.href) ? "page" : undefined}>{n.label}</Go>)}
      </nav>
      <div className="top-actions">
        <Go href="/reserve/" className="btn btn-line top-reserve">Reserve</Go>
        <button type="button" className="btn btn-butter" id="table-button" aria-label={`Your table, ${count} ${count === 1 ? "plate" : "plates"}`} onClick={() => setOpen(true)}>Table <b className="count" key={count}>{count}</b></button>
        <button type="button" className="round burger" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><i /><i /></button>
      </div>
      <Dialog open={menu} onClose={closeMenu} label="Site menu" className="sheet">
        <button type="button" className="round" aria-label="Close menu" onClick={closeMenu}>×</button>
        <nav aria-label="Mobile">
          {[{ href: "/", label: "Home" }, ...nav, { href: "/reserve/", label: "Reserve" }].map((n) => (
            <Go key={n.href} href={n.href} onClick={closeMenu} aria-current={isHere(path, n.href) ? "page" : undefined}>{n.label}</Go>
          ))}
        </nav>
      </Dialog>
    </header>
  );
}

export function Footer() {
  const [calm, setCalm] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle("is-calm", calm); }, [calm]);
  return (
    <footer className="foot">
      <p className="foot-word" aria-hidden="true">uncover</p>
      <div className="foot-grid">
        <nav aria-label="Footer">{[...nav, { href: "/reserve/", label: "Reserve and club" }].map((n) => <Go key={n.href} href={n.href}>{n.label}</Go>)}</nav>
        <ul>{branches.map((b) => <li key={b.id}><b>{b.short}</b><a href={`tel:${b.phone}`}>{b.phoneLabel}</a></li>)}</ul>
        <div>
          <a className="btn btn-butter" href={waLink("Hello Cafe Uncover! I have a question.")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
          <button type="button" className="textlink" aria-pressed={calm} onClick={() => setCalm(!calm)}>{calm ? "Resume moving bands" : "Pause moving bands"}</button>
        </div>
      </div>
      {site.concept && <p className="fine">Concept site for Cafe Uncover, not yet approved by the cafe. Photos come from public listings. Menu, prices and ratings are a snapshot from 25 December 2026. Drawn plates stand in where there is no photo of that dish.</p>}
    </footer>
  );
}

/** Opening curtain, once per visit and only on the home page. CSS hides it after 7s if scripts fail. */
export function Loader() {
  const { hold } = useMotion();
  const [state, setState] = useState<"on" | "lift" | "gone">("on");
  const [pct, setPct] = useState(0);
  const finish = useCallback(() => {
    try { sessionStorage.setItem("uncover-seen", "1"); } catch { /* fine, it just plays again */ }
    setState((s) => (s === "on" ? "lift" : s));
    hold(false);
    setTimeout(() => { setState("gone"); document.documentElement.classList.add("intro-done"); }, 950);
  }, [hold]);
  useEffect(() => {
    if (document.documentElement.classList.contains("intro-done")) { setState("gone"); return; }
    if (lessMotion()) { finish(); return; }
    hold(true);
    let live = true, done = 0;
    const files = ["/photos/banner-film.webp", "/photos/chef-film.webp", "/wood.webp"];
    const step = () => { done++; if (live) setPct(Math.round((done / (files.length + 1)) * 100)); };
    const film = new Promise<void>((r) => addEventListener("uncover:film", () => r(), { once: true })).then(step);
    const all = Promise.all([film, ...files.map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}).then(step); })]);
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    Promise.all([Promise.race([all, wait(5000)]), wait(1500)]).then(() => live && finish());
    return () => { live = false; };
  }, [finish, hold]);
  if (state === "gone") return null;
  return (
    <div className={`loader ${state === "lift" ? "is-lift" : ""}`}>
      <Mark />
      <p>Laying the table</p>
      <span className="loader-bar" aria-hidden="true"><i style={{ transform: `scaleX(${pct / 100})` }} /></span>
      <button type="button" className="btn btn-line" onClick={finish}>Skip</button>
    </div>
  );
}
