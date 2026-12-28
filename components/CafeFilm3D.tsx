'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { inr, type Dish } from '@/data/menu';

/*
 * CafeFilm3D — a real-time low-poly 3D cafe diorama (all geometry built from
 * primitives in this file; no external models). Scroll scrubs a camera dolly:
 * street -> through the opening door -> counter glide -> dance floor ->
 * seated at a set table -> pull back to the lit night exterior.
 * Real Uncover photos appear only as textures on frames/menu boards inside.
 */

type Plate = { name: string; price: number; image: string; dish: Dish };
type Props = { plates: Plate[]; onAdd: (dish: Dish, el: HTMLElement) => void };

const CHAPTERS = [
  { eyebrow: 'Chapter 1 · The street · Sector 12, Dwarka', title: <>Cafe<br /><em>Uncover</em></>, copy: 'Scroll — walk up the street and push the door open.' },
  { eyebrow: 'Chapter 2 · Reception & counter', title: <>The menu<br /><em>hangs here.</em></>, copy: 'Bakery glow, coffee steam, and three kitchens deciding your evening.' },
  { eyebrow: 'Chapter 3 · The floor', title: <>Dance floor.<br /><em>Night vibes.</em></>, copy: 'Lower light, fuller room, live music finding its first chorus.' },
  { eyebrow: 'Chapter 4 · Sit down', title: <>Your table.<br /><em>Sit.</em></>, copy: 'You are seated. Tap Add and watch plates land on your table.' },
  { eyebrow: 'Chapter 5 · Night pull-back · you’re in', title: <>Dwarka,<br /><em>uncovered.</em></>, copy: 'Three doors, one road. Pick your branch, then order across kitchens.' },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp01((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* camera keyframes: t = scroll progress, p = position, l = lookAt target */
const KEYS: { t: number; p: [number, number, number]; l: [number, number, number] }[] = [
  { t: 0.0, p: [0, 2.5, 17.5], l: [0, 2.4, 0] },
  { t: 0.12, p: [0, 2.15, 11.0], l: [0, 2.0, 0] },
  { t: 0.22, p: [0, 1.95, 6.0], l: [0, 1.8, -3] },
  { t: 0.32, p: [0, 1.85, 1.2], l: [-1.0, 1.6, -7] },
  { t: 0.42, p: [0.6, 1.9, -2.8], l: [-4.8, 1.5, -8.0] },
  { t: 0.52, p: [1.6, 2.0, -6.4], l: [-4.9, 1.35, -10.2] },
  { t: 0.63, p: [1.6, 2.2, -9.2], l: [-3.2, 1.6, -15.4] },
  { t: 0.73, p: [2.0, 1.8, -12.3], l: [1.4, 1.0, -14.9] },
  { t: 0.82, p: [1.4, 1.65, -12.7], l: [1.4, 0.8, -15.0] },
  { t: 0.88, p: [1.0, 2.0, -11.0], l: [0, 1.8, -15.0] },
  { t: 0.94, p: [0, 2.25, -2.0], l: [0, 2.3, 7] },
  { t: 1.0, p: [0, 2.45, 20.0], l: [0, 2.6, 0] },
];

function sampleKeys(progress: number, portrait: boolean) {
  let i = 0;
  while (i < KEYS.length - 2 && progress > KEYS[i + 1].t) i++;
  const a = KEYS[i]; const b = KEYS[i + 1];
  const t = smooth(a.t, b.t, progress);
  const adj = (v: [number, number, number], isPos: boolean): [number, number, number] => {
    if (!portrait) return v;
    const zBoost = isPos && v[2] > 8 ? 2.0 : 0;
    return [v[0], v[1], v[2] + zBoost];
  };
  const pa = adj(a.p, true); const pb = adj(b.p, true);
  const la = adj(a.l, false); const lb = adj(b.l, false);
  return {
    pos: new THREE.Vector3(lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t), lerp(pa[2], pb[2], t)),
    look: new THREE.Vector3(lerp(la[0], lb[0], t), lerp(la[1], lb[1], t), lerp(la[2], lb[2], t)),
  };
}

export default function CafeFilm3D({ plates, onAdd }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRef = useRef<HTMLElement>(null);
  const platesRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLSpanElement>(null);
  const [chapter, setChapter] = useState(0);
  const [mode, setMode] = useState<'3d' | 'reduced' | 'fallback'>('3d');

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode('reduced'); return; }
    const canvas = canvasRef.current; const section = sectionRef.current;
    if (!canvas || !section) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: window.innerWidth >= 760, powerPreference: 'high-performance' });
    } catch { setMode('fallback'); return; }

    const isSmall = window.innerWidth < 760;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmall ? 1.35 : 1.75));
    renderer.shadowMap.enabled = !isSmall;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;

    const scene = new THREE.Scene();
    const skyDay = new THREE.Color('#8fc3ec'); const skyDusk = new THREE.Color('#f2b27d');
    const skyNight = new THREE.Color('#0a1a4d');
    scene.background = skyDay.clone();
    scene.fog = new THREE.Fog(skyDay.clone(), 26, 60);

    const camera = new THREE.PerspectiveCamera(56, 1, 0.1, 120);
    const hemi = new THREE.HemisphereLight('#cfe6ff', '#7c5a38', 0.95); scene.add(hemi);
    const sun = new THREE.DirectionalLight('#fff1d6', 2.0);
    sun.position.set(10, 16, 14); sun.castShadow = !isSmall;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
    scene.add(sun);
    const warm = new THREE.PointLight('#ffb45e', 55, 26, 1.8); warm.position.set(0, 4.4, -9); scene.add(warm);
    const warm2 = new THREE.PointLight('#ffd9a0', 30, 18, 1.8); warm2.position.set(1.4, 3.4, -14.5); scene.add(warm2);
    const pinkLight = new THREE.PointLight('#ff5f9e', 0, 15, 1.8); pinkLight.position.set(-3, 3.8, -15); scene.add(pinkLight);
    const tealLight = new THREE.PointLight('#2fd4c4', 0, 15, 1.8); tealLight.position.set(3.5, 3.6, -15.5); scene.add(tealLight);

    /* ---------- material / geometry helpers ---------- */
    const mat = (color: string, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.02, ...opts });
    const M = {
      brick: mat('#9c4a32'), brickDark: mat('#7e3826'), cream: mat('#fff1d8'), creamWall: mat('#f3e3c2'),
      cobalt: mat('#173a9e'), navy: mat('#0e2568'), butter: mat('#f6d743'), red: mat('#e23b2e'),
      teal: mat('#1f8a7a'), pink: mat('#f2a7bb'), pinkDeep: mat('#e56b93'), wood: mat('#8a5a30'),
      woodDark: mat('#5b3a1e'), woodLight: mat('#b57f47'), leaf: mat('#3e7d3a'), leafLight: mat('#5da24e'),
      trunk: mat('#6b4630'), white: mat('#ffffff'), black: mat('#22242c'), grey: mat('#8d939e'),
      road: mat('#3c4356'), pavement: mat('#b9b0a0'), terra: mat('#c96f4a'),
      glass: new THREE.MeshStandardMaterial({ color: '#bfe6f2', transparent: true, opacity: 0.32, roughness: 0.12, metalness: 0.1 }),
      windowGlow: new THREE.MeshStandardMaterial({ color: '#ffd98c', emissive: '#ffb45e', emissiveIntensity: 0.55, roughness: 0.4 }),
      bulb: new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffc46b', emissiveIntensity: 2.2 }),
    };
    const box = (w: number, h: number, d: number, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z); mesh.castShadow = !isSmall; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    };
    const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene, seg = 18) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
      mesh.position.set(x, y, z); mesh.castShadow = !isSmall; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    };
    const sph = (r: number, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m);
      mesh.position.set(x, y, z); mesh.castShadow = !isSmall; mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    };
    const plane = (w: number, h: number, m: THREE.Material, x = 0, y = 0, z = 0, parent: THREE.Object3D = scene) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      mesh.position.set(x, y, z); mesh.receiveShadow = true;
      parent.add(mesh); return mesh;
    };

    const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); if (g) draw(g);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      return tex;
    };
    const photoTex = (src: string) => {
      const tex = new THREE.TextureLoader().load(src, undefined, undefined, () => {
        new THREE.TextureLoader().load('https://cafe-uncover-3d.vercel.app' + src, (t) => {
          tex.image = t.image; tex.needsUpdate = true;
        });
      });
      tex.colorSpace = THREE.SRGBColorSpace; return tex;
    };

    /* ---------- street ---------- */
    const street = plane(46, 30, M.pavement, 0, -0.02, 13); street.rotation.x = -Math.PI / 2;
    const road = plane(46, 9, M.road, 0, 0.0, 17.5); road.rotation.x = -Math.PI / 2;
    for (let i = -5; i <= 5; i++) box(1.7, 0.02, 0.28, M.cream, i * 3.4, 0.02, 17.5);
    box(17, 0.16, 4.6, mat('#cfc4ae'), 0, 0.06, 2.6); // pavement slab before the cafe
    const lampMats: THREE.MeshStandardMaterial[] = [];
    const lamp = (x: number, z: number) => {
      cyl(0.06, 0.08, 3.6, M.black, x, 1.8, z);
      const lm = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffc46b', emissiveIntensity: 0.25 });
      lampMats.push(lm); sph(0.24, lm, x, 3.75, z);
    };
    lamp(-7.6, 6.5); lamp(7.6, 6.5); lamp(-7.6, 13); lamp(7.6, 13);

    const trees: THREE.Group[] = [];
    const tree = (x: number, z: number, s = 1, pink = false) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); scene.add(g);
      cyl(0.14, 0.22, 2.4, M.trunk, 0, 1.2, 0, g);
      sph(1.35, pink ? M.pink : M.leaf, 0, 3.3, 0, g);
      sph(0.95, pink ? M.pinkDeep : M.leafLight, -0.85, 2.7, 0.25, g);
      sph(0.9, M.leaf, 0.85, 2.85, -0.2, g);
      if (pink) for (let i = 0; i < 7; i++) sph(0.16, M.cream, Math.sin(i * 2.4) * 1.15, 3 + Math.cos(i * 1.7) * 0.75, Math.cos(i * 2.4) * 1.0, g);
      trees.push(g); return g;
    };
    tree(-6.4, 4.6, 1.05); tree(6.4, 4.6, 1.0, true); tree(-8.6, 10.5, 1.25); tree(8.8, 10.8, 1.15);
    tree(-5.2, 14.5, 0.9, true); tree(5.4, 14.8, 0.95);

    /* ---------- building shell ---------- */
    box(5.9, 5.6, 0.4, M.brick, -4.15, 2.8, 0);           // front left
    box(5.9, 5.6, 0.4, M.brick, 4.15, 2.8, 0);            // front right
    box(2.6, 2.2, 0.4, M.brick, 0, 4.5, 0);               // lintel over door
    box(0.4, 5.6, 18.4, M.brickDark, -7.1, 2.8, -9.2);    // side walls
    box(0.4, 5.6, 18.4, M.brickDark, 7.1, 2.8, -9.2);
    box(14.6, 5.6, 0.4, M.brickDark, 0, 2.8, -18.4);      // back wall
    box(14.6, 0.35, 18.8, M.woodDark, 0, 5.75, -9.2);     // ceiling
    const roofL = box(8.4, 0.22, 19.6, M.terra, -3.55, 6.55, -9.2); roofL.rotation.z = 0.42;
    const roofR = box(8.4, 0.22, 19.6, M.terra, 3.55, 6.55, -9.2); roofR.rotation.z = -0.42;
    for (let i = 0; i < 6; i++) box(14.2, 0.24, 0.3, M.woodDark, 0, 5.45, -2 - i * 3.1); // beams

    /* interior floor with procedural planks */
    const floorTex = canvasTex(512, 512, (g) => {
      g.fillStyle = '#96683a'; g.fillRect(0, 0, 512, 512);
      for (let y = 0; y < 8; y++) {
        g.fillStyle = y % 2 ? '#a1713f' : '#8a5c31'; g.fillRect(0, y * 64, 512, 62);
        g.fillStyle = 'rgba(60,36,16,.55)'; g.fillRect(0, y * 64 + 62, 512, 2);
        for (let x = 0; x < 4; x++) g.fillRect(((x * 173 + y * 61) % 512), y * 64, 2, 62);
      }
    });
    floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(3, 4);
    const floor = plane(14.2, 18.4, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 }), 0, 0.01, -9.2);
    floor.rotation.x = -Math.PI / 2;

    /* sign */
    const signTex = canvasTex(1024, 190, (g) => {
      g.fillStyle = '#173a9e'; g.fillRect(0, 0, 1024, 190);
      g.strokeStyle = '#f6d743'; g.lineWidth = 6; g.strokeRect(14, 14, 996, 162);
      g.fillStyle = '#f6d743'; g.textAlign = 'center';
      g.font = 'italic 900 104px Georgia, serif'; g.fillText('uncover', 512, 118);
      g.fillStyle = '#fff6df'; g.font = '700 34px Arial'; g.fillText('C A F E   ·   D W A R K A', 512, 164);
    });
    const signMat = new THREE.MeshStandardMaterial({ map: signTex, emissive: '#ffffff', emissiveMap: signTex, emissiveIntensity: 0.22, roughness: 0.5 });
    box(7.6, 1.45, 0.22, M.navy, 0, 4.72, 0.32);
    plane(7.4, 1.32, signMat, 0, 4.72, 0.45);

    /* windows + awnings + flower boxes */
    const windowUnit = (x: number) => {
      box(3.3, 2.5, 0.14, M.woodDark, x, 2.15, 0.22);
      plane(3.0, 2.2, M.windowGlow, x, 2.15, 0.31);
      box(0.09, 2.2, 0.06, M.woodDark, x, 2.15, 0.34);
      box(3.0, 0.09, 0.06, M.woodDark, x, 2.15, 0.34);
      for (let i = 0; i < 7; i++) {
        const stripe = box(0.52, 0.08, 1.25, i % 2 ? M.cream : M.red, x - 1.56 + i * 0.52, 3.62, 0.72);
        stripe.rotation.x = 0.5;
      }
      box(3.3, 0.34, 0.5, M.wood, x, 0.78, 0.45);
      for (let i = 0; i < 9; i++) sph(0.17, i % 3 ? M.pinkDeep : M.leafLight, x - 1.45 + i * 0.36, 1.05, 0.48);
    };
    windowUnit(-4.15); windowUnit(4.15);

    /* doors on hinges */
    const makeDoor = (side: 1 | -1) => {
      const hinge = new THREE.Group(); hinge.position.set(side * 1.18, 0, 0.05); scene.add(hinge);
      const panel = box(1.14, 3.35, 0.1, M.cobalt, -side * 0.57, 1.68, 0, hinge);
      panel.castShadow = true;
      const glass = plane(0.82, 2.0, M.glass, -side * 0.57, 2.05, 0.07, hinge);
      glass.material = M.windowGlow;
      sph(0.07, M.butter, -side * 1.02, 1.55, 0.12, hinge);
      box(1.14, 0.5, 0.12, M.butter, -side * 0.57, 0.42, 0.02, hinge);
      return hinge;
    };
    const doorL = makeDoor(-1); const doorR = makeDoor(1);
    box(2.9, 0.18, 1.1, M.woodDark, 0, 0.09, 0.75); // threshold step

    /* ---------- interior: counter, reception, shelves ---------- */
    const counter = new THREE.Group(); scene.add(counter);
    box(1.5, 1.12, 5.4, M.woodDark, -5.35, 0.56, -8.3, counter);
    box(1.75, 0.12, 5.7, M.cream, -5.3, 1.18, -8.3, counter);
    box(1.25, 0.85, 3.4, M.glass, -5.15, 1.68, -8.9, counter); // display case
    box(1.35, 0.08, 3.5, M.butter, -5.15, 2.14, -8.9, counter);
    const pastryCols = ['#f6d743', '#e56b93', '#c96f4a', '#fff1d8', '#7a4a21', '#e23b2e'];
    for (let shelf = 0; shelf < 2; shelf++)
      for (let i = 0; i < 8; i++) {
        const px = -5.15 + (i % 2 ? 0.3 : -0.3); const pz = -10.3 + Math.floor(i / 2) * 0.85 + shelf * 0.2;
        cyl(0.17, 0.19, 0.1, M.white, px, 1.34 + shelf * 0.42, pz, counter, 14);
        sph(0.14, mat(pastryCols[(i + shelf * 3) % pastryCols.length]), px, 1.46 + shelf * 0.42, pz, counter);
      }
    /* espresso machine + cups on counter */
    box(0.9, 0.72, 1.1, M.grey, -5.5, 1.6, -5.9, counter);
    box(0.7, 0.3, 0.8, M.black, -5.45, 1.42, -5.9, counter);
    for (let i = 0; i < 4; i++) cyl(0.09, 0.07, 0.14, i % 2 ? M.pink : M.white, -4.85, 1.31, -6.6 - i * 0.42, counter, 12);
    /* wall shelves with jars */
    for (let s = 0; s < 3; s++) {
      box(0.34, 0.08, 5.2, M.wood, -6.75, 2.5 + s * 0.85, -8.3);
      for (let i = 0; i < 7; i++)
        cyl(0.13, 0.13, 0.42, mat(pastryCols[(i + s) % pastryCols.length]), -6.75, 2.76 + s * 0.85, -10.5 + i * 0.72, scene, 10);
    }
    /* hanging menu boards above counter (photo texture + text board) */
    const menuTex = canvasTex(512, 640, (g) => {
      g.fillStyle = '#14265c'; g.fillRect(0, 0, 512, 640);
      g.fillStyle = '#f6d743'; g.textAlign = 'center'; g.font = 'italic 900 64px Georgia,serif';
      g.fillText('menu', 256, 92);
      g.fillStyle = '#fff6df'; g.font = '700 34px Arial'; g.textAlign = 'left';
      ['Cold coffee   329', 'Margherita    709', 'Mac n cheese  539', 'Crispy corn   666', 'Brownie shake 449', 'Butter chicken 869'].forEach((line, i) => g.fillText(line, 56, 190 + i * 72));
    });
    const board1 = plane(1.7, 2.1, new THREE.MeshStandardMaterial({ map: menuTex, roughness: 0.6 }), -6.82, 3.6, -6.2);
    board1.rotation.y = Math.PI / 2;
    const board2 = plane(1.7, 2.1, new THREE.MeshStandardMaterial({ map: photoTex('/assets/hero-interior.jpg'), roughness: 0.6 }), -6.82, 3.6, -10.4);
    board2.rotation.y = Math.PI / 2;

    /* reception desk */
    box(2.3, 1.1, 0.9, M.cobalt, 4.9, 0.55, -3.6);
    box(2.5, 0.12, 1.05, M.butter, 4.9, 1.16, -3.6);
    const recTex = canvasTex(512, 128, (g) => {
      g.fillStyle = '#f6d743'; g.fillRect(0, 0, 512, 128);
      g.fillStyle = '#14265c'; g.textAlign = 'center'; g.font = 'italic 900 62px Georgia,serif';
      g.fillText('reception', 256, 84);
    });
    plane(1.9, 0.48, new THREE.MeshStandardMaterial({ map: recTex }), 4.9, 0.72, -3.13);

    /* pendant lights */
    const pendants: THREE.Group[] = [];
    const pendant = (x: number, z: number, drop = 1.5) => {
      const g = new THREE.Group(); g.position.set(x, 5.55, z); scene.add(g);
      cyl(0.025, 0.025, drop, M.black, 0, -drop / 2, 0, g, 6);
      const shade = cyl(0.09, 0.34, 0.34, M.red, 0, -drop - 0.12, 0, g, 16);
      shade.material = M.cobalt;
      sph(0.11, M.bulb, 0, -drop - 0.32, 0, g);
      pendants.push(g);
    };
    pendant(-4.6, -6.4); pendant(-4.6, -8.6); pendant(-4.6, -10.6);
    pendant(0.4, -5.5); pendant(2.8, -8.5); pendant(1.4, -14.8, 1.9); pendant(-3, -15, 1.7); pendant(4.6, -12.5);

    /* plants */
    const plant = (x: number, z: number, s = 1, pink = false) => {
      cyl(0.3 * s, 0.38 * s, 0.55 * s, M.terra, x, 0.28 * s, z);
      sph(0.55 * s, pink ? M.pink : M.leaf, x, 1.05 * s, z);
      sph(0.4 * s, M.leafLight, x + 0.35 * s, 0.82 * s, z + 0.15 * s);
      sph(0.38 * s, pink ? M.pinkDeep : M.leaf, x - 0.36 * s, 0.86 * s, z - 0.1 * s);
    };
    plant(-2.2, 1.6, 1.15, true); plant(2.2, 1.6, 1.15); plant(-6.2, -2.2, 1.2); plant(6.2, -2.0, 1.1, true);
    plant(6.3, -7.5); plant(-6.3, -12.6, 1.15, true); plant(6.3, -16.8, 1.2); plant(-6.4, -17.2);

    /* ---------- tables, chairs, people ---------- */
    const chair = (x: number, z: number, ry: number, parent: THREE.Object3D = scene) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
      box(0.52, 0.09, 0.5, M.woodLight, 0, 0.48, 0, g);
      box(0.52, 0.62, 0.08, M.wood, 0, 0.86, -0.24, g);
      [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].forEach(([lx, lz]) => cyl(0.03, 0.03, 0.48, M.woodDark, lx, 0.24, lz, g, 8));
      return g;
    };
    const plateSet = (g: THREE.Group, x: number, z: number, food: string) => {
      cyl(0.3, 0.24, 0.045, M.white, x, 0.8, z, g, 20);
      cyl(0.23, 0.23, 0.05, mat(food), x, 0.845, z, g, 20);
      sph(0.055, M.red, x + 0.1, 0.89, z + 0.06, g); sph(0.05, M.leafLight, x - 0.11, 0.89, z - 0.05, g);
    };
    const cupSet = (g: THREE.Group, x: number, z: number) => {
      cyl(0.16, 0.13, 0.03, M.white, x, 0.79, z, g, 16);
      cyl(0.105, 0.085, 0.16, M.pink, x, 0.885, z, g, 16);
      cyl(0.09, 0.09, 0.02, mat('#6b3f22'), x, 0.955, z, g, 16);
      const handle = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16), M.pink);
      handle.position.set(x + 0.13, 0.89, z); g.add(handle);
    };
    const tableSet = (x: number, z: number, hero = false) => {
      const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
      cyl(hero ? 1.05 : 0.78, hero ? 1.05 : 0.78, 0.09, hero ? M.woodLight : M.cream, 0, 0.74, 0, g, 26);
      cyl(0.09, 0.13, 0.72, M.woodDark, 0, 0.37, 0, g, 12);
      cyl(0.42, 0.46, 0.06, M.woodDark, 0, 0.03, 0, g, 18);
      if (!hero) chair(x, z + 1.15, Math.PI); else chair(x, z - 1.5, 0);
      chair(x - (hero ? 1.45 : 1.15), z, Math.PI / 2);
      chair(x + (hero ? 1.45 : 1.15), z, -Math.PI / 2);
      if (hero) {
        plateSet(g, -0.42, 0.28, '#e8a13c'); plateSet(g, 0.45, -0.3, '#c94f36'); plateSet(g, 0.08, 0.52, '#7fae4c');
        cupSet(g, -0.62, -0.42); cupSet(g, 0.66, 0.38);
        const book = box(0.42, 0.07, 0.58, M.cobalt, -0.15, 0.82, -0.55, g); book.rotation.y = 0.5;
        box(0.38, 0.03, 0.54, M.cream, -0.15, 0.865, -0.55, g).rotation.y = 0.5;
        cyl(0.09, 0.12, 0.3, M.teal, 0.32, 0.94, 0.05, g, 12);
        sph(0.17, M.pinkDeep, 0.32, 1.22, 0.05, g); sph(0.13, M.pink, 0.46, 1.14, 0.14, g);
      } else {
        plateSet(g, -0.25, 0.15, '#e8a13c'); cupSet(g, 0.35, -0.2);
      }
      return g;
    };
    tableSet(3.9, -8.6); tableSet(4.1, -12.2); tableSet(-2.4, -12.4); tableSet(5.6, -15.6);
    const heroTable = tableSet(1.4, -14.9, true);

    const person = (x: number, z: number, shirt: string, seated = false, ry = 0) => {
      const g = new THREE.Group(); g.position.set(x, seated ? 0.52 : 0, z); g.rotation.y = ry; scene.add(g);
      sph(0.21, mat('#c98d64'), 0, seated ? 0.98 : 1.52, 0, g);
      sph(0.215, mat('#2b2118'), 0, (seated ? 1.04 : 1.58), -0.03, g).scale.y = 0.72;
      cyl(0.2, 0.26, seated ? 0.62 : 0.78, mat(shirt), 0, seated ? 0.55 : 1.0, 0, g, 14);
      if (!seated) {
        cyl(0.09, 0.1, 0.66, mat('#2e3a5c'), -0.13, 0.33, 0, g, 10);
        cyl(0.09, 0.1, 0.66, mat('#2e3a5c'), 0.13, 0.33, 0, g, 10);
      }
      const armL = cyl(0.06, 0.055, 0.58, mat(shirt), -0.32, seated ? 0.62 : 1.05, 0.06, g, 8); armL.rotation.z = 0.5;
      const armR = cyl(0.06, 0.055, 0.58, mat(shirt), 0.32, seated ? 0.62 : 1.05, 0.06, g, 8); armR.rotation.z = -0.5;
      return g;
    };
    person(-6.15, -7.4, '#173a9e', false, Math.PI / 2);       // barista
    person(3.9, -7.45, '#e23b2e', true, Math.PI);             // seated guest
    person(5.05, -12.2, '#1f8a7a', true, -Math.PI / 2);
    person(-3.4, -14.6, '#f6d743', false, 0.6);               // dance floor
    person(-2.2, -15.8, '#e56b93', false, -0.8);

    /* ---------- dance floor / mural / frames ---------- */
    const danceTex = canvasTex(256, 256, (g) => {
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        g.fillStyle = (x + y) % 2 ? '#173a9e' : '#fff1d8'; g.fillRect(x * 64, y * 64, 64, 64);
      }
    });
    danceTex.wrapS = danceTex.wrapT = THREE.RepeatWrapping; danceTex.repeat.set(2, 2);
    const dance = plane(4.6, 4.2, new THREE.MeshStandardMaterial({ map: danceTex, roughness: 0.5 }), -3.2, 0.03, -15.2);
    dance.rotation.x = -Math.PI / 2;
    const disco = sph(0.42, new THREE.MeshStandardMaterial({ color: '#d9e6ff', metalness: 0.85, roughness: 0.22, emissive: '#8fb7ff', emissiveIntensity: 0.25 }), -3.2, 4.35, -15.2);
    cyl(0.02, 0.02, 0.9, M.black, -3.2, 5.1, -15.2, scene, 6);
    const mural = plane(4.6, 2.55, new THREE.MeshStandardMaterial({ map: photoTex('/assets/floral.jpg'), roughness: 0.7 }), 1.6, 3.1, -18.15);
    box(4.85, 2.8, 0.1, M.butter, 1.6, 3.1, -18.22);
    const neonTex = canvasTex(768, 170, (g) => {
      g.fillStyle = '#0e2568'; g.fillRect(0, 0, 768, 170);
      g.fillStyle = '#ff8fb8'; g.textAlign = 'center'; g.font = 'italic 900 92px Georgia,serif';
      g.shadowColor = '#ff5f9e'; g.shadowBlur = 26; g.fillText('live music', 384, 116);
    });
    const neonMat = new THREE.MeshStandardMaterial({ map: neonTex, emissive: '#ffffff', emissiveMap: neonTex, emissiveIntensity: 0.55 });
    plane(3.6, 0.8, neonMat, -3.2, 4.15, -18.12);
    const frame = (src: string, x: number, y: number, z: number, ry: number) => {
      const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
      box(1.75, 2.15, 0.09, M.butter, 0, 0, 0, g);
      plane(1.55, 1.95, new THREE.MeshStandardMaterial({ map: photoTex(src), roughness: 0.65 }), 0, 0, 0.06, g);
    };
    frame('/assets/food-spread.jpg', 6.82, 3.2, -9.5, -Math.PI / 2);
    frame('/assets/patio.jpg', 6.82, 3.2, -13.5, -Math.PI / 2);
    frame('/assets/chef.jpg', -6.82, 3.3, -14.5, Math.PI / 2);

    const wallL = plane(18.2, 5.6, M.creamWall, -6.88, 2.8, -9.2); wallL.rotation.y = Math.PI / 2;
    const wallR = plane(18.2, 5.6, M.creamWall, 6.88, 2.8, -9.2); wallR.rotation.y = -Math.PI / 2;
    plane(14.2, 5.6, mat('#e8d3ae'), 0, 2.8, -18.16);
    /* string lights across the room */
    const stringBulbs: THREE.Mesh[] = [];
    for (let row = 0; row < 3; row++) {
      const z = -5.5 - row * 4.6;
      for (let i = 0; i <= 14; i++) {
        const x = -6.2 + i * 0.885;
        const y = 4.85 - Math.sin((i / 14) * Math.PI) * 0.55;
        stringBulbs.push(sph(0.055, M.bulb, x, y, z));
      }
    }
    /* floating dust motes */
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * 12;
      motePos[i * 3 + 1] = 0.5 + Math.random() * 4.4;
      motePos[i * 3 + 2] = -Math.random() * 17;
    }
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ color: '#ffe9b0', size: 0.045, transparent: true, opacity: 0.75 }));
    scene.add(motes);

    /* ---------- scroll + render loop ---------- */
    let target = 0; let progress = 0; let visible = true; let raf = 0;
    let portrait = false; let lastChapter = -1;
    const lookCur = new THREE.Vector3(0, 2.4, 0);
    const clock = new THREE.Clock();

    const resize = () => {
      const w = section.clientWidth; const h = window.innerHeight;
      portrait = w / h < 0.82;
      camera.aspect = w / h;
      camera.fov = portrait ? 68 : 56;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();
    window.addEventListener('resize', resize);

    gsap.registerPlugin(ScrollTrigger);
    const pinTrigger = ScrollTrigger.create({
      trigger: section, start: 'top top', end: '+=580%', pin: true, anticipatePin: 1,
      onUpdate: (self) => { target = self.progress; },
    });
    target = pinTrigger.progress; progress = target;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { threshold: 0.01 });
    io.observe(section);

    const skyTmp = new THREE.Color();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(clock.getDelta(), 0.1); const t = clock.elapsedTime;
      progress += (target - progress) * (1 - Math.exp(-dt * 5.2));
      if (Math.abs(target - progress) < 0.0004) progress = target;
      const p = progress;

      const { pos, look } = sampleKeys(p, portrait);
      pos.y += Math.sin(t * 1.6) * 0.035; // gentle handheld breathing
      camera.position.copy(pos);
      lookCur.lerp(look, 1 - Math.exp(-dt * 7));
      camera.lookAt(lookCur);

      const doorOpen = smooth(0.17, 0.31, p);
      doorL.rotation.y = doorOpen * 1.92;
      doorR.rotation.y = -doorOpen * 1.92;

      const night = smooth(0.84, 0.985, p);
      const dusk = smooth(0.55, 0.85, p) * (1 - night);
      skyTmp.copy(skyDay).lerp(skyDusk, dusk * 0.75).lerp(skyNight, night);
      (scene.background as THREE.Color).copy(skyTmp);
      (scene.fog as THREE.Fog).color.copy(skyTmp);
      hemi.intensity = lerp(0.95, 0.34, night);
      sun.intensity = lerp(2.0, 0.25, night);
      warm.intensity = lerp(42, 68, Math.max(night, smooth(0.3, 0.6, p)));
      signMat.emissiveIntensity = lerp(0.22, 1.35, night) + (night > 0.9 ? Math.sin(t * 22) * 0.03 : 0);
      M.windowGlow.emissiveIntensity = lerp(0.55, 1.5, night);
      lampMats.forEach((lm) => { lm.emissiveIntensity = lerp(0.25, 2.4, night); });

      const danceAmt = smooth(0.48, 0.63, p) * (1 - smooth(0.82, 0.92, p));
      pinkLight.intensity = danceAmt * (26 + Math.sin(t * 3.1) * 10);
      tealLight.intensity = danceAmt * (22 + Math.cos(t * 2.6) * 9);
      neonMat.emissiveIntensity = 0.45 + danceAmt * 1.1;
      disco.rotation.y = t * (0.25 + danceAmt * 1.6);
      heroTable.rotation.y = Math.sin(t * 0.5) * 0.012;
      trees.forEach((tr, i) => { tr.rotation.z = Math.sin(t * 0.9 + i * 1.7) * 0.012; });
      pendants.forEach((pd, i) => { pd.rotation.z = Math.sin(t * 1.1 + i) * 0.02; });
      motes.rotation.y = t * 0.012;
      stringBulbs.forEach((b, i) => { const s = 1 + Math.sin(t * 2.4 + i * 0.9) * 0.18; b.scale.setScalar(s); });

      /* captions / UI */
      captionRefs.current.forEach((el, i) => {
        if (!el) return;
        const RANGES = [[0, 0.18], [0.18, 0.52], [0.52, 0.68], [0.68, 0.86], [0.86, 1]];
        const [start, end] = RANGES[i];
        const fadeIn = i === 0 ? 1 : smooth(start - 0.015, start + 0.045, p);
        const fadeOut = i === 4 ? 1 : 1 - smooth(end - 0.045, end + 0.015, p);
        const o = Math.min(fadeIn, fadeOut);
        el.style.opacity = String(o);
        el.style.transform = `translateY(${(1 - o) * 34}px)`;
        el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      });
      if (barRef.current) barRef.current.style.width = `${p * 100}%`;
      if (hintRef.current) hintRef.current.style.opacity = p > 0.03 ? '0' : '1';
      const platesEl = platesRef.current;
      if (platesEl) {
        const show = smooth(0.72, 0.78, p) * (1 - smooth(0.855, 0.89, p));
        platesEl.style.opacity = String(show);
        platesEl.style.transform = `translateY(${(1 - show) * 46}px)`;
        platesEl.style.pointerEvents = show > 0.55 ? 'auto' : 'none';
      }
      const ch = p < 0.18 ? 0 : p < 0.52 ? 1 : p < 0.68 ? 2 : p < 0.86 ? 3 : 4;
      if (ch !== lastChapter) { lastChapter = ch; setChapter(ch); }
      (window as unknown as { __uncoverFilm?: object }).__uncoverFilm = { progress: p, chapter: ch, mode: '3d' };

      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      pinTrigger.kill();
      window.removeEventListener('resize', resize);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const m = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(m)) m.forEach((mm) => mm.dispose());
        else if (m) m.dispose();
      });
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skipFilm = () => {
    document.querySelector('.welcome')?.scrollIntoView({ behavior: 'smooth' });
  };

  if (mode === 'reduced') {
    return (
      <section className="film3d-reduced" aria-label="Walk into Cafe Uncover, chapter by chapter">
        {CHAPTERS.map((c, i) => (
          <article className="reduced-chapter" key={i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={['/assets/banner.jpg', '/assets/hero-interior.jpg', '/assets/interior2.jpg', '/assets/table.jpg', '/assets/banner.jpg'][i]}
              alt="" loading={i === 0 ? 'eager' : 'lazy'}
              onError={(e) => { const t = e.currentTarget; if (!t.dataset.fb) { t.dataset.fb = '1'; t.src = 'https://cafe-uncover-3d.vercel.app' + t.getAttribute('src'); } }} />
            <div><p className="eyebrow">{c.eyebrow}</p><h2>{c.title}</h2><p>{c.copy}</p></div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section ref={sectionRef} className="film3d" aria-label="3D walk into Cafe Uncover: scroll to enter the cafe and sit at your table">
      <div className="film3d-stage">
        {mode === 'fallback' ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="film3d-poster" src="/assets/banner.jpg" alt="Cafe Uncover frontage with lit sign"
            onError={(e) => { const t = e.currentTarget; if (!t.dataset.fb) { t.dataset.fb = '1'; t.src = 'https://cafe-uncover-3d.vercel.app/assets/banner.jpg'; } }} />
        ) : (
          <canvas ref={canvasRef} className="film3d-canvas" data-testid="film3d-canvas"
            role="img" aria-label="A 3D model of Cafe Uncover; scroll to walk from the street through the door to your table" />
        )}
        <div className="film3d-shade" aria-hidden="true" />
        {CHAPTERS.map((c, i) => (
          <div className={`film3d-caption ch-${i}`} key={i} ref={(el) => { captionRefs.current[i] = el; }}
            style={{ opacity: i === 0 ? 1 : 0 }} aria-hidden={chapter !== i}>
            <p className="eyebrow">{c.eyebrow}</p>
            {i === 0 ? <h1>{c.title}</h1> : <h2>{c.title}</h2>}
            <p className="film3d-copy">{c.copy}</p>
            {i === 4 && (
              <div className="scene-cta">
                <a className="btn btn-butter" href="#find-us">Choose your branch</a>
                <a className="btn btn-ghost" href="#menu">See the menu ↓</a>
              </div>
            )}
          </div>
        ))}
        <div className="film-plates film3d-plates" ref={platesRef} style={{ opacity: 0, pointerEvents: 'none' }}>
          {plates.map((f) => (
            <figure className="film-plate" key={f.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.image} alt={f.name}
                onError={(e) => { const t = e.currentTarget; if (!t.dataset.fb && f.image.startsWith('/assets/')) { t.dataset.fb = '1'; t.src = 'https://cafe-uncover-3d.vercel.app' + f.image; } }} />
              <figcaption>{f.name} · {inr(f.price)}</figcaption>
              <button className="add-btn" onClick={(e) => onAdd(f.dish, e.currentTarget)}>Add +</button>
            </figure>
          ))}
        </div>
        <button className="film3d-skip" onClick={skipFilm}>Skip intro ↓</button>
        <div className="film-ui" aria-hidden="true">
          <div className="film-dots">{[0, 1, 2, 3, 4].map((i) => <i key={i} className={chapter === i ? 'on' : ''} />)}</div>
          <div className="film-progress"><i ref={barRef} /></div>
          <span className="film-hint" ref={hintRef}>scroll to walk in ↓</span>
        </div>
      </div>
    </section>
  );
}
