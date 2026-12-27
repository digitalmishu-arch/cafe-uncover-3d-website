"use client";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { branches, mapLink } from "@/data/branches";
import { Photo } from "./Bits";
import { Go } from "./Motion";
import { useTable } from "./TableContext";
export function BranchChooser() {
  const [id, setId] = useState(branches[0].id);
  const { setBranch } = useTable();
  const tabs = useRef<HTMLDivElement>(null);
  const b = branches.find((x) => x.id === id)!;
  useEffect(() => {
    const read = () => { const h = location.hash.slice(1); if (branches.some((x) => x.id === h)) setId(h); };
    read(); addEventListener("hashchange", read); return () => removeEventListener("hashchange", read);
  }, []);
  const choose = (n: string) => { setId(n); history.replaceState(history.state, "", `#${n}`); };
  const key = (e: KeyboardEvent) => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!step) return; e.preventDefault(); const n = (branches.indexOf(b) + step + branches.length) % branches.length; choose(branches[n].id); (tabs.current!.children[n] as HTMLElement).focus(); };
  return (
    <div className="chooser">
      <div className="chooser-tabs" role="tablist" aria-label="Branches" ref={tabs} onKeyDown={key}>{branches.map((x) => <button key={x.id} type="button" role="tab" id={`tab-${x.id}`} aria-controls="branch-panel" aria-selected={x.id === id} tabIndex={x.id === id ? 0 : -1} className={`c-${x.colour}`} onClick={() => choose(x.id)}><Photo src={x.photo} alt="" pos={x.photoPos} eager /><i className="leaf leaf-l" aria-hidden="true" /><i className="leaf leaf-r" aria-hidden="true" /><b>{x.short}</b><span>{x.tag}</span></button>)}</div>
      <div className={`chooser-panel c-${b.colour}`} role="tabpanel" id="branch-panel" aria-labelledby={`tab-${id}`} tabIndex={0}>
        <div>
          <h2>{b.name}</h2><p>{b.blurb}</p>
          <dl><div><dt>Address</dt><dd>{b.address}</dd></div><div><dt>Hours</dt><dd>{b.hours}</dd></div><div><dt>Cost</dt><dd>{b.cost}</dd></div><div><dt>Good for</dt><dd>{b.best}</dd></div></dl>
          <ul className="facts">{b.facts.map((f) => <li key={f}>{f}</li>)}</ul>
          <div className="actions"><Go className="btn btn-butter" href="/reserve/" onClick={() => setBranch(b.id)}>Reserve here</Go><a className="btn btn-line" href={`tel:${b.phone}`}>Call {b.phoneLabel}</a><a className="btn btn-line" href={mapLink(b)} target="_blank" rel="noopener noreferrer">Open in Maps</a>{b.order && <a className="btn btn-line" href={b.order} target="_blank" rel="noopener noreferrer">Order on Zomato</a>}</div>
        </div>
      </div>
    </div>
  );
}
