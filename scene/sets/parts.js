// Shared by every page's set.
//
// A set is one page's toy scene. Each module returns the same shape:
//   root       the 3D group; its 0,0 is the middle of the free space on that page
//   look(n)    layout for narrow (true) or wide (false) screens:
//                area   'beside' the copy or 'full' screen
//                box    space the set needs, in its own units; main.js scales it to fit
//                hero   where the star stands, its size and turn
//                badge  where the page's icon sits
//   targets    pieces that can be tapped or dragged
//   make()     starting state, plain numbers only
//   step(q, { held, dx, dy, hits, sel })    move the state on by one fixed time step
//   draw(q, { show, t, idle, narrow, w })   place everything; show runs 0..1 as the page arrives
import { THREE, H } from '../kit.js';
import { add, puff, soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round } from '../icons.js';

export const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
// Overshoots a little, then settles
export const back = k => { k = Math.min(1, Math.max(0, k)) - 1; return 1 + 2.2 * k ** 3 + 1.2 * k ** 2; };
// Piece i of n arrives in turn while show goes from 0 to 1
export const pop = (show, i = 0, n = 1) => Math.max(.001, back(show * 1.7 - i / n * .7));
// Spring: pulls q[key] towards a goal and keeps its speed in q['v' + key]
export function spring(q, key, to, stiff = 130, damp = 9) { const v = 'v' + key; q[v] += (stiff * (to - q[key]) - damp * q[v]) * H; q[key] += q[v] * H; }

// Lettering on a plate, drawn in the site font and drawn again once the font has loaded
export function label(text, w, h, color, size = .5) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), map = new THREE.CanvasTexture(c); c.width = Math.round(w * 256); c.height = Math.round(h * 256); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const write = () => {
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = c.height * size;
    x.font = `700 ${px}px Gabarito, sans-serif`; px *= Math.min(1, c.width * .92 / x.measureText(text).width); x.font = `700 ${px}px Gabarito, sans-serif`; x.fillText(text, c.width / 2, c.height * .53); map.needsUpdate = true;
  };
  write(); document.fonts.load('700 64px Gabarito').then(write, () => {});
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
}
// Vinyl box with round edges; w, h and d include the bevel
export const brick = (g, w, h, d, material, r = .12, bevel = .06) => add(g, puff(round(w - bevel * 2, h - bevel * 2, r), d - bevel * 2, bevel), material);
// Thick round floor
export const slab = (g, rx, rz, color, y = 0, thick = .22) => { const m = add(g, new THREE.CylinderGeometry(1, 1, thick, 96).translate(0, -thick / 2, 0), soft(color), 0, y, 0); m.scale.set(rx, 1, rz); m.castShadow = false; return m; };

// Pieces of a stage that people can play with (sets/projects/*.js). A piece may have:
//   reach  [left/right, up/down] how far it can be pulled; [0, 0] can only be tapped; without it taps go through
//   feel   [stiffness, damping] of its spring
//   tap    what a tap adds to its speed
//   busy   seconds before the next tap counts
//   move   (piece, state, all states of the stage, time) places it; without it the piece follows its spring
// Its state: x, y, a (pull and tilt) with their speeds, t (seconds since the last tap) and n (how many taps)
export const piece = (x, y, z, build, rest = {}) => { const m = new THREE.Group(); build(m); return { m, home: [x, y, z], ...rest }; };
export const still = () => ({ x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0, t: 9, n: 0 });
// 0 to 1 to 0 while t runs from a to b
export const hump = (t, a, b) => Math.sin(Math.PI * Math.min(1, Math.max(0, (t - a) / (b - a))));
// A rod that can be stretched between two points
const UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
export const rod = (g, r, material) => add(g, new THREE.CylinderGeometry(r, r, 1, 12), material);
export const span = (m, x1, y1, x2, y2) => { way.set(x2 - x1, y2 - y1, 0); const d = way.length() || .001; m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(UP, way.divideScalar(d)); };
export const paint = { blue: soft(BLUE), gold: soft('#f2b400'), navy: soft(NAVY), sky: soft('#8cbcff'), paper: soft(WHITE), sun: soft(YELLOW) };
