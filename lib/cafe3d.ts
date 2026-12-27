import * as THREE from "three";

/*
 * The low-poly Cafe Uncover. Everything is built in code: no model files.
 * One camera path runs from the street, through the gate, past the counter,
 * across the floor, down to your table and back up to the night street.
 *
 * World: metres. The gate is at z = 0 and the cafe runs towards negative z.
 * `render(t)` takes the film time (see STOPS in components/Film.tsx).
 */
export type Cafe = { render: (t: number, clock: number) => void; resize: () => void; setTable: (n: string) => void; dispose: () => void };

const C = { cobalt: 0x1c3fc0, deep: 0x10257f, butter: 0xffe38a, cream: 0xfff6e0, tomato: 0xd5402a, teal: 0x0e8f83, pink: 0xf7a6c1, ink: 0x1d1512, wood: 0x9c6435, leaf: 0x3f8a4a };

/* ---------- camera path: monotone cubic, so holds stay still and nothing overshoots ---------- */
type Key = [t: number, px: number, py: number, pz: number, lx: number, ly: number, lz: number];
const WIDE: Key[] = [
  [0, 0, 1.7, 10.6, 0, 3.55, 0], [1.3, 0, 1.65, 6.2, 0, 2.2, 0], [2.6, 0, 1.6, 0.8, 0.2, 1.8, -6],
  [3.6, -0.5, 1.65, -2.4, 0.1, 1.65, -8], [4.4, -0.5, 1.65, -2.8, 0.1, 1.65, -8], [5.4, -1.7, 1.5, -6.6, 1.2, 1.1, -8.4],
  [6.4, -0.4, 1.7, -10.2, 0, 1.75, -16], [7.2, 0, 1.7, -11, 0, 1.75, -16.5], [8.2, 0, 1.7, -19.6, 0, 1.15, -25],
  // Sit down at eye level, then lean over the table as the plates land.
  [8.9, 0, 1.36, -22.9, 0, 0.92, -25.4], [9.15, 0, 1.4, -22.95, 0, 0.9, -25.3], [9.9, 0, 3.05, -23.75, 0, 0.76, -24.95], [10.4, 0, 3.0, -23.8, 0, 0.76, -24.95], [11.3, 1.5, 8.5, -14, 0.4, 0.8, -19],
  [12.5, 7.5, 6.8, 15.5, 1.2, 0.2, -4], [12.8, 7.3, 6.7, 15.2, 1.2, 0.2, -4],
];
const TALL: Key[] = [
  [0, 0, 1.7, 11.6, 0, 2.9, 0], [1.3, 0, 1.65, 7, 0, 2.3, 0], [2.6, 0, 1.6, 0.8, 0.3, 1.8, -6],
  [3.6, -0.1, 1.65, -1.2, 0.95, 1.35, -8], [4.4, -0.1, 1.65, -1.6, 0.95, 1.35, -8], [5.4, -1.7, 1.5, -6.6, 1.2, 1, -8.4],
  [6.4, -0.2, 1.75, -9.4, 0, 1.35, -16], [7.2, 0, 1.75, -10.2, 0, 1.35, -16.5], [8.2, 0, 1.7, -19.6, 0, 1.15, -25],
  [8.9, 0, 1.4, -22.6, 0, 0.92, -25.2], [9.15, 0, 1.44, -22.65, 0, 0.9, -25.1], [9.9, 0, 3.75, -24, 0, 0.76, -24.62], [10.4, 0, 3.7, -24.02, 0, 0.76, -24.62], [11.3, 1.5, 10, -12, 0.4, 0.8, -19],
  [12.5, 4.5, 10.5, 21, 0.4, -2.4, -2], [12.8, 4.4, 10.3, 20.6, 0.4, -2.4, -2],
];
function path(keys: Key[]) {
  const n = keys.length;
  const tan = keys.map((_, i) => [1, 2, 3, 4, 5, 6].map((c) => {
    if (!i || i === n - 1) return 0;
    const h0 = keys[i][0] - keys[i - 1][0], h1 = keys[i + 1][0] - keys[i][0];
    const d0 = (keys[i][c] - keys[i - 1][c]) / h0, d1 = (keys[i + 1][c] - keys[i][c]) / h1;
    if (d0 * d1 <= 0) return 0;
    const w1 = 2 * h1 + h0, w2 = h1 + 2 * h0;
    return (w1 + w2) / (w1 / d0 + w2 / d1);
  }));
  return (t: number) => {
    let i = 0;
    while (i < n - 2 && t > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], s = Math.min(1, Math.max(0, (t - a[0]) / h)), s2 = s * s, s3 = s2 * s;
    return [1, 2, 3, 4, 5, 6].map((c, j) => (2 * s3 - 3 * s2 + 1) * a[c] + (s3 - 2 * s2 + s) * h * tan[i][j] + (3 * s2 - 2 * s3) * b[c] + (s3 - s2) * h * tan[i + 1][j]);
  };
}
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (v: number) => { const x = clamp(v); return x * x * (3 - 2 * x); };
const bounce = (x: number) => { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; };

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export async function createCafe(canvas: HTMLCanvasElement, opts: { plates: string[]; menu: string[]; table: string }): Promise<Cafe> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(56, 1, 0.08, 90);
  const font = (px: number) => `italic 800 ${px}px "Fraunces Variable", Georgia, serif`;
  await document.fonts.load(font(60)).catch(() => {});

  const loader = new THREE.TextureLoader();
  const image = (src: string) => loader.loadAsync(src).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }).catch(() => null);
  const photoNames = ["patio", "food-spread", "interior2", "margherita", "floral", "hero-interior"];
  const [woodTex, plateTex, photoTex] = await Promise.all([image("/wood.webp"), Promise.all(opts.plates.map(image)), Promise.all(photoNames.map((p) => image(`/photos/${p}.jpg`)))]);

  const mats = new Map<string, THREE.MeshLambertMaterial>();
  const mat = (color: number, glow = 0) => {
    const k = `${color}/${glow}`;
    if (!mats.has(k)) mats.set(k, new THREE.MeshLambertMaterial({ color, flatShading: true, emissive: glow ? color : 0, emissiveIntensity: glow }));
    return mats.get(k)!;
  };
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); parent.add(o); return o; };
  const box = (w: number, h: number, d: number, m: THREE.Material | number, x: number, y: number, z: number, parent?: THREE.Object3D) => put(new THREE.BoxGeometry(w, h, d), typeof m === "number" ? mat(m) : m, x, y, z, parent);
  const cyl = (rt: number, rb: number, h: number, m: number, x: number, y: number, z: number, seg = 10, parent?: THREE.Object3D) => put(new THREE.CylinderGeometry(rt, rb, h, seg), mat(m), x, y, z, parent);
  const group = (x: number, y: number, z: number) => { const g = new THREE.Group(); g.position.set(x, y, z); scene.add(g); return g; };
  const tiled = (t: THREE.Texture, u: number, v: number) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(u, v); c.needsUpdate = true; return c; };
  const textured = (map: THREE.Texture | null, fallback: number) => new THREE.MeshLambertMaterial(map ? { map } : { color: fallback });

  /* ---------- surfaces ---------- */
  const checks = canvasTexture(128, 128, (c) => { c.fillStyle = "#f2dfba"; c.fillRect(0, 0, 128, 128); c.fillStyle = "#7d2a25"; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); });
  const bricks = canvasTexture(256, 256, (c) => {
    c.fillStyle = "#6d3527"; c.fillRect(0, 0, 256, 256);
    const tones = ["#a94a33", "#b8553a", "#9a402c", "#c0603f"];
    for (let r = 0; r < 8; r++) for (let i = -1; i < 5; i++) { c.fillStyle = tones[(r * 3 + i * 5 + 20) % 4]; c.fillRect(i * 64 + (r % 2) * 32 + 2, r * 32 + 2, 60, 28); }
  });
  const street = put(new THREE.PlaneGeometry(60, 34), textured(tiled(checks, 30, 17), 0xf2dfba), 0, 0, 16.4); street.rotation.x = -Math.PI / 2;
  const lawn = put(new THREE.PlaneGeometry(120, 120), mat(0x14308f), 0, -0.04, -10); lawn.rotation.x = -Math.PI / 2;
  const floor = put(new THREE.PlaneGeometry(10, 30), textured(woodTex && tiled(woodTex, 4, 9), C.wood), 0, 0.01, -15.6); floor.rotation.x = -Math.PI / 2;
  const ceiling = put(new THREE.PlaneGeometry(10, 30), mat(0xf1e3c4), 0, 4.2, -15.6); ceiling.rotation.x = Math.PI / 2; // one-sided: the crane shot sees straight in
  box(0.2, 4.2, 30, textured(tiled(bricks, 14, 2), 0xa94a33), -5.1, 2.1, -15.6);
  box(0.2, 4.2, 30, 0x2a57d8, 5.1, 2.1, -15.6);
  box(10.4, 4.2, 0.2, textured(tiled(bricks, 5, 2), 0xa94a33), 0, 2.1, -30.7);
  // Front wall with a doorway left open behind the arch.
  for (const s of [-1, 1]) box(3.5, 4.2, 0.2, textured(tiled(bricks, 2, 2), 0xa94a33), s * 3.45, 2.1, -0.7);
  box(10.4, 0.18, 0.5, C.butter, 0, 4.28, -0.7);
  for (let i = 0; i < 6; i++) box(10, 0.14, 0.2, 0x5b3318, 0, 4.1, -3 - i * 5);

  /* ---------- the gate ---------- */
  const slat = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 2.1, 0.08), mat(C.ink), 66);
  const bulb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffd27a }), 66);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < 66; i++) { const s = i < 33 ? -1 : 1, x = s * (2.15 + (i % 33) * 0.25); slat.setMatrixAt(i, m4.makeTranslation(x, 1.05, 0)); bulb.setMatrixAt(i, m4.makeTranslation(x + 0.12, 0.35, 0.08)); }
  scene.add(slat, bulb);
  for (const s of [-1, 1]) box(8.3, 0.1, 0.14, C.ink, s * 6.1, 2.1, 0);
  for (const s of [-1, 1]) {
    box(0.22, 2.5, 0.9, C.ink, s * 1.72, 1.25, 0);
    for (let i = 0; i < 7; i++) box(0.24, 0.13, 0.94, C.cream, s * 1.7, 0.3 + i * 0.32, 0);
  }
  const archShape = new THREE.Shape(); archShape.moveTo(-1.84, 2.5); archShape.lineTo(-1.84, 4); archShape.lineTo(1.84, 4); archShape.lineTo(1.84, 2.5); archShape.lineTo(1.6, 2.5);
  archShape.absellipse(0, 2.5, 1.6, 1.05, 0, Math.PI, false, 0); archShape.lineTo(-1.84, 2.5);
  put(new THREE.ExtrudeGeometry(archShape, { depth: 0.9, bevelEnabled: false, curveSegments: 14 }), mat(0xd8c9a6), 0, 0, -0.45);
  for (let i = 0; i < 8; i++) box(0.09, 0.42, 1.1, C.wood, -1.6 + i * 0.457, 4.2, 0);
  const sign = put(new THREE.PlaneGeometry(3.5, 0.95), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTexture(1024, 278, (c) => {
    c.font = font(236); c.textBaseline = "middle"; c.fillStyle = "#fff6e0";
    const w = c.measureText("uncover").width, x = (1024 - w) / 2; c.fillText("uncover", x, 118);
    const pre = c.measureText("unc").width, ow = c.measureText("o").width; c.fillStyle = "#f7a6c1"; c.beginPath(); c.arc(x + pre + ow / 2, 140, ow * 0.5, 0, 7); c.fill();
    c.fillStyle = "#fff6e0"; c.fillRect(x + pre + ow * 0.12, 136, ow * 0.76, 8);
  }) }), 0, 4.92, 0.1);
  sign.renderOrder = 2;
  const doorTex = canvasTexture(256, 512, (c) => {
    c.fillStyle = "#b32d1d"; c.fillRect(0, 0, 256, 512); c.strokeStyle = "#ffe38a"; c.lineWidth = 7; c.strokeRect(22, 22, 212, 220); c.strokeRect(22, 272, 212, 216);
    c.fillStyle = "#ffe38a"; c.beginPath(); c.arc(128, 160, 62, Math.PI, 0); c.fill(); c.beginPath(); c.arc(128, 86, 10, 0, 7); c.fill(); c.fillRect(48, 172, 160, 12);
  });
  const doors = [-1, 1].map((s) => { const g = group(s * 1.58, 0, -0.1); box(1.56, 3.5, 0.08, new THREE.MeshLambertMaterial({ map: doorTex }), -s * 0.79, 1.75, 0, g); put(new THREE.SphereGeometry(0.07, 8, 6), mat(C.butter, 0.4), -s * 1.42, 1.35, 0.1, g); return g; });
  // Doormat, planters, trees.
  box(2.6, 0.03, 1.3, 0x1d5b38, 0, 0.02, 1.2);
  const plant = (x: number, z: number, s = 1, pot: number = C.tomato) => { const g = group(x, 0, z); g.scale.setScalar(s); cyl(0.24, 0.17, 0.42, pot, 0, 0.21, 0, 8, g); for (let i = 0; i < 4; i++) put(new THREE.IcosahedronGeometry(0.26 - i * 0.03, 0), mat(i % 2 ? C.leaf : 0x2f7040), Math.sin(i * 2.2) * 0.13, 0.55 + i * 0.2, Math.cos(i * 2.2) * 0.13, g); };
  for (const [x, z, s] of [[-2.35, 0.7, 1.2], [2.35, 0.7, 1.2], [-4.4, -2.6, 1.3], [4.4, -11, 1.4], [-4.4, -20.4, 1.4], [4.4, -20.4, 1.4], [-4.4, -29.6, 1.5], [4.4, -29.6, 1.5]]) plant(x, z, s);
  for (const [x, z] of [[-8.2, -4], [8.4, -6], [-8.6, -15], [8.6, -19]]) { cyl(0.16, 0.24, 2.4, 0x5b3318, x, 1.2, z, 7); for (let i = 0; i < 3; i++) put(new THREE.IcosahedronGeometry(1.35 - i * 0.28, 0), mat(i % 2 ? C.leaf : 0x2f7040), x + Math.sin(i * 3) * 0.4, 2.9 + i * 0.85, z); }

  /* ---------- reception ---------- */
  const till = group(1.2, 0, -8);
  box(3, 1.02, 0.9, 0x1c3fc0, 0, 0.51, 0, till); box(3.2, 0.09, 1.06, textured(woodTex, C.wood), 0, 1.06, 0, till);
  for (let i = 0; i < 9; i++) box(0.1, 0.8, 0.03, C.butter, -1.3 + i * 0.325, 0.5, 0.46, till);
  box(1.7, 0.05, 0.7, C.cream, -0.55, 1.13, 0.05, till); box(1.7, 0.04, 0.7, C.cream, -0.55, 1.42, 0.05, till);
  put(new THREE.BoxGeometry(1.74, 0.66, 0.74), new THREE.MeshLambertMaterial({ color: 0xdfeaff, transparent: true, opacity: 0.2, depthWrite: false }), -0.55, 1.45, 0.05, till);
  const bakes = [0xdc9440, 0x4a2414, C.pink, 0xd98f3f, C.tomato];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const x = -1.25 + i * 0.28, y = 1.21 + r * 0.29, k = (i + r * 2) % 5;
    if (k === 0) { const o = put(new THREE.TorusGeometry(0.075, 0.042, 6, 8, 4), mat(bakes[0]), x, y - 0.02, 0.15, till); o.rotation.x = -1; }
    else if (k === 2) { cyl(0.1, 0.1, 0.11, bakes[2], x, y, 0.15, 10, till); put(new THREE.SphereGeometry(0.03, 6, 5), mat(C.tomato), x, y + 0.08, 0.15, till); }
    else box(0.17, 0.1, 0.17, bakes[k], x, y, 0.15, till);
  }
  box(0.62, 0.55, 0.5, 0xcfd6e6, 0.95, 1.38, 0, till); box(0.62, 0.1, 0.55, C.tomato, 0.95, 1.7, 0, till); cyl(0.05, 0.05, 0.14, C.cream, 0.82, 1.16, 0.32, 8, till); cyl(0.05, 0.05, 0.14, C.cream, 1.08, 1.16, 0.32, 8, till);
  const steam = [0, 1, 2].map((i) => put(new THREE.IcosahedronGeometry(0.05 + i * 0.015, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 }), 0.82, 1.3, 0.32, till));
  // Shelf wall behind the counter.
  box(3.4, 2.6, 0.16, 0x0e6f66, 1.2, 2.3, -9.3);
  for (let r = 0; r < 2; r++) { box(3.1, 0.06, 0.34, C.wood, 1.2, 1.7 + r * 0.7, -9.1); for (let i = 0; i < 9; i++) cyl(0.07, 0.08, 0.26 + (i % 3) * 0.07, [C.butter, C.tomato, C.cream, C.pink][(i + r) % 4], -0.1 + i * 0.33, 1.9 + r * 0.7, -9.1, 7); }
  // The hanging menu.
  const board = group(0.95, 4.2, -7);
  for (const s of [-1, 1]) box(0.025, 1, 0.025, C.butter, s * 0.8, -0.45, 0, board);
  box(2.2, 1.5, 0.07, 0x5b3318, 0, -1.55, 0, board);
  put(new THREE.PlaneGeometry(2.06, 1.36), new THREE.MeshBasicMaterial({ map: canvasTexture(1024, 676, (c) => {
    c.fillStyle = "#132a86"; c.fillRect(0, 0, 1024, 676); c.fillStyle = "#ffe38a"; c.font = font(104); c.textAlign = "center"; c.fillText("The menu", 512, 122);
    c.fillStyle = "#fff6e0"; c.font = font(49); c.textAlign = "left"; opts.menu.forEach((m, i) => c.fillText(m, i % 2 ? 540 : 60, 240 + Math.floor(i / 2) * 114, 440));
    c.fillStyle = "#f7a6c1"; for (let i = 0; i < 4; i++) c.fillRect(60, 268 + i * 114, 904, 3);
  }) }), 0, -1.55, 0.045, board);

  /* ---------- photos of the real place, framed on the walls ---------- */
  const frame = (i: number, w: number, h: number, x: number, y: number, z: number, ry: number) => {
    const t = photoTex[i], g = group(x, y, z); g.rotation.y = ry; box(w + 0.14, h + 0.14, 0.06, C.butter, 0, 0, 0, g);
    const m = new THREE.MeshBasicMaterial(t ? { map: t, color: 0xe8e8e8 } : { color: C.cobalt });
    if (t) { const im = t.image as HTMLImageElement, a = im.width / im.height, b = w / h; if (a > b) { t.repeat.x = b / a; t.offset.x = (1 - b / a) / 2; } else { t.repeat.y = a / b; t.offset.y = (1 - a / b) / 2; } }
    put(new THREE.PlaneGeometry(w, h), m, 0, 0, 0.04, g);
  };
  frame(0, 2.2, 1.5, -4.95, 2.2, -5.2, Math.PI / 2); frame(1, 1.2, 1.6, -4.95, 2.2, -8, Math.PI / 2);
  frame(2, 1.4, 1.9, 4.95, 2.3, -11.6, -Math.PI / 2); frame(3, 1.8, 1.4, -4.95, 2.3, -11.4, Math.PI / 2);
  frame(4, 2.4, 3, 0, 2.15, -30.55, 0); frame(5, 2.4, 1.7, -3.1, 2.3, -30.55, 0); frame(0, 2.4, 1.7, 3.1, 2.3, -30.55, 0);

  /* ---------- the floor ---------- */
  const TW = 7, TD = 7;
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(0.96, 0.06, 0.96), new THREE.MeshBasicMaterial(), TW * TD);
  for (let i = 0; i < TW * TD; i++) { tiles.setMatrixAt(i, m4.makeTranslation((i % TW) - 3, 0.04, -12.6 - Math.floor(i / TW))); tiles.setColorAt(i, new THREE.Color(C.cobalt)); }
  scene.add(tiles);
  const palette = [C.pink, C.butter, 0x2fc4b4, 0xf0573f, 0x5b7cff].map((h) => new THREE.Color(h)), dim = new THREE.Color(0x10206b), tint = new THREE.Color();
  const ball = put(new THREE.IcosahedronGeometry(0.55, 2), new THREE.MeshPhongMaterial({ color: 0x9fb0f0, flatShading: true, shininess: 60, specular: 0x8899dd, emissive: 0x1c2a70 }), 0, 3.15, -15.6);
  box(0.02, 0.6, 0.02, C.cream, 0, 3.9, -15.6);
  const beams = [C.pink, C.butter, 0x2fc4b4, 0xf0573f].map((col, i) => {
    const g = new THREE.ConeGeometry(0.95, 4.4, 14, 1, true); g.translate(0, -2.2, 0);
    return put(g, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.17, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), -3 + i * 2, 4.15, -15 - (i % 2) * 1.6);
  });
  const skins = [0x8a5232, 0xb0734a, 0x6f4128, 0xc68a5e];
  const dancers = ([[-2.3, -14.6, C.pink], [-1.15, -16.7, C.butter], [1.3, -17.2, C.teal], [2.4, -15, C.tomato], [2.9, -17.6, C.cream], [-3, -17.8, C.cobalt]] as const).map(([x, z, col], i) => {
    const g = group(x, 0.07, z);
    for (const s of [-1, 1]) cyl(0.075, 0.07, 0.72, 0x1d2a5c, s * 0.11, 0.36, 0, 6, g);
    put(new THREE.CylinderGeometry(0.17, 0.25, 0.68, 8), mat(col), 0, 1.02, 0, g); put(new THREE.IcosahedronGeometry(0.17, 1), mat(skins[i % 4]), 0, 1.56, 0, g);
    const hair = put(new THREE.IcosahedronGeometry(0.185, 1), mat(0x20130d), 0, 1.62, -0.05, g); hair.scale.set(1, 0.85, 0.95);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 0.2, 1.28, 0); g.add(a); const c = cyl(0.05, 0.045, 0.56, skins[i % 4], 0, 0.27, 0, 6, a); c.position.y = 0.27; return a; });
    return { g, arms, i };
  });
  // Band corner.
  box(2.6, 0.28, 1.7, 0x5b3318, 3.4, 0.14, -20); box(0.6, 1.2, 0.5, C.ink, 4.4, 0.88, -20.2); for (const y of [0.65, 1.12]) { const s = cyl(0.17, 0.17, 0.04, 0x8d96b8, 4.4, y, -19.93, 12); s.rotation.x = Math.PI / 2; }
  cyl(0.015, 0.015, 1.3, 0xcfd6e6, 3, 0.93, -19.6, 6); put(new THREE.SphereGeometry(0.06, 8, 6), mat(C.ink), 3, 1.62, -19.6);

  /* ---------- the dining room and your table ---------- */
  const woodMat = textured(woodTex, C.wood);
  const chair = (x: number, z: number, ry: number, col: number) => { const g = group(x, 0, z); g.rotation.y = ry; box(0.5, 0.08, 0.5, col, 0, 0.46, 0, g); box(0.5, 0.52, 0.07, col, 0, 0.78, -0.23, g); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.05, 0.44, 0.05, C.cream, a * 0.2, 0.22, b * 0.2, g); };
  const lamps: THREE.Mesh[] = [];
  const lamp = (x: number, z: number, y = 2.85) => { box(0.02, 4.2 - y, 0.02, C.ink, x, (4.2 + y) / 2, z); put(new THREE.ConeGeometry(0.3, 0.28, 10, 1, true), new THREE.MeshLambertMaterial({ color: C.tomato, side: THREE.DoubleSide, flatShading: true }), x, y, z); lamps.push(put(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), x, y - 0.12, z)); };
  const setTableFor = (x: number, z: number) => {
    box(1.5, 0.08, 1, woodMat, x, 0.74, z); box(0.12, 0.7, 0.12, C.ink, x, 0.36, z); box(0.8, 0.05, 0.5, C.ink, x, 0.03, z);
    chair(x - 0.4, z - 0.8, 0, C.teal); chair(x + 0.4, z - 0.8, 0, C.pink); chair(x - 0.4, z + 0.8, Math.PI, C.pink); chair(x + 0.4, z + 0.8, Math.PI, C.teal);
    cyl(0.06, 0.05, 0.16, C.cream, x, 0.86, z, 8); put(new THREE.IcosahedronGeometry(0.1, 0), mat(C.pink), x, 1, z);
  };
  setTableFor(-3.3, -22.8); setTableFor(3.3, -22.8); setTableFor(-3.3, -27); setTableFor(3.3, -27);
  for (const [x, z] of [[-3.3, -22.8], [3.3, -22.8], [-3.3, -27], [3.3, -27], [-2.6, -4.6], [2.6, -4.6]]) lamp(x, z);
  const TX = 0, TZ = -24.95, TY = 0.8;
  box(2.7, 0.1, 1.9, woodMat, TX, TY - 0.05, TZ); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.1, 0.72, 0.1, 0x5b3318, a * 1.2, 0.36, TZ + b * 0.82);
  chair(-0.6, TZ - 1.35, 0, 0x4a2814); chair(0.6, TZ - 1.35, 0, 0x4a2814);
  const label = document.createElement("canvas"); label.width = 1024; label.height = 200;
  const labelTex = new THREE.CanvasTexture(label); labelTex.colorSpace = THREE.SRGBColorSpace; labelTex.anisotropy = 8;
  const tag = put(new THREE.PlaneGeometry(1.15, 0.225), new THREE.MeshBasicMaterial({ map: labelTex, transparent: true }), TX, TY + 0.006, TZ); tag.rotation.x = -Math.PI / 2;
  const setTable = (n: string) => { if (!n) { label.getContext("2d")!.clearRect(0, 0, 1024, 200); labelTex.needsUpdate = true; return; } const c = label.getContext("2d")!; c.clearRect(0, 0, 1024, 200); c.font = font(150); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "rgba(255,214,150,.55)"; c.fillText(`Table ${n}`, 512, 105); c.fillStyle = "#2a1208"; c.fillText(`Table ${n}`, 512, 100); labelTex.needsUpdate = true; };
  setTable(opts.table);
  const shadowTex = canvasTexture(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 30, 64, 64, 64); g.addColorStop(0, "rgba(20,8,2,.6)"); g.addColorStop(1, "rgba(20,8,2,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const plates = plateTex.map((t, i) => {
    const g = new THREE.Group(); scene.add(g);
    put(new THREE.CylinderGeometry(0.27, 0.19, 0.045, 32), new THREE.MeshLambertMaterial({ color: 0xfffaf0 }), 0, 0.022, 0, g);
    const rim = put(new THREE.TorusGeometry(0.262, 0.012, 6, 40), new THREE.MeshLambertMaterial({ color: C.cobalt }), 0, 0.046, 0, g); rim.rotation.x = Math.PI / 2;
    const food = put(new THREE.CircleGeometry(0.235, 40), new THREE.MeshBasicMaterial(t ? { map: t } : { color: C.butter }), 0, 0.05, 0, g); food.rotation.x = -Math.PI / 2;
    const sh = put(new THREE.PlaneGeometry(0.78, 0.78), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), 0, TY + 0.004, 0); sh.rotation.x = -Math.PI / 2;
    return { g, sh, i };
  });

  /* ---------- sky, string lights, snow ---------- */
  const strings = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 5), new THREE.MeshBasicMaterial({ color: 0xffe2a0 }), 60);
  for (let i = 0; i < 60; i++) { const row = i % 3, u = (i / 3 | 0) / 19; strings.setMatrixAt(i, m4.makeTranslation(-7 + u * 14, 4.7 - Math.sin(u * Math.PI * 3 % Math.PI) * 0.5, 0.6 + row * 1.7 - (row === 1 ? 0 : 0.2))); }
  scene.add(strings); strings.position.y = 0.7;
  const pts = (n: number, f: (i: number) => [number, number, number], size: number, color: number) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(f(i), i * 3); const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(a, 3)); const p = new THREE.Points(g, new THREE.PointsMaterial({ color, size, transparent: true, fog: false, depthWrite: false })); scene.add(p); return p; };
  const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const stars = pts(260, (i) => [(rnd(i, 1) - 0.5) * 90, 6 + rnd(i, 2) * 34, -45 - rnd(i, 3) * 8], 0.22, C.cream);
  const snow = pts(320, (i) => [(rnd(i, 4) - 0.5) * 26, rnd(i, 5) * 12, 1 + rnd(i, 6) * 18], 0.075, 0xffffff);
  const snowPos = snow.geometry.attributes.position as THREE.BufferAttribute;
  const moon = put(new THREE.CircleGeometry(2.4, 40), new THREE.MeshBasicMaterial({ color: C.butter, fog: false, transparent: true }), 7, 17, -44);

  /* ---------- light ---------- */
  const hemi = new THREE.HemisphereLight(0xffffff, 0xb98a5a, 2.4); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff0cf, 2.6); sun.position.set(-7, 11, 12); scene.add(sun);
  const warm = [[1, 3.3, -5.5, 26], [0, 3.1, -24, 26], [0, 3.4, 2.4, 0]].map(([x, y, z, p]) => { const l = new THREE.PointLight(0xffc67a, p, 13, 1.6); l.position.set(x, y, z); scene.add(l); return l; });
  const party = new THREE.PointLight(C.pink, 0, 12, 1.4); party.position.set(0, 1.5, -12.6); scene.add(party);
  const skyDay = new THREE.Color(0x5b86f5), skyNight = new THREE.Color(0x0c1c66), sky = new THREE.Color();
  scene.background = sky; scene.fog = new THREE.Fog(sky, 26, 70);

  let cam = path(WIDE), tall = false;
  const look = new THREE.Vector3();
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; tall = w / h < 0.85; camera.fov = tall ? 60 : 52;
    // Short screens: slide the picture down so the captions keep clear sky and tabletop.
    if (h < 720) camera.setViewOffset(w, h, 0, -h * 0.07, w, h); else camera.clearViewOffset();
    camera.updateProjectionMatrix(); cam = path(tall ? TALL : WIDE);
    plates.forEach(({ i, g }) => { const x = tall ? (i % 2 ? 0.33 : -0.33) : (i - 1.5) * 0.63, z = tall ? (i < 2 ? -0.42 : 0.42) : i % 3 ? 0.12 : -0.12; g.userData = { x: TX + x, z: TZ + z }; });
    tag.position.z = tall ? TZ : TZ - 0.62;
  };
  resize();

  const render = (t: number, clock: number) => {
    const p = cam(t);
    // A little handheld drift, gone while you read the table.
    const drift = t > 9.6 && t < 10.6 ? 0 : 0.035;
    camera.position.set(p[0] + Math.sin(clock * 0.5) * drift, p[1] + Math.sin(clock * 0.7) * drift * 0.6, p[2]);
    camera.lookAt(look.set(p[3], p[4], p[5]));
    const open = ease((t - 0.35) / 1.6); doors[0].rotation.y = open * 1.75; doors[1].rotation.y = -open * 1.75;

    const night = ease((t - 3) / 3.6), club = ease((t - 5.3) / 1) * (1 - ease((t - 7.6) / 0.9)), home = ease((t - 10.9) / 1.2);
    sky.copy(skyDay).lerp(skyNight, night); scene.fog!.color.copy(sky); strings.visible = home > 0;
    hemi.intensity = 2.4 - night * 1.15 - club * 0.75; sun.intensity = 2.6 * (1 - night) + 0.35; warm[1].intensity = 18 + ease((t - 7.8) / 0.8) * 4; warm[2].intensity = home * 34;
    party.intensity = club * 26 + home * 14; party.color.copy(palette[Math.floor(clock * 1.2) % 5]);
    (stars.material as THREE.PointsMaterial).opacity = night; (moon.material as THREE.MeshBasicMaterial).opacity = home; moon.visible = home > 0;
    snow.visible = t < 3 || home > 0.05;
    if (snow.visible) { for (let i = 0; i < snowPos.count; i++) snowPos.setY(i, 12 - ((clock * (0.5 + rnd(i, 7) * 0.6) + rnd(i, 5) * 12) % 12)); snowPos.needsUpdate = true; }
    board.rotation.x = Math.sin(clock * 1.1) * 0.025 + Math.exp(-Math.max(0, t - 2.6) * 1.6) * Math.sin(t * 9) * 0.28;
    steam.forEach((s, i) => { const u = (clock * 0.35 + i / 3) % 1; s.position.y = 1.28 + u * 0.5; s.scale.setScalar(0.6 + u); (s.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - u); });

    if (t > 4.6) {
      const beat = Math.floor(clock * 1.6), mix = ease((clock * 1.6 - beat) * 2);
      for (let i = 0; i < TW * TD; i++) { const a = palette[Math.floor(rnd(i, beat) * 5)], b = palette[Math.floor(rnd(i, beat + 1) * 5)]; tint.copy(a).lerp(b, mix).lerp(dim, rnd(i, beat) > 0.62 ? 0.75 : 0.15); tiles.setColorAt(i, tint); }
      tiles.instanceColor!.needsUpdate = true;
      ball.rotation.y = clock * 0.6;
      beams.forEach((b, i) => { b.rotation.z = Math.sin(clock * 0.8 + i * 1.7) * 0.42; b.rotation.x = Math.cos(clock * 0.6 + i) * 0.2; (b.material as THREE.MeshBasicMaterial).opacity = 0.04 + club * 0.08; });
      dancers.forEach(({ g, arms, i }) => {
        const k = clock * 5 + i * 1.3; g.position.y = 0.07 + Math.abs(Math.sin(k)) * 0.09; g.rotation.y = Math.sin(k * 0.5) * 0.6 + i; arms[0].rotation.z = 0.5 + Math.sin(k) * 0.5; arms[1].rotation.z = -0.5 + Math.sin(k) * 0.5;
        // They step aside as you cross to your table.
        const side = Math.sign(g.position.x) || 1, base = (g.userData.x ??= g.position.x) as number; g.position.x = base + side * ease((t - 7.1) / 0.6) * 0.7;
      });
    }
    plates.forEach(({ g, sh, i }) => {
      const u = clamp((t - 8.75 - i * 0.28) / 0.55), { x, z } = g.userData as { x: number; z: number };
      g.visible = sh.visible = u > 0; g.position.set(x, TY + (1 - bounce(u)) * 1.7, z); g.rotation.set((1 - u) * 0.7 * (i % 2 ? 1 : -1), (1 - ease(u)) * 3 + (i - 1) * 0.35, 0);
      sh.position.x = x; sh.position.z = z; (sh.material as THREE.MeshBasicMaterial).opacity = bounce(u);
    });
    renderer.render(scene, camera);
  };
  render(0, 0);

  const dispose = () => {
    scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); const l = Array.isArray(m.material) ? m.material : m.material ? [m.material] : []; l.forEach((x) => { (x as THREE.MeshBasicMaterial).map?.dispose(); x.dispose(); }); });
    renderer.dispose();
  };
  return { render, resize, setTable, dispose };
}
