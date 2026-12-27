# Cafe Uncover — Overnight V5 (Greedy's-level editorial rebuild)

A complete concept website for Cafe Uncover (Dwarka), built overnight 28 Dec 2026 on
branch `overnight-greedy-uncover-muse`. Greedy's-level storyline/structure with
Uncover's own branding, photos, menu and branches — no copied artwork or text.

## Run / build / deploy
```bash
npm install
npm run dev     # local development
npm run build   # production build check
```
Deploy on Vercel as a Next.js project (framework preset auto-detects). Preview
deployments come from the branch; production (`cafe-uncover-3d.vercel.app`) is only
updated after Deepanshu approves merging.

## How to edit (for Deepanshu / Claude Code later)
- `data/menu.ts` — every dish, price, category, veg flag, photo. Add a dish = add one row.
- `data/branches.ts` — branches, hours, phones, directions, ratings chips, WhatsApp number.
- `data/reviews.ts` — ratings wall, review quotes, ranked favourites.
- `components/Experience.tsx` — the whole experience: pinned scroll walk-in film
  (gate → reception → dance floor → table → arrival), hash-routed pages
  (home/about/menu/what's-new/favourites/reviews/find-us/reserve), table cart.
- `app/globals.css` — design system: cobalt ground, butter italic serif (Fraunces),
  cream, red/teal/pink accents, marquees, spinning badge, wooden tabletop cart.
- Animation: GSAP ScrollTrigger (pinned film, scrubbed) + Lenis smooth scroll.
  `prefers-reduced-motion` disables both and stacks the film scenes.

## Signature interaction
Auto-allotted table number (saved per visitor) on a wooden tabletop drawer.
Adding any dish flies a plate to the cart and lands its photo on the tabletop;
quantities/total/remove/close/Escape/backdrop all work. "Order this table on
WhatsApp" and the reservation builder only build `wa.me` links — the visitor
presses send; nothing is sent automatically and no confirmation is faked.

## Data & photo notes (read before selling/launch)
- Menu (60 dishes), prices, branches, hours and ratings are a labelled snapshot
  from public listings gathered 25 Dec 2026. Confirm with the cafe before launch.
- Photos in `public/assets/` came from public cafe/platform listings for this
  sales concept. The cafe should approve or replace them with owned originals
  before commercial launch. Only signature dishes have true matching photos;
  other dishes use a category photo.
- GitHub snapshot pushes cannot carry binary images, so code references
  `/assets/*.jpg` with an automatic fallback to the current production
  deployment's assets. For a self-contained repo, commit `public/assets/` with
  normal git or upload originals.
