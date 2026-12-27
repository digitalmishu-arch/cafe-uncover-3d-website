# Cafe Uncover, Dwarka

A concept website for Cafe Uncover, built to pitch to the cafe. You scroll through the gate, past reception and the dance floor, and sit down at your own numbered table. Dishes you add land on that table, and the order opens as a ready-written WhatsApp message.

**Stack:** Next.js (static export), React, TypeScript, GSAP ScrollTrigger, Lenis and Three.js. There is no server, database, login, API key or environment variable.

## Run it

You need Node 22 or newer.

| Command | What it does |
|---|---|
| `npm install` | Installs everything |
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` | Writes the finished site to `out/` |
| `npm run preview` | Serves `out/` on http://localhost:3000 |
| `npm run typecheck` | Checks types |
| `npm run qa` | Browser tests against `out/` (build first) |

The browser tests need Playwright: `npm install --no-save playwright && npx playwright install chromium`. Run part of them with `npm run qa film`, `pages`, `a11y`, `intro`, `table` or `features`. Screenshots go to `qa-shots/`. The tests block WhatsApp, so nothing is ever sent.

## Change the content

| To change | Edit |
|---|---|
| Dishes, prices, veg marks, favourites, winter specials | `data/menu.ts` |
| Branch addresses, hours, phones, order links | `data/branches.ts` |
| Ratings and review quotes | `data/reviews.ts` |
| WhatsApp number, navigation, concept notice | `data/site.ts` |
| Colours and type | the variables at the top of `app/globals.css` |
| WhatsApp message wording | `lib/whatsapp.ts` and `components/ReserveForms.tsx` |

**Add a real dish photo.** Put a square, top-down photo in `public/plates/`, named after the dish id, and set `photo` on that dish in `data/menu.ts`. Until then the site draws a plate of that dish. Never reuse a photo of a different dish.

**Change the walk-in film.** Captions and chapter timing are in `components/Film.tsx`. The 3D cafe and its camera path are in `lib/cafe3d.ts` (`WIDE` for landscape screens, `TALL` for phones). Both run on the same 0 to 12.8 timeline. After changing the 3D scene, run `npm run build`, `npm run frames`, then `npm run build` again.

## What happens when something fails

- No WebGL: the same 3D camera move plays from 96 pre-rendered frames in `public/film/`.
- Reduced motion (some phones turn this on with battery saver): five still 3D scenes, with a button that plays the moving walk.
- A photo fails: the copy on the current live site is tried, then a branded panel.
- No JavaScript: the opening curtain clears and the pages are readable.

## Before it goes live

1. The cafe confirms the menu, prices, hours, phone numbers and WhatsApp number. They are a snapshot from 25 December 2026.
2. The cafe approves the photos, which come from public listings, or sends originals.
3. The cafe approves the review quotes and the order of the favourites.
4. Set `concept: false` in `data/site.ts`. This removes the concept notice and lets search engines index the site.

## Deploy

On Vercel, import the repository; the Next.js preset in `vercel.json` is all it needs. Anywhere else, run `npm run build` and upload `out/`, and set `metadataBase` in `app/layout.tsx` to your domain so the share image (`app/opengraph-image.jpg`) gets a full address.

## Layout

`app/` pages, `components/` interface, `data/` content, `lib/` 3D scene and WhatsApp links, `public/` images, `scripts/` preview server and tests, `legacy/` the previous single-page site, kept for reference.
