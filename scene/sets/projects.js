// Projects: one drawer per project. Open a drawer (tap, pull, or use the cards) and the whole stage changes:
// ground colour, scenery, the icon on the cabinet and the copy.
import { THREE, clamp, lerp } from '../kit.js';
import { add, blob, puff, soft, tube, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round, TEE } from '../icons.js';
import { spring, label, brick, slab, pop, back } from './parts.js';
const NAMES = ['Money Pocker', 'Thai Ticket Major', 'Ananta Airport', 'SAITOR', 'BookMatch'], PI = Math.PI;
export const GROUNDS = [BLUE, '#e9f2ff', '#a5d2ff', NAVY, YELLOW];      // same values as --paper in css/site.css
const FLOORS = ['#1746c4', '#ffffff', '#e8f4ff', '#1b5cff', '#ffe48a'].map(c => new THREE.Color(c));
const WIDE = 2.5, DEEP = 1.6, HIGH = .56, FLOOR = -2.55, TOP = HIGH * NAMES.length + .2, X = 1.4, TURN = -.3, OPEN = .55;

const root = new THREE.Group(), stand = new THREE.Group(), white = new THREE.Color(WHITE), yellow = new THREE.Color(YELLOW); root.add(stand); stand.position.y = FLOOR; stand.rotation.x = .07;
const base = slab(stand, 2.95, 1.8, WHITE);
const cabinet = new THREE.Group(); stand.add(cabinet); cabinet.position.x = X; cabinet.rotation.y = TURN;
const shell = soft('#8cbcff'), dark = soft('#5b93ea'), part = (w, h, d, x, y, z, m = shell) => brick(cabinet, w, h, d, m, .05, .04).position.set(x, y, z);
for (const k of [-1, 1]) part(.12, TOP, DEEP, k * (WIDE / 2), TOP / 2, 0);
part(WIDE + .12, .14, DEEP + .04, 0, TOP - .03, 0); part(WIDE, .12, DEEP, 0, .06, 0); part(WIDE, TOP - .1, .08, 0, TOP / 2, -DEEP / 2 + .06, dark);
const drawers = NAMES.map((name, i) => {
  const g = new THREE.Group(), paint = soft(WHITE), tray = soft('#d3e6ff'), y = TOP - .13 - HIGH * (i + .5), box = (w, h, d, x, dy, z) => add(g, new THREE.BoxGeometry(w, h, d), tray, x, dy, z);
  brick(g, WIDE - .14, HIGH - .05, .14, paint, .06, .035).position.z = DEEP / 2;
  box(WIDE - .3, .05, DEEP - .3, 0, -.2, 0); for (const k of [-1, 1]) box(.05, .32, DEEP - .3, k * (WIDE / 2 - .17), -.06, 0); box(WIDE - .3, .32, .05, 0, -.06, -DEEP / 2 + .2);      // the inside, seen when open
  const word = label(name, WIDE - .3, .32, NAVY, .92); word.position.set(0, .07, DEEP / 2 + .085); g.add(word);
  add(g, new THREE.CapsuleGeometry(.042, .42, 8, 16).rotateZ(PI / 2), soft(NAVY), 0, -.16, DEEP / 2 + .11);
  g.position.y = y; cabinet.add(g); return { g, paint, y };
});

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
].map(build => { const g = new THREE.Group(); build(g); stand.add(g); return g; });

const look = { area: 'beside', box: { w: 6.1, h: 5.9 }, hero: { x: -1.45, y: FLOOR + 1.26, s: .8, ry: .22 } };
export const projects = {
  root, targets: drawers.map(d => d.g), look: () => look,
  make: () => ({ lids: NAMES.map((_, i) => ({ z: i ? 0 : OPEN, vz: 0 })) }),
  // Returns the project that was picked in the scene, if any
  step(q, { held, dx, dy, hits, sel }) {
    let pick;
    q.lids.forEach((d, i) => { const pull = held === i ? clamp(-dy - dx * .3, -.7, 1) : 0; if (pull > .35) pick = i; spring(d, 'z', clamp((i === sel ? OPEN : 0) + pull, 0, 1.15), 150, 15); });
    for (const i of hits) if (i >= 0) { pick = i; q.lids[i].vz += i === sel ? 5 : 0; }
    return pick;
  },
  // The icon climbs from drawer i (k = 0) to the top of the cabinet (k = 1)
  spot: (i, k) => { const z = lerp(DEEP * .75, .1, k); return { x: X + Math.sin(TURN) * z, y: lerp(FLOOR + drawers[i].y, FLOOR + TOP + .84, k), z: z + .4 * Math.sin(PI * k), s: 1.12 }; },
  draw(q, { show, w }) {
    const grow = pop(show); base.scale.set(2.95 * grow, 1, 1.8 * grow); base.material.color.setRGB(0, 0, 0); w.forEach((k, i) => { const c = FLOORS[i]; base.material.color.r += c.r * k; base.material.color.g += c.g * k; base.material.color.b += c.b * k; });
    const up = pop(show, 1, 3); cabinet.scale.set(Math.min(1.05, up), up, Math.min(1.05, up));
    drawers.forEach((d, i) => { const z = q.lids[i].z; d.g.position.z = z; d.paint.color.lerpColors(white, yellow, clamp(z / OPEN, 0, 1)); });
    SCENERY.forEach((g, i) => { const k = clamp(w[i] * 1.6 - .6, 0, 1) * show; g.visible = k > .01; if (g.visible) g.children.forEach((p, n) => p.scale.setScalar(Math.max(.001, back(k * 1.5 - n / g.children.length * .5)))); });
  },
};
