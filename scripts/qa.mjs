/*
 * Browser QA. Build first, then: npm run qa
 * Needs Playwright with Chromium (npm i --no-save playwright && npx playwright install chromium).
 * Nothing is ever sent: requests to WhatsApp are blocked and counted.
 */
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");
const PORT = Number(process.env.PORT ?? 3199), URL_ = `http://localhost:${PORT}`, only = process.argv[2];
const results = [];
const ok = (group, name, pass, detail = "") => results.push({ group, name, pass: !!pass, detail: pass ? "" : String(detail).slice(0, 400) });
const server = spawn(process.execPath, ["scripts/serve.mjs", String(PORT)]);
await new Promise((r) => server.stdout.once("data", r));
mkdirSync("qa-shots", { recursive: true });

const gl = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const noGl = await chromium.launch({ args: ["--disable-gpu", "--disable-3d-apis"] });
let sent = 0;
async function open(browser, w, h, { seen = true, ...opts } = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: h }, ...opts });
  if (seen) await c.addInitScript(() => sessionStorage.setItem("uncover-seen", "1"));
  await c.addInitScript(() => { window.__opened = []; window.open = (u) => { window.__opened.push(u); return null; }; });
  await c.route(/wa\.me|whatsapp/, (r) => { sent++; return r.abort(); });
  const p = await c.newPage();
  p.errors = [];
  p.on("console", (m) => m.type() === "error" && p.errors.push(m.text()));
  p.on("pageerror", (e) => p.errors.push(e.message));
  return p;
}
const routes = ["", "about", "menu", "whats-new", "favourites", "reviews", "find-us", "reserve"];
const jump = (p, y) => p.evaluate((v) => scrollTo({ top: v, behavior: "instant" }), y);
const until = (p, f, a) => p.waitForFunction(f, a, { timeout: 8000 }).then(() => true, () => false);

const suites = {
  async pages() {
    await Promise.all([[320, 640], [360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]].map(async ([w, h]) => {
      const p = await open(noGl, w, h);
      for (const r of routes) {
        p.errors.length = 0;
        const res = await p.goto(`${URL_}/${r ? r + "/" : ""}`);
        const H = await p.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < H; y += h) { await jump(p, y); await p.waitForTimeout(40); }
        await p.waitForTimeout(250);
        const d = await p.evaluate(() => ({
          over: document.documentElement.scrollWidth - innerWidth,
          broken: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
          clipped: [...document.querySelectorAll("h1,h2,h3,.btn,.top-actions > *,.logo")].filter((e) => { const b = e.getBoundingClientRect(); return b.width > 2 && !e.closest(".marquee,.rail ul,.carousel ul,dialog,.film,.sr") && (b.left < -1 || b.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2); }).map((e) => e.textContent),
        }));
        const at = `/${r} at ${w}px`;
        ok("Pages", `${at}: loads, no console errors`, res.ok() && !p.errors.length, p.errors.join(" | "));
        ok("Pages", `${at}: no sideways scroll, clipped headings or broken images`, d.over <= 0 && !d.broken.length && !d.clipped.length, JSON.stringify(d));
      }
      await p.context().close();
    }));
  },
  async a11y() {
    await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => {
      const p = await open(noGl, w, h, { reducedMotion: "reduce" });
      for (const r of routes) {
        await p.goto(`${URL_}/${r ? r + "/" : ""}`); await p.evaluate(axe);
        const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((x) => `${x.id}: ${x.nodes.slice(0, 4).map((n) => n.target.join(" ") + " " + (n.any[0]?.message ?? "").slice(0, 110)).join(" ; ")}`));
        ok("Accessibility", `axe WCAG A/AA, /${r} at ${w}px`, !v.length, v.join(" || "));
      }
      await p.context().close();
    }));
  },
  async film() {
    const stops = [["gate", 0], ["reception", 3.9], ["floor", 6.7], ["table", 10], ["arrival", 12.7]];
    const run = async (browser, mode, w, h) => {
      const p = await open(browser, w, h);
      await p.goto(URL_ + "/"); 
      const got = await until(p, (m) => !!document.querySelector(`.film.is-${m}`), mode);
      ok("Film", `${mode} at ${w}x${h}: starts`, got);
      await p.waitForTimeout(700);
      const len = await p.evaluate(() => document.querySelector(".film").offsetHeight - innerHeight);
      for (const [name, t] of stops) {
        await jump(p, (len * t) / 12.8);
        await p.waitForTimeout(mode === "3d" ? 2300 : 1300);
        const bad = await p.evaluate(() => {
          const vis = (e) => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.visibility === "hidden" || s.display === "none" || +s.opacity < 0.05) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
          const els = [...document.querySelectorAll(".film .say h1,.film .say h2,.film .say p,.film .say .btn,.film .door-link,.film .landing>*,.film .board-in,.film .film-rail .textlink,.film .film-rail ol,.top .logo,.top-actions")].filter(vis).map((e) => ({ n: (e.className || e.tagName) + ":" + e.textContent.slice(0, 18), r: e.getBoundingClientRect(), t: e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && /^(H1|H2|P)$/.test(e.tagName) }));
          const out = [];
          for (const a of els) { if (a.r.bottom <= 0) continue; if (a.r.left < -1 || a.r.right > innerWidth + 1 || a.r.top < -1 || a.r.bottom > innerHeight + 1 || a.t) out.push("clipped " + a.n); for (const b of els) if (a !== b && a.n < b.n && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 3 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 5) out.push(`${a.n} over ${b.n}`); }
          return { out, n: els.length };
        });
        const shot = await p.screenshot({ path: `qa-shots/${mode}-${w}x${h}-${name}.png` });
        const spread = await p.evaluate(async (b64) => { const b = await createImageBitmap(await (await fetch("data:image/png;base64," + b64)).blob()); const c = new OffscreenCanvas(48, 48).getContext("2d"); c.drawImage(b, 0, 0, 48, 48); const d = c.getImageData(0, 0, 48, 48).data; const l = []; for (let i = 0; i < d.length; i += 4) l.push(d[i] * 0.3 + d[i + 1] * 0.6 + d[i + 2] * 0.1); const m = l.reduce((a, x) => a + x) / l.length; return Math.sqrt(l.reduce((a, x) => a + (x - m) ** 2, 0) / l.length); }, shot.toString("base64"));
        ok("Film", `${mode} at ${w}x${h}, ${name}: text in view, nothing overlaps, picture not blank`, !bad.out.length && bad.n > 3 && spread > 9, JSON.stringify({ ...bad, spread }));
      }
      ok("Film", `${mode} at ${w}x${h}: no console errors`, !p.errors.filter((e) => mode === "3d" || !/WebGL/i.test(e)).length, p.errors.join(" | "));
      await p.context().close();
    };
    await Promise.all([run(gl, "3d", 360, 640), run(gl, "3d", 390, 844), run(gl, "3d", 1440, 900)]);
    await Promise.all([run(gl, "3d", 768, 1024), run(gl, "3d", 1280, 640), run(noGl, "frames", 360, 640), run(noGl, "frames", 390, 844), run(noGl, "frames", 1440, 900)]);
  },
  async intro() {
    const p = await open(noGl, 390, 844, { seen: false });
    await p.goto(URL_ + "/");
    ok("Opening", "Curtain shows on the first visit with a Skip button", await p.getByRole("button", { name: "Skip", exact: true }).isVisible());
    await p.getByRole("button", { name: "Skip", exact: true }).click();
    ok("Opening", "Skip clears the curtain", await until(p, () => !document.querySelector(".loader")));
    await p.reload(); await p.waitForTimeout(300);
    ok("Opening", "Curtain does not replay in the same visit", !(await p.locator(".loader").isVisible()));
    await p.getByRole("button", { name: "Skip the walk" }).click();
    ok("Opening", "Skip the walk lands on arrival with branch links", await until(p, () => { const e = document.querySelector(".say-in a"); return getComputedStyle(e).visibility === "visible" && scrollY > innerHeight * 5; }));
    await p.getByRole("button", { name: "Go to: Reception" }).click();
    ok("Opening", "Chapter buttons move through the film", await until(p, () => document.querySelector('.film-rail [aria-label="Go to: Reception"]').getAttribute("aria-current") === "step"));
    await p.context().close();
    const j = await open(noGl, 390, 844, { seen: false, javaScriptEnabled: false });
    await j.goto(URL_ + "/"); await j.waitForTimeout(8300);
    ok("Opening", "Without JavaScript the curtain still goes away", (await j.locator(".loader").evaluate((e) => getComputedStyle(e).visibility)) === "hidden");
    await j.context().close();
    const m = await open(noGl, 390, 844, { reducedMotion: "reduce" });
    await m.goto(URL_ + "/"); await m.waitForTimeout(500);
    const s = await m.evaluate(() => [...document.querySelectorAll(".film .scene")].map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top + scrollY), r.height, getComputedStyle(e).visibility]; }));
    ok("Opening", "Reduced motion shows five still scenes, stacked", s.length === 5 && new Set(s.map((x) => x[0])).size === 5 && s.every((x) => x[1] > 500 && x[2] === "visible"), JSON.stringify(s));
    ok("Opening", "Reduced motion offers a button that plays the walk", await m.locator(".play-walk").isVisible());
    await m.locator(".play-walk").click();
    ok("Opening", "Play the walk-in switches to the moving film", await until(m, () => !!document.querySelector(".film.is-frames")) && (await m.locator(".film").evaluate((e) => e.offsetHeight)) > 844 * 6);
    await m.context().close();
    const o = await open(noGl, 390, 844);
    await o.goto(URL_ + "/");
    ok("Opening", "The opening uses the 3D cafe only, no photo scenes", await o.evaluate(() => [...document.querySelectorAll(".film .poster img, .film .scene > * img")].filter((i) => !i.closest(".plate")).every((i) => i.src.includes("/film/"))) && !(await o.locator('.film [src*="/photos/"]').count()));
    await until(o, () => !!document.querySelector(".film.is-frames"));
    await o.waitForTimeout(1500);
    const seen = new Set(), len = await o.evaluate(() => document.querySelector(".film").offsetHeight - innerHeight);
    for (let i = 0; i < 24; i++) { await jump(o, (len * i) / 24); await o.waitForTimeout(260); seen.add(await o.evaluate(() => { const c = document.querySelector(".film-flat"), t = new OffscreenCanvas(24, 48).getContext("2d"); t.drawImage(c, 0, 0, 24, 48); return t.getImageData(0, 0, 24, 48).data.join(); })); }
    ok("Opening", "The camera keeps moving through the whole scroll", seen.size >= 23, seen.size);
    await o.context().close();
    const f = await open(noGl, 390, 844);
    await f.route(/\/photos\/patio|vercel\.app/, (r) => r.abort());
    await f.goto(URL_ + "/reviews/");
    ok("Opening", "A photo that fails everywhere becomes a branded panel", await until(f, () => !!document.querySelector(".photo-missing")));
    await f.context().close();
  },
  async table() {
    await Promise.all([[390, 844], [1440, 900]].map(async ([w, h]) => {
      const p = await open(noGl, w, h), G = `Table cart ${w}px`;
      await p.goto(URL_ + "/menu/"); await p.waitForTimeout(500);
      const row = (id) => p.locator(`[data-dish-row="${id}"]`).first();
      await row("cold-coffee").getByRole("button", { name: /^Add/ }).click();
      ok(G, "Adding a dish lands its plate on the table straight away", await until(p, () => !!document.querySelector('.peek .table-plate [data-dish="cold-coffee"]')));
      for (const id of ["margherita-pizza", "uncover-butter-chicken"]) { await row(id).scrollIntoViewIfNeeded(); await row(id).getByRole("button", { name: /^Add/ }).evaluate((e) => e.click()); }
      await p.locator("#table-button").click();
      const drawer = p.locator("dialog.drawer");
      const no = (await drawer.locator(".tableno").textContent()).replace("Table ", "");
      ok(G, "Table number is allotted and written on the wood", /^\d\d$/.test(no), no);
      const plates = () => drawer.locator(".tabletop .table-plate").evaluateAll((l) => l.map((e) => [e.querySelector("[data-dish]").dataset.dish, e.querySelector("span:last-child").textContent, e.querySelector("img")?.getAttribute("src") ?? "drawn"]));
      const want = [["cold-coffee", "Cold Coffee", "drawn"], ["margherita-pizza", "Margherita Pizza", "/plates/margherita-pizza.webp"], ["uncover-butter-chicken", "Uncover Butter Chicken", "drawn"]];
      ok(G, "Each plate matches its label", JSON.stringify(await plates()) === JSON.stringify(want), JSON.stringify(await plates()));
      const total = async () => (await drawer.locator("[data-total]").textContent());
      ok(G, "Total adds up (329 + 709 + 869)", (await total()) === "₹1,907", await total());
      await drawer.getByRole("button", { name: "One more Cold Coffee" }).click();
      ok(G, "Plus raises quantity and total", (await total()) === "₹2,236", await total());
      await drawer.getByRole("button", { name: "One fewer Margherita Pizza" }).click();
      ok(G, "Minus at one removes the dish", (await total()) === "₹1,527" && (await plates()).length === 2, await total());
      const msg = new URL(await drawer.locator("[data-order]").getAttribute("href"));
      const text = msg.searchParams.get("text");
      ok(G, "WhatsApp link has the number, table, items and total", msg.origin + msg.pathname === "https://wa.me/919310431335" && text.includes(`Table ${no}`) && text.includes("Cold Coffee × 2: ₹658") && text.includes("Uncover Butter Chicken × 1: ₹869") && text.includes("Total: ₹1,527"), text);
      await p.screenshot({ path: `qa-shots/table-${w}.png` });
      await drawer.getByRole("button", { name: "Remove Uncover Butter Chicken" }).click();
      ok(G, "Remove works", (await total()) === "₹658", await total());
      await drawer.getByRole("button", { name: "Close your table" }).click();
      ok(G, "Close button closes", !(await drawer.isVisible()));
      await p.locator("#table-button").click(); await p.keyboard.press("Escape"); await p.waitForTimeout(100);
      ok(G, "Escape closes, and the page scrolls again", !(await drawer.isVisible()) && !(await p.evaluate(() => document.documentElement.classList.contains("is-held"))));
      if (w > 900) { await p.locator("#table-button").click(); await p.waitForTimeout(500); await p.mouse.click(100, 400); await p.waitForTimeout(100); ok(G, "Clicking outside closes", !(await drawer.isVisible())); }
      await p.reload(); await p.waitForTimeout(400);
      ok(G, "Table survives a reload", (await p.locator("#table-button .count").textContent()) === "2");
      await p.locator("#table-button").click();
      ok(G, "Table number stays the same", (await drawer.locator(".tableno").textContent()) === `Table ${no}`);
      await drawer.getByRole("button", { name: "Clear the table" }).click();
      ok(G, "An empty table offers no order link", (await drawer.locator("[data-order]").count()) === 0);
      ok(G, "No console errors", !p.errors.length, p.errors.join(" | "));
      await p.context().close();
    }));
  },
  async features() {
    const G = "Features";
    const menu = async () => {
      const p = await open(noGl, 390, 844); await p.goto(URL_ + "/menu/"); await p.waitForTimeout(400);
      const count = () => p.locator("[data-dish-row]").count();
      ok(G, "Menu shows all 60 dishes", (await count()) === 60, await count());
      const wrong = await p.locator("[data-dish-row]").evaluateAll((l) => l.filter((e) => { const i = e.querySelector("img"), d = e.querySelector("[data-dish]"); return d?.dataset.dish !== e.dataset.dishRow || (i && !i.getAttribute("src").includes(e.dataset.dishRow)); }).map((e) => e.dataset.dishRow));
      ok(G, "All 60 pictures belong to the dish they label", !wrong.length, wrong.join());
      const box = p.getByRole("searchbox");
      await box.fill("paneer"); await p.waitForTimeout(200);
      ok(G, "Search finds paneer only", (await count()) > 3 && (await p.locator("[data-dish-row]").evaluateAll((l) => l.every((e) => /paneer/i.test(e.textContent)))));
      await box.fill("zzzz"); ok(G, "No match offers Clear filters", await p.getByRole("button", { name: "Clear filters" }).isVisible());
      await p.getByRole("button", { name: "Clear filters" }).click();
      await p.locator(".switch").click(); await p.waitForTimeout(150);
      ok(G, "Veg filter leaves only vegetarian dishes", (await count()) > 20 && (await p.locator("[data-dish-row] .is-nonveg").count()) === 0);
      await p.getByRole("button", { name: "Continental", exact: true }).click(); await p.waitForTimeout(150);
      ok(G, "Section and veg filters combine", (await count()) === 4, await count());
      await p.goto(URL_ + "/menu/?category=Indian%20Mains"); await p.waitForTimeout(400);
      ok(G, "Links open on their section", (await count()) === 11, await count());
      await p.getByRole("button", { name: "Kadai Paneer, details" }).click(); await p.waitForTimeout(1300);
      const d = p.locator("dialog.dish-card");
      ok(G, "Dish detail shows name, price and pairings", (await d.locator("h2").textContent()) === "Kadai Paneer" && (await d.locator("[data-dish-price]").textContent()) === "₹761" && (await d.locator(".dish-pairs li").count()) === 2);
      await p.screenshot({ path: "qa-shots/dish-390.png" });
      await d.getByRole("button", { name: /Add Kadai/ }).click(); await p.waitForTimeout(150);
      ok(G, "Adding from the detail closes it and lands the plate", !(await d.isVisible()) && (await p.locator('.peek [data-dish="kadai-paneer"]').count()) === 1);
      await p.context().close();
    };
    const winter = async () => {
      const p = await open(noGl, 390, 844); await p.goto(URL_ + "/whats-new/"); await p.waitForTimeout(400);
      await jump(p, 844 * 1.95); await p.waitForTimeout(1200);
      ok(G, "Pinned winter scene ends with the dish uncovered", await p.locator(".w-after").isVisible());
      await p.screenshot({ path: "qa-shots/winter-390.png" });
      const s = p.locator(".sledge"); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
      const b = await s.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); const m = await p.locator(".ride-stop").nth(1).boundingBox(); await p.mouse.move(m.x + m.width / 2, b.y + 20, { steps: 12 }); await p.mouse.up();
      ok(G, "Dragging the sledge lifts covers", (await p.locator(".ride-stop.is-open").count()) === 2, await p.locator(".ride-stop.is-open").count());
      await s.focus(); for (let i = 0; i < 9; i++) await p.keyboard.press("ArrowRight");
      ok(G, "Arrow keys move it too", (await p.locator(".ride-stop.is-open").count()) === 3 && (await p.locator(".ride-card h2").textContent()) === "Mutton Saag Punjabi Style");
      await p.waitForTimeout(800); await p.screenshot({ path: "qa-shots/sledge-390.png" });
      await p.context().close();
    };
    const wall = async () => {
      const p = await open(noGl, 1440, 900); await p.goto(URL_ + "/reviews/"); await p.waitForTimeout(400);
      await p.getByRole("button", { name: "Next review" }).click();
      ok(G, "Review carousel advances", await until(p, () => /2 of 4/.test(document.querySelector(".carousel-nav").textContent)));
      const pr = p.locator(".print").first(); await pr.scrollIntoViewIfNeeded(); await p.waitForTimeout(800);
      const a = await pr.boundingBox(); await p.mouse.move(a.x + 80, a.y + 80); await p.mouse.down(); await p.mouse.move(a.x + 280, a.y + 160, { steps: 8 }); await p.mouse.up();
      const c = await pr.boundingBox(); ok(G, "Photo wall prints can be dragged", Math.abs(c.x - a.x - 200) < 4 && Math.abs(c.y - a.y - 80) < 4, JSON.stringify([a, c]));
      await p.getByRole("button", { name: "Tidy the wall" }).click();
      await p.goto(URL_ + "/favourites/"); await p.waitForTimeout(400); await p.getByRole("button", { name: /Uncover Butter Chicken/ }).first().hover();
      ok(G, "Favourites preview follows the list", (await p.locator("[data-fav-name]").textContent()) === "Uncover Butter Chicken" && (await p.locator(".fav-view > .plate").getAttribute("data-dish")) === "uncover-butter-chicken");
      await p.waitForTimeout(800); await p.screenshot({ path: "qa-shots/favourites-1440.png" });
      await p.goto(URL_ + "/about/"); await p.waitForTimeout(400); await p.locator(".day-item").nth(3).scrollIntoViewIfNeeded(); await jump(p, await p.locator(".day-item").nth(3).evaluate((e) => e.getBoundingClientRect().top + scrollY - 250));
      ok(G, "Day clock turns to 6:30 with the story", await until(p, () => document.querySelector(".day").dataset.phase === "3"));
      await p.waitForTimeout(900); await p.screenshot({ path: "qa-shots/about-1440.png" });
      await p.goto(URL_ + "/find-us/#uncover-avenue"); await p.waitForTimeout(500);
      ok(G, "Branch links open the right door", (await p.locator(".chooser-panel h2").textContent()).startsWith("Uncover Avenue"));
      await p.getByRole("tab", { name: /Sector 13/ }).click(); await p.waitForTimeout(800); await p.screenshot({ path: "qa-shots/find-us-1440.png" });
      ok(G, "Choosing a door changes the details", (await p.locator(".chooser-panel").textContent()).includes("Sector 13 Main Road"));
      await p.getByRole("link", { name: "Reserve here" }).click(); await p.waitForURL(/reserve/);
      ok(G, "Chosen branch carries into Reserve", (await p.locator("#r-branch").inputValue()) === "sector-13");
      ok(G, "Page wipe clears after a page change", await until(p, () => document.querySelector(".wipe").className.includes("is-idle")));
      await p.goBack(); await p.waitForTimeout(500); ok(G, "Browser Back works", /find-us/.test(p.url()) && (await p.locator(".chooser").isVisible()));
      await p.context().close();
    };
    const reserve = async () => {
      const p = await open(noGl, 390, 844); await p.goto(URL_ + "/reserve/"); await p.waitForTimeout(400);
      const go = p.getByRole("button", { name: "Open this in WhatsApp" });
      await go.click();
      ok(G, "Reserve asks for missing details", (await p.locator(".error").count()) === 2 && (await p.evaluate(() => window.__opened.length)) === 0);
      await p.fill("#r-name", "Asha & Co"); await p.fill("#r-date", "2020-01-01"); await go.click();
      ok(G, "Reserve rejects a past date", (await p.locator("#e-date").textContent()).includes("later"));
      const day = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10); await p.fill("#r-date", day); await p.fill("#r-guests", "6"); await go.click();
      const u = await p.evaluate(() => window.__opened[0]); const t = new URL(u).searchParams.get("text");
      ok(G, "Reserve builds the full WhatsApp message", u.startsWith("https://wa.me/919310431335") && /Name: Asha & Co/.test(t) && /Guests: 6/.test(t) && /Sector 12/.test(t) && t === (await p.locator("[data-message]").textContent()), t);
      ok(G, "Reserve never claims a confirmed booking", /Nothing is confirmed until the cafe replies/.test(await p.locator(".sent").first().textContent()));
      await p.fill("#c-name", "Asha"); await p.getByRole("button", { name: "Ask to join on WhatsApp" }).click();
      ok(G, "Club form builds its message", /Uncover Club/.test(decodeURIComponent(await p.evaluate(() => window.__opened[1]))));
      await p.getByRole("button", { name: "Open menu" }).click(); await p.waitForTimeout(500); await p.screenshot({ path: "qa-shots/nav-390.png" });
      const links = await p.locator(".sheet nav a").evaluateAll((l) => l.every((e) => { const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.bottom <= innerHeight && r.height >= 40; }));
      ok(G, "Phone navigation fits the screen", links);
      await p.locator(".sheet nav a", { hasText: "Favourites" }).click(); await p.waitForURL(/favourites/); await p.waitForTimeout(900);
      ok(G, "Phone navigation closes after a tap", !(await p.locator(".sheet").isVisible()));
      await p.context().close();
    };
    await Promise.all([menu(), winter(), wall(), reserve()]);
  },
};

for (const [name, run] of Object.entries(suites)) if (!only || only.split(",").includes(name)) await run().catch((e) => ok(name, "suite ran to the end", false, e.message));
ok("Safety", "Nothing was sent to WhatsApp", sent === 0, sent);
await gl.close(); await noGl.close(); server.kill();
const bad = results.filter((r) => !r.pass);
const groups = Object.groupBy(results, (r) => r.group);
for (const [g, l] of Object.entries(groups)) console.log(`${l.every((r) => r.pass) ? "PASS" : "FAIL"}  ${g}: ${l.filter((r) => r.pass).length}/${l.length}`);
for (const r of bad) console.log(`\nFAIL  [${r.group}] ${r.name}\n      ${r.detail}`);
console.log(`\n${results.length - bad.length} of ${results.length} checks passed`);
process.exit(bad.length ? 1 : 0);
