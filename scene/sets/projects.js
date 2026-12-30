// Projects: one stage per project. Pick a card and the whole stage changes: ground colour, scenery, the icon and the copy.
import { THREE, clamp, lerp } from '../kit.js';
import { add, blob, puff, soft, tube, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round, TEE } from '../icons.js';
import { brick, slab, pop, back } from './parts.js';
const PI = Math.PI;
export const GROUNDS = [BLUE, '#e9f2ff', '#a5d2ff', NAVY, YELLOW];      // same values as --paper in css/site.css
const FLOORS = ['#1746c4', '#ffffff', '#e8f4ff', '#1b5cff', '#ffe48a'].map(c => new THREE.Color(c));
const FLOOR = -2.55, SHIFT = .85;      // SHIFT: the scenery stands left of the middle, so the icon has room on the right

const root = new THREE.Group(), stand = new THREE.Group(); root.add(stand); stand.position.y = FLOOR; stand.rotation.x = .07;
const base = slab(stand, 2.7, 1.7, WHITE);
// Scenery behind the star, one group per project. Every child is a piece that arrives in turn.
const blue = soft(BLUE), gold = soft('#f2b400'), navy = soft(NAVY), sky = soft('#8cbcff'), paper = soft(WHITE), sun = soft(YELLOW);
const piece = (g, x, y, z, build) => { const p = new THREE.Group(); p.position.set(x, y, z); build(p); g.add(p); return p; };
const SCENERY = [
  g => [[-2.45, 9], [-1.5, 14], [-.52, 19]].forEach(([x, n], c) => piece(g, x, 0, -1, p => { for (let i = 0; i < n; i++) add(p, new THREE.CylinderGeometry(.41, .41, .19, 48), i % 2 ? sun : gold, .03 * Math.sin(i * 2.4 + c), .1 + i * .205, .03 * Math.cos(i * 1.7)); })),      // coins put aside
  g => {      // tables and the lines between them
    const T = [[-2.35, 2.75, BLUE], [-1.6, 4.05, YELLOW], [-.3, 4.0, NAVY]];
    piece(g, 0, 0, -1, p => { for (const line of [[[-2.35, 2.9, 0], [-2.35, 4, 0], [-1.7, 4.02, 0]], [[-1.2, 4.05, 0], [-.6, 4, 0]], [[-2.35, 2.5, 0], [-2.35, .1, 0]]]) add(p, tube(line.length > 2 ? [line[0], [-2.36, 3.65, 0], [-2.2, 3.95, 0], line[2]] : line, .045), navy); });
    for (const [x, y, c] of T) piece(g, x, y, -.95, p => { brick(p, 1.05, .95, .14, paper, .07, .04); brick(p, 1.05, .27, .18, soft(c), .06, .04).position.y = .34; for (const k of [0, 1, 2]) add(p, new THREE.CapsuleGeometry(.035, .5 - .12 * k, 4, 10).rotateZ(PI / 2), sky, -.06 * k - .08, .08 - .17 * k, .09); });
  },
  g => {      // control tower, clouds, runway lights
    piece(g, -2.3, 0, -1, p => { add(p, new THREE.CylinderGeometry(.24, .38, 3.1, 40), paper, 0, 1.55, 0); add(p, new THREE.CylinderGeometry(.3, .3, .3, 40), sun, 0, 2.0, 0); add(p, new THREE.CylinderGeometry(.62, .42, .5, 8), navy, 0, 3.3, 0); add(p, new THREE.CylinderGeometry(.72, .66, .16, 40), paper, 0, 3.62, 0); add(p, new THREE.CapsuleGeometry(.03, .4, 4, 10), blue, 0, 3.95, 0); });
    for (const [x, y, s] of [[-.7, 3.9, 1], [-1.45, 4.6, .6]]) piece(g, x, y, -1.3, p => { for (const [a, b, r] of [[-.42, -.03, .26], [0, .1, .38], [.42, 0, .28], [.1, -.1, .3]]) blob(p, paper, a * s, b * s, 0, r * s); });
    piece(g, -1.3, .02, 1.25, p => { for (let i = 0; i < 5; i++) add(p, new THREE.CapsuleGeometry(.05, .3, 6, 12).rotateZ(PI / 2), blue, -1 + i * .55, .03, -.02 * i * i); });
  },
  g => {      // clothes rail
    piece(g, -1.3, 0, -1, p => { for (const x of [-1.3, 1.3]) { add(p, new THREE.CylinderGeometry(.055, .055, 4.15, 20), paper, x, 2.08, 0); add(p, new THREE.CapsuleGeometry(.06, .7, 8, 16).rotateX(PI / 2), paper, x, .08, 0); } add(p, new THREE.CapsuleGeometry(.055, 2.6, 8, 20).rotateZ(PI / 2), paper, 0, 4.15, 0); });
    [[-2.1, YELLOW], [-1.32, '#8cbcff'], [-.54, WHITE]].forEach(([x, c]) => piece(g, x, 3.42, -1, p => { add(p, tube([[0, .42, 0], [0, .62, 0], [.06, .76, 0], [.12, .68, 0]], .022), navy); const t = add(p, puff(TEE, .1, .05), soft(c), 0, .02, 0); t.scale.setScalar(1.12); t.rotation.y = .5; }));
  },
  g => {      // goal and pitch lines
    piece(g, -1.35, 0, -1.05, p => { add(p, tube([[-1.3, 0, 0], [-1.3, 3.0, 0], [-1.3, 3.95, 0], [-1.2, 4.05, 0], [0, 4.05, 0], [1.2, 4.05, 0], [1.3, 3.95, 0], [1.3, 3, 0], [1.3, 0, 0]], .08), paper); for (let i = 1; i < 7; i++) add(p, new THREE.CylinderGeometry(.014, .014, 4, 8), paper, -1.3 + i * 2.6 / 7, 2, -.25); for (let i = 1; i < 10; i++) add(p, new THREE.CylinderGeometry(.014, .014, 2.6, 8).rotateZ(PI / 2), paper, 0, i * .4, -.25); });
    piece(g, -.6, .02, .75, p => { const c = add(p, new THREE.TorusGeometry(1.05, .035, 8, 64).rotateX(PI / 2), paper, 0, 0, 0); c.scale.z = .55; });
  },
].map(build => { const g = new THREE.Group(); build(g); g.position.x = SHIFT; stand.add(g); return g; });

const look = { area: 'beside', box: { w: 5.7, h: 5.6 }, hero: { x: .35, y: FLOOR + 1.36, s: .88, ry: .1 } };
export const projects = {
  root, targets: [], look: () => look, make: () => ({}), step() {},
  // The icon rises from the stage (k = 0) to its place beside the star (k = 1)
  spot: (i, k) => ({ x: 1.85, y: lerp(FLOOR + .6, FLOOR + 3.62, k), z: .3, s: 1.25 }),
  draw(q, { show, w }) {
    const grow = pop(show); base.scale.set(2.7 * grow, 1, 1.7 * grow); base.material.color.setRGB(0, 0, 0); w.forEach((k, i) => { const c = FLOORS[i]; base.material.color.r += c.r * k; base.material.color.g += c.g * k; base.material.color.b += c.b * k; });
    SCENERY.forEach((g, i) => { const k = clamp(w[i] * 1.6 - .6, 0, 1) * show; g.visible = k > .01; if (g.visible) g.children.forEach((p, n) => p.scale.setScalar(Math.max(.001, back(k * 1.5 - n / g.children.length * .5)))); });
  },
};
