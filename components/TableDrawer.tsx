"use client";
import { useCallback, useEffect } from "react";
import { branches } from "@/data/branches";
import { inr, orderMessage, waLink } from "@/lib/whatsapp";
import { Dialog, Go } from "./Motion";
import { Plate } from "./Bits";
import { Tabletop } from "./Tabletop";
import { MAX_QTY, useTable } from "./TableContext";

export function TableDrawer() {
  const t = useTable();
  const { setOpen } = t;
  const close = useCallback(() => setOpen(false), [setOpen]);
  const branch = branches.find((b) => b.id === t.branch)!;
  const link = waLink(orderMessage(t.table, branch.name, t.lines.map((l) => ({ name: l.dish.name, price: l.dish.price, qty: l.qty }))));
  return (
    <Dialog open={t.open} onClose={close} label="Your table" className="drawer">
      <div className="drawer-in">
        <header><h2>Your table</h2><button type="button" className="round" aria-label="Close your table" onClick={close}>×</button></header>
        <Tabletop lines={t.lines} />
        {t.lines.length > 0 ? (
          <>
            <ul className="lines">
              {t.lines.map(({ dish: d, qty }) => (
                <li key={d.id} data-line={d.id}>
                  <Plate dish={d} />
                  <div className="line-name"><b>{d.name}</b><small>{inr(d.price)} each</small></div>
                  <div className="qty">
                    <button type="button" aria-label={`One fewer ${d.name}`} onClick={() => t.setQty(d.id, qty - 1)}>−</button>
                    <output aria-label={`${d.name} quantity`}>{qty}</output>
                    <button type="button" aria-label={`One more ${d.name}`} disabled={qty >= MAX_QTY} onClick={() => t.setQty(d.id, qty + 1)}>+</button>
                  </div>
                  <b className="line-sum">{inr(d.price * qty)}</b>
                  <button type="button" className="textlink line-remove" aria-label={`Remove ${d.name}`} onClick={() => t.setQty(d.id, 0)}>Remove</button>
                </li>
              ))}
            </ul>
            <div className="drawer-foot">
              <label className="drawer-branch"><span>Branch</span>
                <select value={t.branch} onChange={(e) => t.setBranch(e.target.value)}>{branches.map((b) => <option key={b.id} value={b.id}>{b.short}</option>)}</select>
              </label>
              <p className="total"><span>Total</span><b data-total>{inr(t.total)}</b></p>
              <a className="btn btn-butter btn-wide" data-order href={link} target="_blank" rel="noopener noreferrer">Order this table on WhatsApp</a>
              <p className="fine">This opens WhatsApp with your order typed out. Nothing is sent until you press send, and the cafe confirms the final price.</p>
              <button type="button" className="textlink" onClick={t.clear}>Clear the table</button>
            </div>
          </>
        ) : (
          <div className="drawer-foot"><Go className="btn btn-butter btn-wide" href="/menu/" onClick={close}>Open the menu</Go></div>
        )}
      </div>
    </Dialog>
  );
}

/** After an add, the table rises into view for a moment so you see the plate land. */
export function TablePeek() {
  const { landed, dismiss, lines, open, setOpen, table } = useTable();
  useEffect(() => {
    if (!landed) return;
    const t = setTimeout(dismiss, 3600);
    return () => clearTimeout(t);
  }, [landed, dismiss]);
  const line = lines.find((l) => l.dish.id === landed?.id);
  const show = !!line && !open;
  const ordered = line ? [...lines.filter((l) => l !== line), line] : [];
  return (
    <>
      <p className="sr" role="status">{line ? `${line.dish.name} is on table ${table}. ${line.qty} on the table.` : ""}</p>
      {show && (
        <div className="peek" key={landed!.n}>
          <Tabletop lines={ordered} compact />
          <button type="button" className="btn btn-butter" onClick={() => { dismiss(); setOpen(true); }}>See your table</button>
        </div>
      )}
    </>
  );
}
