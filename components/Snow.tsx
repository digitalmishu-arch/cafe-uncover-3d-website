import type { CSSProperties } from "react";
/** Light CSS snowfall. Positions are fixed so the server and browser agree. */
export function Snow({ n = 34 }: { n?: number }) {
  return <div className="snow" aria-hidden="true">{Array.from({ length: n }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, "--s": `${3 + (i % 4) * 2}px`, animationDuration: `${8 + (i % 7) * 1.7}s`, animationDelay: `-${(i * 1.9) % 16}s` } as CSSProperties} />)}</div>;
}
