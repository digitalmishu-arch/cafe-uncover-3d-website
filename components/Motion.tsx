"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Mark } from "./Bits";

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };
export const lessMotion = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

type Ctx = { go: (href: string) => void; hold: (on: boolean) => void; scrollTo: (y: number) => void };
const MotionCtx = createContext<Ctx>({ go: () => {}, hold: () => {}, scrollTo: () => {} });
export const useMotion = () => useContext(MotionCtx);

export function MotionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const lenis = useRef<Lenis | null>(null);
  const [wipe, setWipe] = useState<"idle" | "cover" | "reveal">("idle");
  const covering = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    if (lessMotion()) return;
    const l = new Lenis({ duration: 1.1, anchors: true });
    lenis.current = l;
    l.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); l.destroy(); lenis.current = null; };
  }, []);

  const reveal = useCallback(() => {
    if (!covering.current) return;
    covering.current = false;
    setWipe("reveal");
    timers.current.push(window.setTimeout(() => setWipe("idle"), 700));
  }, []);

  useEffect(() => {
    // Route has changed: drop smooth-scroll momentum, then lift the cover.
    if (covering.current) lenis.current?.scrollTo(0, { immediate: true, force: true });
    const t = window.setTimeout(() => { ScrollTrigger.refresh(); reveal(); }, 120);
    return () => clearTimeout(t);
  }, [path, reveal]);

  const go = useCallback((href: string) => {
    if (covering.current) return;
    if (lessMotion()) { router.push(href); return; }
    timers.current.forEach(clearTimeout);
    timers.current = [];
    covering.current = true;
    setWipe("cover");
    timers.current.push(window.setTimeout(() => router.push(href), 480));
    timers.current.push(window.setTimeout(reveal, 3500)); // never leave the page covered
  }, [router, reveal]);

  const hold = useCallback((on: boolean) => {
    document.documentElement.classList.toggle("is-held", on);
    if (on) lenis.current?.stop(); else lenis.current?.start();
  }, []);
  const scrollTo = useCallback((y: number) => {
    if (lenis.current) lenis.current.scrollTo(y, { duration: 1.8, force: true }); else window.scrollTo(0, y);
  }, []);

  return (
    <MotionCtx.Provider value={{ go, hold, scrollTo }}>
      {children}
      <div className={`wipe is-${wipe}`} aria-hidden="true"><Mark /></div>
    </MotionCtx.Provider>
  );
}

/** Internal link that plays the page wipe. Modified clicks keep normal browser behaviour. */
export function Go({ href, onClick, ...rest }: ComponentProps<typeof Link> & { href: string }) {
  const { go } = useMotion();
  const path = usePathname();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const target = new URL(href, location.href);
    const same = target.pathname.replace(/\/$/, "") === path.replace(/\/$/, "");
    if (same) return;
    e.preventDefault();
    go(href);
  };
  return <Link href={href} onClick={click} {...rest} />;
}

/** Locks page scroll while a native dialog is open. */
export function Dialog({ open, onClose, label, className = "", children }: { open: boolean; onClose: () => void; label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { hold } = useMotion();
  useEffect(() => {
    const d = ref.current!;
    if (open && !d.open) { d.showModal(); hold(true); }
    else if (!open && d.open) d.close();
  }, [open, hold]);
  useEffect(() => {
    const d = ref.current!;
    const closed = () => { if (!document.querySelector("dialog[open]")) hold(false); onClose(); };
    d.addEventListener("close", closed);
    return () => d.removeEventListener("close", closed);
  }, [onClose, hold]);
  useEffect(() => () => hold(false), [hold]);
  return (
    <dialog ref={ref} className={className} aria-label={label} data-lenis-prevent onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {children}
    </dialog>
  );
}
