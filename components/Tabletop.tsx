"use client";
import { useTable, type TableLine } from "./TableContext";
import { Plate } from "./Bits";

const SHOWN = 9;
/** The wooden table. Every line in the cart is a plate on it. */
export function Tabletop({ lines, compact }: { lines: TableLine[]; compact?: boolean }) {
  const { table } = useTable();
  const shown = compact ? lines.slice(-3) : lines.slice(0, SHOWN);
  const more = lines.length - shown.length;
  const size = shown.length <= 2 ? "l" : shown.length <= 4 ? "m" : "s";
  return (
    <div className={`tabletop ${compact ? "is-compact" : ""}`} data-size={size}>
      <p className="tableno">Table {table}</p>
      {lines.length === 0 ? (
        <p className="table-empty">Nothing on the table yet. Add a dish and it lands here.</p>
      ) : (
        <ul className="table-plates">
          {shown.map((l) => (
            <li key={l.dish.id} className="table-plate">
              <Plate dish={l.dish} key={l.qty} />
              {l.qty > 1 && <b className="table-qty">×{l.qty}</b>}
              <span>{l.dish.name}</span>
            </li>
          ))}
        </ul>
      )}
      {more > 0 && <p className="table-more">and {more} more {more === 1 ? "plate" : "plates"}</p>}
    </div>
  );
}
