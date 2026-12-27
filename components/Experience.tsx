'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { MENU, CATEGORIES, inr, type Dish } from '@/data/menu';
import { BRANCHES, WHATSAPP } from '@/data/branches';
import { RATINGS, REVIEWS, FAVOURITES } from '@/data/reviews';

const REMOTE = 'https://cafe-uncover-3d.vercel.app';
export function Img(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const { src, alt = '', ...rest } = props;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src as string}
      alt={alt}
      loading={rest.loading ?? 'lazy'}
      onError={(e) => {
        const t = e.currentTarget;
        if (!t.dataset.fb && typeof src === 'string' && src.startsWith('/assets/')) {
          t.dataset.fb = '1';
          t.src = REMOTE + src;
        }
      }}
      {...rest}
    />
  );
}

const ROUTES = ['home', 'about', 'menu', 'new', 'favourites', 'reviews', 'find-us', 'club'] as const;
type Route = (typeof ROUTES)[number];
const NAV: { id: Route; label: string }[] = [
  { id: 'home', label: 'Home' }, { id: 'about', label: 'About' }, { id: 'menu', label: 'Menu' },
  { id: 'new', label: "What's new" }, { id: 'favourites', label: 'Favourites' },
  { id: 'reviews', label: 'Reviews' }, { id: 'find-us', label: 'Find us' }, { id: 'club', label: 'Reserve' },
];

type CartItem = { dish: Dish; qty: number };

export default function Experience() {
  const [route, setRoute] = useState<Route>('home');
  const [loader, setLoader] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [branchId, setBranchId] = useState('sector12');
  const [cart, setCart] = useState<Record<string, CartItem>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [tableNo, setTableNo] = useState('T-07');
  const [toast, setToast] = useState('');
  const [detail, setDetail] = useState<Dish | null>(null);
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [fav, setFav] = useState(0);
  const [review, setReview] = useState(0);
  const [chapter, setChapter] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  const cartList = Object.values(cart);
  const cartCount = cartList.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cartList.reduce((s, i) => s + i.qty * i.dish.price, 0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2800);
  }, []);

  const addToTable = useCallback((dish: Dish, fromEl?: HTMLElement | null) => {
    setCart((c) => ({ ...c, [dish.name]: { dish, qty: (c[dish.name]?.qty ?? 0) + 1 } }));
    showToast(`${dish.name} landed on Table ${tableNo}`);
    const btn = document.getElementById('cartBtn');
    if (btn && fromEl && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const a = fromEl.getBoundingClientRect(); const b = btn.getBoundingClientRect();
      const dot = document.createElement('div');
      dot.className = 'fly-dot'; dot.textContent = '🍽️';
      dot.style.left = `${a.left + a.width / 2 - 24}px`; dot.style.top = `${a.top - 8}px`;
      document.body.appendChild(dot);
      dot.animate([
        { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
        { transform: `translate(${(b.left - a.left) * 0.55}px, ${b.top - a.top - 150}px) scale(.8) rotate(160deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(.25) rotate(320deg)`, opacity: 0.4 },
      ], { duration: 820, easing: 'cubic-bezier(.3,.7,.3,1)' }).onfinish = () => {
        dot.remove();
        btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18) rotate(-3deg)' }, { transform: 'scale(1)' }], { duration: 360 });
      };
    }
  }, [showToast, tableNo]);

  const setQty = (name: string, delta: number) =>
    setCart((c) => {
      const it = c[name]; if (!it) return c;
      const qty = it.qty + delta;
      const next = { ...c };
      if (qty < 1) delete next[name]; else next[name] = { ...it, qty };
      return next;
    });

  /* routing */
  useEffect(() => {
    const apply = () => {
      const h = (window.location.hash || '#home').slice(1) as Route;
      setRoute(ROUTES.includes(h) ? h : 'home');
      setMenuOpen(false);
    };
    apply();
    const onHash = () => { apply(); lenisRef.current?.scrollTo(0, { immediate: true }); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  /* loader + table number + saved cart */
  useEffect(() => {
    const t = setTimeout(() => setLoader(false), 1500);
    let no = localStorage.getItem('uncover-v5-table');
    if (!no) { no = 'T-' + String(3 + Math.floor(Math.random() * 18)).padStart(2, '0'); localStorage.setItem('uncover-v5-table', no); }
    setTableNo(no);
    try {
      const saved = JSON.parse(localStorage.getItem('uncover-v5-cart') || '[]') as [string, number][];
      const restored: Record<string, CartItem> = {};
      saved.forEach(([name, qty]) => { const d = MENU.find((m) => m.name === name); if (d && qty > 0) restored[name] = { dish: d, qty }; });
      if (Object.keys(restored).length) setCart(restored);
    } catch { /* fresh table */ }
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    localStorage.setItem('uncover-v5-cart', JSON.stringify(cartList.map((i) => [i.dish.name, i.qty])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cart]);

  /* escape closes overlays */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setCartOpen(false); setDetail(null); setMenuOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* review carousel */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => setReview((r) => (r + 1) % REVIEWS.length), 6000);
    return () => clearInterval(id);
  }, []);

  /* GSAP film + reveals + Lenis */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) { rootRef.current?.classList.add('reduced'); return; }
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true }); lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const scenes = gsap.utils.toArray<HTMLElement>('.scene');
      gsap.set(scenes.slice(1), { autoAlpha: 0 });
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: '.film', start: 'top top', end: '+=560%', scrub: 1, pin: true, anticipatePin: 1,
          onUpdate: (self) => {
            const bar = document.getElementById('filmBar');
            if (bar) bar.style.width = `${self.progress * 100}%`;
            setChapter(Math.min(4, Math.floor(self.progress * 5)));
          },
        },
      });
      tl.fromTo('.door-l', { xPercent: -7 }, { xPercent: -104, duration: 1.2, ease: 'power2.inOut' }, 0)
        .fromTo('.door-r', { xPercent: 7 }, { xPercent: 104, duration: 1.2, ease: 'power2.inOut' }, 0)
        .fromTo('.scene-gate .scene-img', { scale: 1.25 }, { scale: 1.02, duration: 1.4, ease: 'none' }, 0)
        .to('.scene-gate .scene-copy', { y: -70, autoAlpha: 0, duration: 0.5 }, 0.8);
      const step = (from: string, to: string, at: number) => {
        tl.set(to, { autoAlpha: 1 }, at)
          .fromTo(to, { clipPath: 'circle(0% at 50% 58%)' }, { clipPath: 'circle(118% at 50% 58%)', duration: 1, ease: 'power2.inOut' }, at)
          .fromTo(`${to} .scene-img`, { scale: 1.32 }, { scale: 1.03, duration: 1.7, ease: 'none' }, at)
          .fromTo(`${to} .scene-copy > *`, { y: 64, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.11, duration: 0.55 }, at + 0.45)
          .fromTo(`${to} .chip`, { y: 46, autoAlpha: 0, scale: 0.7 }, { y: 0, autoAlpha: 1, scale: 1, stagger: 0.13, duration: 0.45, ease: 'back.out(2)' }, at + 0.7)
          .to(`${from} .scene-copy`, { y: -70, autoAlpha: 0, duration: 0.45 }, at + 0.15)
          .set(from, { autoAlpha: 0 }, at + 1.05);
      };
      step('.scene-gate', '.scene-reception', 1.4);
      step('.scene-reception', '.scene-floor', 3.2);
      step('.scene-floor', '.scene-table', 5.0);
      tl.fromTo('.film-plate', { y: -240, autoAlpha: 0, scale: 0.55, rotate: -14 },
        { y: 0, autoAlpha: 1, scale: 1, rotate: 0, stagger: 0.3, duration: 0.6, ease: 'bounce.out' }, 6.0);
      step('.scene-table', '.scene-arrival', 7.6);
      tl.fromTo('.scene-arrival .scene-img', { scale: 1.22 }, { scale: 1.0, duration: 1.6, ease: 'none' }, 8.2)
        .fromTo('.night-grade', { opacity: 0.15 }, { opacity: 0.72, duration: 1.6, ease: 'none' }, 8.2);

      gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
        gsap.from(el, { y: 54, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
      });
    }, rootRef);
    const refresh = setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => { clearTimeout(refresh); ctx.revert(); gsap.ticker.remove(raf); lenis.destroy(); lenisRef.current = null; };
  }, []);

  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 120); return () => clearTimeout(t); }, [route]);

  const menuList = useMemo(() => MENU.filter((d) =>
    (cat === 'All' || d.category === cat) && (!vegOnly || d.veg) &&
    (d.name + d.desc + d.category).toLowerCase().includes(query.toLowerCase())), [cat, vegOnly, query]);

  const orderHref = useMemo(() => {
    const lines = cartList.map((i) => `• ${i.dish.name} × ${i.qty} — ${inr(i.dish.price * i.qty)}`);
    const msg = `Hello Cafe Uncover! Order for Table ${tableNo} (${branch.short}):\n${lines.join('\n')}\nTotal: ${inr(cartTotal)}\n(Name:)`;
    return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
  }, [cartList, cartTotal, tableNo, branch]);

  const openCategory = (c: string) => { setCat(c); window.location.hash = '#menu'; };

  return (
    <div ref={rootRef} className="site">
      {loader && (
        <div className="loader" role="dialog" aria-label="Welcome to Cafe Uncover">
          <div className="loader-mark" aria-hidden="true">U</div>
          <p className="loader-word">Cafe <em>Uncover</em></p>
          <p className="loader-sub">Dwarka · three kitchens · one long table</p>
          <button className="btn btn-butter" onClick={() => setLoader(false)}>Skip intro →</button>
        </div>
      )}

      <header className="nav">
        <a className="brand" href="#home" aria-label="Cafe Uncover home">
          <span className="brand-mark" aria-hidden="true">U</span>
          <span>Cafe <em>Uncover</em></span>
        </a>
        <nav className="nav-links" aria-label="Pages">
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className={route === n.id ? 'active' : ''} aria-current={route === n.id ? 'page' : undefined}>{n.label}</a>
          ))}
        </nav>
        <div className="nav-actions">
          <button id="cartBtn" className="cart-btn" onClick={() => setCartOpen(true)} aria-label={`Open your table, ${cartCount} items`}>
            🧺 Your table <b>{cartCount}</b>{cartCount > 0 ? ` · ${inr(cartTotal)}` : ''}
          </button>
          <button className="burger" onClick={() => setMenuOpen(true)} aria-label="Open menu">☰</button>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-label="Site menu">
          <button className="icon-btn mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">×</button>
          {NAV.map((n) => <a key={n.id} href={`#${n.id}`} className={route === n.id ? 'active' : ''}>{n.label}</a>)}
          <p>Sector 12 · Sector 13 · Uncover Avenue</p>
        </div>
      )}

      <main>
        {/* ============ HOME ============ */}
        <div className={route === 'home' ? '' : 'page-hidden'}>
          <section className="film" aria-label="Walk into Cafe Uncover">
            <div className="film-stage">
              <article className="scene scene-gate">
                <Img className="scene-img" src="/assets/banner.jpg" alt="Cafe Uncover frontage with lit sign at dusk" loading="eager" />
                <div className="scene-shade" />
                <div className="door door-l" aria-hidden="true"><span>UN</span></div>
                <div className="door door-r" aria-hidden="true"><span>COVER</span></div>
                <div className="scene-copy">
                  <p className="eyebrow">Chapter 1 · The gate · Sector 12, Dwarka</p>
                  <h1>Cafe<br /><em>Uncover</em></h1>
                  <p>Scroll — push the gate open and walk in.</p>
                </div>
              </article>
              <article className="scene scene-reception">
                <Img className="scene-img" src="/assets/hero-interior.jpg" alt="Brick bistro interior with warm lamps" />
                <div className="scene-shade" />
                <div className="scene-copy">
                  <p className="eyebrow">Chapter 2 · Reception</p>
                  <h2>The menu<br /><em>hangs here.</em></h2>
                  <p>Bakery glow, coffee steam, and three kitchens deciding your evening.</p>
                </div>
                <span className="chip chip-a">☕ Cold coffee ₹329</span>
                <span className="chip chip-b">🥐 Bakehouse all day</span>
              </article>
              <article className="scene scene-floor">
                <Img className="scene-img" src="/assets/interior2.jpg" alt="Courtyard evenings and live music at Cafe Uncover" />
                <div className="scene-shade" />
                <div className="scene-copy">
                  <p className="eyebrow">Chapter 3 · The floor</p>
                  <h2>Dance floor.<br /><em>Night vibes.</em></h2>
                  <p>Lower light, fuller room, live music finding its first chorus.</p>
                </div>
                <span className="chip chip-a">🎸 Live evenings</span>
                <span className="chip chip-b">🐾 Pets welcome</span>
              </article>
              <article className="scene scene-table">
                <Img className="scene-img" src="/assets/table.jpg" alt="A wooden table set and waiting at Cafe Uncover" />
                <div className="scene-shade" />
                <div className="scene-copy">
                  <p className="eyebrow">Chapter 4 · Sit down</p>
                  <h2>Your table.<br /><em>Sit.</em></h2>
                  <p>Scroll settles. Supper lands — tap Add and watch your table fill.</p>
                </div>
                <div className="film-plates">
                  {FAVOURITES.slice(0, 3).map((f) => {
                    const dish = MENU.find((m) => m.name === f.name) ?? MENU[0];
                    return (
                      <figure className="film-plate" key={f.name}>
                        <Img src={f.image} alt={f.name} />
                        <figcaption>{f.name} · {inr(f.price)}</figcaption>
                        <button className="add-btn" onClick={(e) => addToTable(dish, e.currentTarget)}>Add +</button>
                      </figure>
                    );
                  })}
                </div>
              </article>
              <article className="scene scene-arrival">
                <Img className="scene-img" src="/assets/banner.jpg" alt="Cafe Uncover lit up at night" />
                <div className="night-grade" aria-hidden="true" />
                <div className="scene-shade" />
                <div className="scene-copy">
                  <p className="eyebrow">Chapter 5 · Night pull-back · you&apos;re in</p>
                  <h2>Dwarka,<br /><em>uncovered.</em></h2>
                  <p>Three doors, one road. Pick your branch, then order across kitchens.</p>
                  <div className="scene-cta">
                    <a className="btn btn-butter" href="#find-us">Choose your branch</a>
                    <a className="btn btn-ghost" href="#menu">See the menu ↓</a>
                  </div>
                </div>
              </article>
              <div className="film-ui" aria-hidden="true">
                <div className="film-dots">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={chapter === i ? 'on' : ''} />)}</div>
                <div className="film-progress"><i id="filmBar" /></div>
                <span className="film-hint">scroll to walk in ↓</span>
              </div>
            </div>
          </section>

          <section className="welcome wrap">
            <div className="welcome-copy reveal">
              <p className="eyebrow dark">Welcome to Uncover!</p>
              <h2 className="big">Still here?<br /><em>Good.</em></h2>
              <p>Brick walls, a leafy patio, a pink bloom corner and a kitchen that swings from tandoori paneer to Parma Rosa pasta. This is Dwarka&apos;s long-table cafe — birthdays at one end, first dates at the other, pets asleep under both.</p>
              <div className="welcome-cta">
                <a className="btn btn-cobalt" href="#menu">Explore the menu</a>
                <a className="btn btn-outline" href="#club">Reserve a table</a>
              </div>
            </div>
            <div className="welcome-art reveal">
              <Img className="welcome-main" src="/assets/food-spread.jpg" alt="A full spread of pizza, pasta, sandwiches and shakes" />
              <Img className="float-plate fp1" src="/assets/margherita.jpg" alt="Margherita thin crust pizza" />
              <Img className="float-plate fp2" src="/assets/thali.jpg" alt="North Indian thali" />
              <div className="spin-badge" aria-hidden="true">
                <svg viewBox="0 0 120 120"><defs><path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" /></defs>
                  <text><textPath href="#circ">CAFE UNCOVER · DWARKA · EST. FOR LONG TABLES · </textPath></text></svg>
                <span>U</span>
              </div>
            </div>
          </section>

          <Marquee text="Three kitchens ✳ one long table ✳ live music ✳ pets welcome ✳ " />
          <MenuTeaser onCategory={openCategory} />
          <CatCarousels onCategory={openCategory} />

          <section className="winter-teaser wrap reveal">
            <div>
              <p className="eyebrow">What&apos;s new · winter</p>
              <h2 className="big cream">Saag season<br /><em>is here.</em></h2>
              <p>Murgh saag with kalonji naan, paneer da saag with makki roti — Punjabi winter, plated.</p>
              <a className="btn btn-butter" href="#new">See winter specials</a>
            </div>
            <Img src="/assets/thali.jpg" alt="Winter North Indian specials" />
          </section>

          <section className="spotlight wrap reveal">
            <p className="eyebrow dark">Review spotlight</p>
            <blockquote>“{REVIEWS[3].quote}”</blockquote>
            <p className="spot-who">— {REVIEWS[3].who} · Google snapshot 4.6★</p>
            <a className="text-link" href="#reviews">Read the ratings wall →</a>
          </section>

          <BranchChooser branchId={branchId} setBranchId={setBranchId} />
        </div>

        {/* ============ ABOUT ============ */}
        <div className={route === 'about' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">About</p>
            <h2 className="big cream">A day at<br /><em>Uncover</em></h2>
            <p className="lede">One cafe, four moods. This is how a Dwarka day unfolds inside the gate.</p>
          </section>
          <section className="timeline wrap">
            {[
              ['12 noon', 'Doors open', 'The patio shakes off the morning. First cold coffees, croissant sandwiches, laptops in the quiet corner.', '/assets/patio.jpg', '#e23b2e'],
              ['Slow hours', 'Bakery & coffee', 'Artisan bakes, bubble tea and long conversations that were supposed to be twenty minutes.', '/assets/chef.jpg', '#f2c14e'],
              ['Golden hour', 'The bloom corner', 'Light goes amber on brick and pink flowers. Every table orders one more starter than planned.', '/assets/floral.jpg', '#f2a7bb'],
              ['After dark', 'Live & lingering', 'Music up, dance floor warm, butter chicken and brownie shakes making their final round.', '/assets/interior2.jpg', '#1f8a7a'],
            ].map(([time, title, body, img, accent]) => (
              <article className="tl-card reveal" key={title} style={{ ['--accent' as string]: accent }}>
                <Img src={img} alt={`${title} at Cafe Uncover`} />
                <div><small>{time}</small><h3>{title}</h3><p>{body}</p></div>
              </article>
            ))}
          </section>
          <section className="story-band wrap reveal">
            <h3>Three kitchens, one table.</h3>
            <p>North Indian, Oriental and Continental under one roof — because no group of eight has ever agreed on one cuisine. Approx ₹1,300–₹1,500 for two at the flagship.</p>
            <a className="btn btn-butter" href="#menu">See what&apos;s cooking</a>
          </section>
        </div>

        {/* ============ MENU ============ */}
        <div className={route === 'menu' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">The menu</p>
            <h2 className="big cream">Add it.<br /><em>Watch your table.</em></h2>
            <p className="lede">{MENU.length} dishes across three kitchens. Prices are an indicative snapshot — the cafe confirms at ordering.</p>
          </section>
          <section className="menu-tools wrap">
            <input type="search" placeholder="Search paneer, pizza, shake…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search the menu" />
            <label className="veg-toggle"><input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> Veg only</label>
            <span className="menu-count">{menuList.length} dishes</span>
          </section>
          <nav className="cat-row wrap" aria-label="Menu categories">
            {CATEGORIES.map((c) => (
              <button key={c} className={cat === c ? 'active' : ''} onClick={() => setCat(c)}>{c}</button>
            ))}
          </nav>
          <section className="menu-grid wrap">
            {menuList.length ? menuList.map((d) => (
              <article className="menu-item" key={d.name}>
                <button className="menu-item-main" onClick={() => setDetail(d)} aria-label={`View ${d.name}`}>
                  <h4><span className={`dot ${d.veg ? '' : 'nonveg'}`} aria-hidden="true" />{d.name}</h4>
                  <p>{d.desc}</p><small>{d.category} · tap for detail</small>
                </button>
                <div className="menu-buy"><b>{inr(d.price)}</b>
                  <button className="add-btn" onClick={(e) => addToTable(d, e.currentTarget)}>Add +</button>
                </div>
              </article>
            )) : <p className="empty-note">No dish matches — try “paneer” or clear the veg filter.</p>}
          </section>
        </div>

        {/* ============ WHAT'S NEW ============ */}
        <div className={route === 'new' ? '' : 'page-hidden'}>
          <section className="night wrap">
            <div className="stars" aria-hidden="true" />
            <p className="eyebrow">What&apos;s new · winter at Uncover</p>
            <h2 className="big cream">Drag the moon.<br /><em>Order the saag.</em></h2>
            <DragMoon />
            <div className="winter-grid">
              {MENU.filter((d) => d.category === 'Winter Specials').map((d) => (
                <article className="winter-card" key={d.name}>
                  <Img src={d.image} alt={d.name} />
                  <div><h3>{d.name}</h3><p>{d.desc}</p>
                    <div className="menu-buy"><b>{inr(d.price)}</b>
                      <button className="add-btn" onClick={(e) => addToTable(d, e.currentTarget)}>Add +</button></div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* ============ FAVOURITES ============ */}
        <div className={route === 'favourites' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">Favourites</p>
            <h2 className="big cream">Dwarka&apos;s<br /><em>most-ordered.</em></h2>
          </section>
          <section className="fav wrap">
            <ol className="fav-list">
              {FAVOURITES.map((f, i) => (
                <li key={f.name}>
                  <button className={fav === i ? 'active' : ''} onMouseEnter={() => setFav(i)} onClick={() => setFav(i)}>
                    <span className="fav-rank">{i + 1}</span> {f.name} <small>{inr(f.price)}</small>
                  </button>
                </li>
              ))}
            </ol>
            <figure className="fav-preview">
              <Img key={FAVOURITES[fav].image + fav} src={FAVOURITES[fav].image} alt={FAVOURITES[fav].name} />
              <figcaption><b>{FAVOURITES[fav].name}</b> — {FAVOURITES[fav].note}</figcaption>
              <button className="add-btn big-add" onClick={(e) => {
                const d = MENU.find((m) => m.name === FAVOURITES[fav].name); if (d) addToTable(d, e.currentTarget);
              }}>Add to Table {tableNo} +</button>
            </figure>
          </section>
        </div>

        {/* ============ REVIEWS ============ */}
        <div className={route === 'reviews' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">Reviews</p>
            <h2 className="big cream">Dwarka has<br /><em>already voted.</em></h2>
            <p className="lede">Ratings below are a snapshot from public listings (Dec 2026), labelled honestly — not live counters.</p>
          </section>
          <section className="ratings wrap">
            {RATINGS.map((r) => (
              <article className="rating-card reveal" key={r.platform}>
                <b>{r.score}★</b><h3>{r.platform}</h3><p>{r.note}</p>
              </article>
            ))}
          </section>
          <section className="review-carousel wrap" aria-live="polite">
            <blockquote key={review}>“{REVIEWS[review].quote}”<cite>— {REVIEWS[review].who}</cite></blockquote>
            <div className="carousel-btns">
              <button onClick={() => setReview((review - 1 + REVIEWS.length) % REVIEWS.length)} aria-label="Previous review">←</button>
              <span>{review + 1} / {REVIEWS.length}</span>
              <button onClick={() => setReview((review + 1) % REVIEWS.length)} aria-label="Next review">→</button>
            </div>
          </section>
        </div>

        {/* ============ FIND US ============ */}
        <div className={route === 'find-us' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">Find us</p>
            <h2 className="big cream">Three doors,<br /><em>one road.</em></h2>
          </section>
          <section className="doors wrap">
            {BRANCHES.map((b) => (
              <article className="door-card reveal" key={b.id} style={{ ['--accent' as string]: b.accent }}>
                <Img src={b.image} alt={b.name} />
                <div>
                  <small>{b.tag}</small><h3>{b.short}</h3>
                  <p>{b.address}</p><p>{b.hours}</p>
                  <div className="door-actions">
                    <a className="btn btn-butter" href={b.directions} target="_blank" rel="noreferrer">Directions</a>
                    <a className="btn btn-ghost" href={b.call}>Call</a>
                    <button className="btn btn-ghost" onClick={() => { setBranchId(b.id); window.location.hash = '#club'; }}>Reserve here</button>
                  </div>
                </div>
              </article>
            ))}
          </section>
          <BranchChooser branchId={branchId} setBranchId={setBranchId} />
        </div>

        {/* ============ RESERVE / CLUB ============ */}
        <div className={route === 'club' ? '' : 'page-hidden'}>
          <section className="page-head wrap">
            <p className="eyebrow">Reserve · Uncover Club</p>
            <h2 className="big cream">Your table is<br /><em>almost yours.</em></h2>
            <p className="lede">Build the message here; it opens in WhatsApp for you to send. No fake confirmations — the cafe replies itself.</p>
          </section>
          <ReserveForm branchId={branchId} setBranchId={setBranchId} />
        </div>
      </main>

      <footer className="footer">
        <Marquee text="Say hello ✳ Sector 12 ✳ Sector 13 ✳ Uncover Avenue ✳ " />
        <p className="footer-word" aria-hidden="true">Uncover</p>
        <div className="footer-row wrap">
          <span>Cafe Uncover · Dwarka, New Delhi · @cafeuncover</span>
          <span>Concept site — prices, hours &amp; photos to be confirmed with the cafe.</span>
          <a href="#home">Back to the gate ↑</a>
        </div>
      </footer>

      {/* dish detail */}
      {detail && (
        <div className="modal-backdrop" onClick={() => setDetail(null)}>
          <div className="modal" role="dialog" aria-label={detail.name} onClick={(e) => e.stopPropagation()}>
            <button className="icon-btn modal-close" onClick={() => setDetail(null)} aria-label="Close dish detail">×</button>
            <Img src={detail.image} alt={detail.name} />
            <div className="modal-body">
              <small>{detail.category} · {detail.veg ? 'Veg' : 'Non-veg'}</small>
              <h3>{detail.name}</h3><p>{detail.desc}</p>
              <div className="menu-buy"><b className="price-stamp">{inr(detail.price)}</b>
                <button className="add-btn" onClick={(e) => { addToTable(detail, e.currentTarget); setDetail(null); }}>Add to Table {tableNo} +</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* table cart */}
      <div className={`overlay ${cartOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)} aria-hidden="true" />
      <aside className={`drawer ${cartOpen ? 'open' : ''}`} aria-label="Your table cart" aria-hidden={!cartOpen}>
        <div className="drawer-head">
          <h3>Your <em>table</em></h3>
          <button className="icon-btn" onClick={() => setCartOpen(false)} aria-label="Close your table">×</button>
        </div>
        <div className="tabletop">
          <span className="tableno">Table {tableNo}</span>
          {cartList.length ? (
            <div className="plates">
              {cartList.map((i) => (
                <figure className="table-plate" key={i.dish.name}>
                  <Img src={i.dish.image} alt={i.dish.name} />
                  <figcaption>{i.dish.name}{i.qty > 1 ? ` ×${i.qty}` : ''}</figcaption>
                </figure>
              ))}
            </div>
          ) : <p className="table-empty">Empty table — add a dish and watch it land here.</p>}
        </div>
        <div className="cart-items">
          {cartList.length ? cartList.map((i) => (
            <div className="cart-item" key={i.dish.name}>
              <div><b>{i.dish.name}</b><small>{inr(i.dish.price)} each</small></div>
              <div className="qty">
                <button onClick={() => setQty(i.dish.name, -1)} aria-label={`Remove one ${i.dish.name}`}>−</button>
                <b>{i.qty}</b>
                <button onClick={() => setQty(i.dish.name, 1)} aria-label={`Add one ${i.dish.name}`}>+</button>
              </div>
              <b>{inr(i.dish.price * i.qty)}</b>
              <button className="remove-btn" onClick={() => setQty(i.dish.name, -i.qty)} aria-label={`Remove ${i.dish.name} from table`}>×</button>
            </div>
          )) : <p className="cart-empty">Nothing here yet. A Margherita is a fine beginning.</p>}
        </div>
        <div className="cart-total"><span>Total</span><b>{inr(cartTotal)}</b></div>
        {cartList.length ? (
          <a className="btn btn-butter order-btn" href={orderHref} target="_blank" rel="noreferrer">Order this table on WhatsApp →</a>
        ) : (
          <button className="btn btn-butter order-btn" onClick={() => showToast('Your table is empty — add a dish first')}>Order this table on WhatsApp →</button>
        )}
        <p className="drawer-note">Opens WhatsApp with Table {tableNo}, items and total filled in. You press send.</p>
      </aside>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  );
}

function Marquee({ text }: { text: string }) {
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track"><span>{text.repeat(4)}</span><span>{text.repeat(4)}</span></div>
    </div>
  );
}

function MenuTeaser({ onCategory }: { onCategory: (c: string) => void }) {
  const rows: [string, string][] = [['Beverages', 'Drinks & Dessert'], ['Food', 'Pizza & Pasta'], ['Bakehouse', 'Continental']];
  return (
    <section className="teaser wrap reveal">
      <p className="eyebrow dark">The menu</p>
      {rows.map(([label, cat]) => (
        <button key={label} className="teaser-row" onClick={() => onCategory(cat)}>
          <span>{label}</span><em>open the list →</em>
        </button>
      ))}
    </section>
  );
}

function CatCarousels({ onCategory }: { onCategory: (c: string) => void }) {
  const groups: [string, [string, string, string, string][]][] = [
    ['BEVERAGES', [['Cold Coffee & Shakes', 'Drinks & Dessert', '/assets/food-spread.jpg', '#f2a7bb'], ['Bubble Tea', 'Drinks & Dessert', '/assets/banner.jpg', '#1f8a7a'], ['Smoothies', 'Drinks & Dessert', '/assets/table.jpg', '#e9a13b']]],
    ['FOOD', [['Small Plates', 'Small Plates', '/assets/table.jpg', '#e23b2e'], ['Dimsum & Asian', 'Dimsum & Asian', '/assets/thali.jpg', '#1f8a7a'], ['Pizza & Pasta', 'Pizza & Pasta', '/assets/margherita.jpg', '#e9a13b'], ['Indian Mains', 'Indian Mains', '/assets/thali.jpg', '#7a3b8f'], ['Continental', 'Continental', '/assets/pizza-pasta.jpg', '#1d4ed8'], ['Platters & Brunch', 'Platters & Brunch', '/assets/food-spread.jpg', '#e23b2e']]],
    ['BAKEHOUSE', [['Croissant Sandwich', 'Continental', '/assets/chef.jpg', '#f2a7bb'], ['Desserts', 'Drinks & Dessert', '/assets/food-spread.jpg', '#e9a13b'], ['Winter Specials', 'Winter Specials', '/assets/thali.jpg', '#14265c']]],
  ];
  return (
    <section className="carousels">
      {groups.map(([title, cards]) => (
        <div className="cat-block" key={title}>
          <div className="cat-marquee" aria-hidden="true"><div>{(title + ' ✳ ').repeat(8)}</div><div>{(title + ' ✳ ').repeat(8)}</div></div>
          <div className="cat-rail">
            {cards.map(([label, cat, img, bg]) => (
              <button key={label} className="cat-card" style={{ background: bg }} onClick={() => onCategory(cat)}>
                <Img src={img} alt={label} /><span><h3>{label}</h3><p>Tap to open the list →</p></span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

function BranchChooser({ branchId, setBranchId }: { branchId: string; setBranchId: (id: string) => void }) {
  const branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  return (
    <section className="branches wrap reveal">
      <p className="eyebrow dark">Choose your branch</p>
      <h2 className="big">Three doors,<br /><em>one road.</em></h2>
      <div className="branch-tabs" role="tablist" aria-label="Branches">
        {BRANCHES.map((b) => (
          <button key={b.id} role="tab" aria-selected={branchId === b.id} className={branchId === b.id ? 'active' : ''} onClick={() => setBranchId(b.id)}>{b.short}</button>
        ))}
      </div>
      <article className="branch-panel" key={branch.id}>
        <Img src={branch.image} alt={branch.name} />
        <div>
          <small>{branch.tag}</small><h3>{branch.name}</h3><p>{branch.desc}</p>
          <ul>
            <li>📍 {branch.address}</li><li>🕛 {branch.hours}</li>
            <li>💸 {branch.cost}</li><li>✨ Best for: {branch.best}</li>
          </ul>
          <div className="rating-chips">{branch.ratings.map((r) => <span key={r}>{r}</span>)}</div>
          <div className="door-actions">
            <a className="btn btn-cobalt" href={branch.call}>Call {branch.phone}</a>
            <a className="btn btn-outline" href={branch.directions} target="_blank" rel="noreferrer">Directions</a>
            <a className="btn btn-outline" href="#club">Reserve</a>
          </div>
        </div>
      </article>
    </section>
  );
}

function DragMoon() {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; dx: number } | null>(null);
  const [dx, setDx] = useState(0);
  return (
    <div className="moon-track">
      <div
        ref={ref} className="moon" role="img" aria-label="Draggable winter moon"
        style={{ transform: `translateX(${dx}px) rotate(${dx / 6}deg)` }}
        onPointerDown={(e) => { drag.current = { x: e.clientX, dx }; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setDx(Math.max(-40, Math.min(520, drag.current.dx + e.clientX - drag.current.x))); }}
        onPointerUp={() => { drag.current = null; }}
      >🌙</div>
      <span className="winter-tag wt1">Murgh Saag ₹849</span>
      <span className="winter-tag wt2">Paneer Da Saag ₹659</span>
      <span className="winter-tag wt3">Mutton Saag ₹949</span>
    </div>
  );
}

function ReserveForm({ branchId, setBranchId }: { branchId: string; setBranchId: (id: string) => void }) {
  const [form, setForm] = useState({ name: '', date: '', time: '19:30', guests: '2', occasion: 'Just dinner', note: '' });
  const branch = BRANCHES.find((b) => b.id === branchId) ?? BRANCHES[0];
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(
    `Hello Cafe Uncover! I'd like to reserve a table.\n\nBranch: ${branch.name}\nName: ${form.name || '-'}\nDate: ${form.date || '-'}\nTime: ${form.time}\nGuests: ${form.guests}\nOccasion: ${form.occasion}\nNote: ${form.note || '-'}`)}`;
  const clubHref = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello Cafe Uncover! I want to join the Uncover Club. Name: ${form.name || '-'}`)}`;
  const today = new Date().toISOString().split('T')[0];
  return (
    <section className="reserve wrap">
      <form className="reserve-form" onSubmit={(e) => e.preventDefault()}>
        <label>Branch
          <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
            {BRANCHES.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </label>
        <label>Your name<input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Name" autoComplete="name" /></label>
        <label>Date<input type="date" min={today} value={form.date} onChange={(e) => set('date', e.target.value)} /></label>
        <label>Time<input type="time" value={form.time} onChange={(e) => set('time', e.target.value)} /></label>
        <label>Guests
          <select value={form.guests} onChange={(e) => set('guests', e.target.value)}>
            {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n}{n === 12 ? '+' : ''}</option>)}
          </select>
        </label>
        <label>Occasion
          <select value={form.occasion} onChange={(e) => set('occasion', e.target.value)}>
            {['Just dinner', 'Birthday', 'Date night', 'Family lunch', 'Work / coffee', 'Celebration'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <label className="wide">Note<input value={form.note} onChange={(e) => set('note', e.target.value)} placeholder="Patio seat, cake, high chair…" /></label>
        <a className="btn btn-butter wide" href={href} target="_blank" rel="noreferrer">Reserve on WhatsApp →</a>
        <a className="text-link wide" href={clubHref} target="_blank" rel="noreferrer">Or join the Uncover Club on WhatsApp →</a>
      </form>
      <aside className="reserve-side">
        <Img src={branch.image} alt={branch.name} />
        <h3>{branch.name}</h3><p>{branch.address}</p><p>{branch.hours}</p>
        <a className="btn btn-ghost" href={branch.call}>Call {branch.phone}</a>
      </aside>
    </section>
  );
}
