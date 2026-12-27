"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { dish, dishById, type Dish } from "@/data/menu";
import { branches } from "@/data/branches";

export type TableLine = { dish: Dish; qty: number };
type Landed = { id: string; n: number };
type Ctx = {
  ready: boolean; table: string; lines: TableLine[]; count: number; total: number;
  branch: string; setBranch: (id: string) => void;
  add: (id: string) => void; setQty: (id: string, qty: number) => void; clear: () => void;
  open: boolean; setOpen: (o: boolean) => void; landed: Landed | null; dismiss: () => void;
};
const TableCtx = createContext<Ctx | null>(null);
export const useTable = () => {
  const c = useContext(TableCtx);
  if (!c) throw new Error("useTable needs TableProvider");
  return c;
};

const KEY = "uncover-table-v2";
export const MAX_QTY = 20;
type Saved = { table: string; branch: string; items: [string, number][] };

function load(): Saved {
  const fresh: Saved = { table: String(3 + Math.floor(Math.random() * 18)).padStart(2, "0"), branch: branches[0].id, items: [] };
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (!s) return fresh;
    return {
      table: /^\d\d$/.test(s.table) ? s.table : fresh.table,
      branch: branches.some((b) => b.id === s.branch) ? s.branch : fresh.branch,
      items: (Array.isArray(s.items) ? s.items : []).filter(
        (i: unknown): i is [string, number] => Array.isArray(i) && dishById.has(i[0]) && Number.isInteger(i[1]) && i[1] > 0 && i[1] <= MAX_QTY,
      ),
    };
  } catch {
    return fresh;
  }
}

export function TableProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<Saved | null>(null);
  const [open, setOpen] = useState(false);
  const [landed, setLanded] = useState<Landed | null>(null);
  const n = useRef(0);

  // Read storage after hydration so the static HTML always matches.
  useEffect(() => setSaved(load()), []);
  useEffect(() => {
    if (saved) try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode: the table lasts for this visit */ }
  }, [saved]);

  const setQty = useCallback((id: string, qty: number) => {
    setSaved((s) => {
      if (!s) return s;
      const q = Math.min(MAX_QTY, qty);
      const has = s.items.some((i) => i[0] === id);
      const items: [string, number][] = q < 1 ? s.items.filter((i) => i[0] !== id) : has ? s.items.map((i) => (i[0] === id ? [id, q] : i)) : [...s.items, [id, q]];
      return { ...s, items };
    });
  }, []);
  const add = useCallback((id: string) => {
    setSaved((s) => {
      const base = s ?? load();
      const had = base.items.find((i) => i[0] === id);
      const items: [string, number][] = had ? base.items.map((i) => (i[0] === id ? [id, Math.min(MAX_QTY, i[1] + 1)] : i)) : [...base.items, [id, 1]];
      return { ...base, items };
    });
    setLanded({ id, n: ++n.current });
  }, []);
  const clear = useCallback(() => setSaved((s) => s && { ...s, items: [] }), []);
  const setBranch = useCallback((branch: string) => setSaved((s) => s && { ...s, branch }), []);
  const dismiss = useCallback(() => setLanded(null), []);

  const value = useMemo<Ctx>(() => {
    const lines = (saved?.items ?? []).map(([id, qty]) => ({ dish: dish(id), qty }));
    return {
      ready: !!saved, table: saved?.table ?? "", lines,
      count: lines.reduce((s, l) => s + l.qty, 0), total: lines.reduce((s, l) => s + l.qty * l.dish.price, 0),
      branch: saved?.branch ?? branches[0].id, setBranch, add, setQty, clear, open, setOpen, landed, dismiss,
    };
  }, [saved, open, landed, add, setQty, clear, setBranch, dismiss]);
  return <TableCtx.Provider value={value}>{children}</TableCtx.Provider>;
}
