/*
 * Renders the 3D walk-in to still frames in public/film/ (used without WebGL and with reduced motion).
 * Build first, then: npm run frames, then build again. Needs Playwright, like the QA script.
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const FRAMES = 96, END = 12.8, PORT = 3198;
const server = spawn(process.execPath, ["scripts/serve.mjs", String(PORT)]);
await new Promise((r) => server.stdout.once("data", r));
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
mkdirSync("public/film", { recursive: true });
await Promise.all([["tall", 600, 1300], ["wide", 1280, 800]].map(async ([shape, width, height]) => {
  const p = await browser.newPage({ viewport: { width, height } });
  await p.addInitScript(() => sessionStorage.setItem("uncover-seen", "1"));
  await p.goto(`http://localhost:${PORT}/`);
  await p.waitForSelector(".film.is-3d", { timeout: 30000 });
  await p.evaluate(() => document.querySelector(".film-live").cafe.setTable(""));
  let bytes = 0;
  for (let i = 0; i < FRAMES; i++) {
    const url = await p.evaluate((t) => { const c = document.querySelector(".film-live"); c.cafe.render(t, t * 1.2); return c.toDataURL("image/webp", 0.7); }, (i / (FRAMES - 1)) * END);
    const b = Buffer.from(url.split(",")[1], "base64"); bytes += b.length;
    writeFileSync(`public/film/${shape}-${i}.webp`, b);
  }
  console.log(`${shape}: ${FRAMES} frames, ${Math.round(bytes / 1024)} KB`);
}));
await browser.close(); server.kill();
