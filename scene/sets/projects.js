// Projects: one stage per project. Pick a card and the whole stage changes: ground colour, scenery, the icon and the copy.
// The scenery can be pulled about: coins bend, tables drag their lines along, clouds drift, shirts swing, and the ball flies into the goal.
import { THREE, H, clamp, lerp } from '../kit.js';
import { add, blob, puff, soft, tube, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round, TEE, badges } from '../icons.js';
import { brick, slab, pop, back, spring } from './parts.js';
const PI = Math.PI;
const FLOORS = ['#1746c4', '#ffffff', '#e8f4ff', '#1b5cff', '#ffe48a'].map(c => new THREE.Color(c));
const FLOOR = -2.55, SHIFT = .85;      // SHIFT: the scenery stands left of the middle, so the icon has room on the right

const root = new THREE.Group(), stand = new THREE.Group(); root.add(stand); stand.position.y = FLOOR; stand.rotation.x = .07;
const base = slab(stand, 2.7, 1.7, WHITE);
// Scenery behind the star, one list per project. Every piece arrives in turn. A piece may have:
//   reach  [left/right, up/down] how far it can be pulled; without it the piece stays put and lets taps through
//   feel   [stiffness, damping] of its spring
//   tap    what a tap adds to its speed
//   move   (piece, state, all states of the project, clock) places it; without it the piece simply follows its spring
const blue = soft(BLUE), gold = soft('#f2b400'), navy = soft(NAVY), sky = soft('#8cbcff'), paper = soft(WHITE), sun = soft(YELLOW);
const piece = (x, y, z, build, rest = {}) => { const m = new THREE.Group(); build(m); return { m, home: [x, y, z], ...rest }; };
const rod = (g, r, material) => add(g, new THREE.CylinderGeometry(r, r, 1, 12), material);
const UP = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
// Stretch a rod between two points
const span = (m, x1, y1, x2, y2) => { way.set(x2 - x1, y2 - y1, 0); const d = way.length() || .001; m.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0); m.scale.set(1, d, 1); m.quaternion.setFromUnitVectors(UP, way.divideScalar(d)); };

// Money Pocker: coins put aside. Pull a stack and it bends; the higher the coin, the further it goes
const coins = ([x, n], c) => piece(x, 0, -1, p => { for (let i = 0; i < n; i++) { const m = add(p, new THREE.CylinderGeometry(.41, .41, .19, 48), i % 2 ? sun : gold, .03 * Math.sin(i * 2.4 + c), .1 + i * .205, .03 * Math.cos(i * 1.7)); m.userData.x = m.position.x; m.userData.y = m.position.y; } }, {
  reach: [.9, .5], feel: [95, 5], tap: { vy: 5, vx: 2 },
  move(p, q) { p.m.children.forEach((m, i) => { const k = ((i + 1) / p.m.children.length) ** 1.7; m.position.x = m.userData.x + q.x * k; m.position.y = m.userData.y + Math.max(0, q.y) * k; m.rotation.z = -q.x * k * .35; }); },
});
// Thai Ticket Major: tables, and the lines between them
const TABLES = [[-2.35, 2.75, BLUE], [-1.6, 4.05, YELLOW], [-.3, 4.0, NAVY]];
const table = ([x, y, c]) => piece(x, y, -.95, p => { brick(p, 1.05, .95, .14, paper, .07, .04); brick(p, 1.05, .27, .18, soft(c), .06, .04).position.y = .34; for (const k of [0, 1, 2]) add(p, new THREE.CapsuleGeometry(.035, .5 - .12 * k, 4, 10).rotateZ(PI / 2), sky, -.06 * k - .08, .08 - .17 * k, .09); }, { reach: [1.2, 1], feel: [110, 7], tap: { va: 9 } });
const lines = piece(0, 0, -1, p => { for (let i = 0; i < 4; i++) rod(p, .045, navy); blob(p, navy, 0, 0, 0, .07); }, {
  move(p, q, all) { const [a, b, c] = TABLES.map(([x, y], i) => [x + all[i + 1].x, y + all[i + 1].y]), [foot, side, top, across, knee] = p.m.children; span(foot, a[0], a[1], TABLES[0][0], .08); span(side, a[0], a[1], a[0], b[1]); span(top, a[0], b[1], b[0], b[1]); span(across, ...b, ...c); knee.position.set(a[0], b[1], 0); },
});
// Ananta Airport: the control tower bends like a reed and a tap sends a wave along the runway lights
const cloud = (x, y, s) => piece(x, y, -1.3, p => { for (const [a, b, r] of [[-.42, -.03, .26], [0, .1, .38], [.42, 0, .28], [.1, -.1, .3]]) blob(p, paper, a * s, b * s, 0, r * s); }, { reach: [1.6, 1.1], feel: [26, 3], tap: { vx: 5 } });
const tower = piece(-2.3, 0, -1, p => { add(p, new THREE.CylinderGeometry(.24, .38, 3.1, 40), paper, 0, 1.55, 0); add(p, new THREE.CylinderGeometry(.3, .3, .3, 40), sun, 0, 2.0, 0); add(p, new THREE.CylinderGeometry(.62, .42, .5, 8), navy, 0, 3.3, 0); add(p, new THREE.CylinderGeometry(.72, .66, .16, 40), paper, 0, 3.62, 0); add(p, new THREE.CapsuleGeometry(.03, .4, 4, 10), blue, 0, 3.95, 0); }, { reach: [.9, 0], feel: [120, 6], tap: { vx: 5 }, starts: 'wave', move(p, q) { p.m.rotation.z = -q.x * .26; } });
const lights = piece(-1.3, .02, 1.25, p => { for (let i = 0; i < 5; i++) add(p, new THREE.CapsuleGeometry(.05, .3, 6, 12).rotateZ(PI / 2), blue, -1 + i * .55, .03, -.02 * i * i); }, { move(p, q, all, clock) { p.m.children.forEach((m, i) => { const k = Math.sin(PI * clamp((clock.wave - i * .13) / .45, 0, 1)); m.position.y = .03 + .45 * k; m.scale.setScalar(1 + .5 * k); }); } });
// SAITOR: shirts slide along the rail and swing from their hooks
const HOOK = .72;
const rail = piece(-1.3, 0, -1, p => { for (const x of [-1.3, 1.3]) { add(p, new THREE.CylinderGeometry(.055, .055, 4.15, 20), paper, x, 2.08, 0); add(p, new THREE.CapsuleGeometry(.06, .7, 8, 16).rotateX(PI / 2), paper, x, .08, 0); } add(p, new THREE.CapsuleGeometry(.055, 2.6, 8, 20).rotateZ(PI / 2), paper, 0, 4.15, 0); });
const shirt = ([x, c]) => piece(x, 3.42 + HOOK, -1, p => { add(p, tube([[0, .42 - HOOK, 0], [0, .62 - HOOK, 0], [.06, .76 - HOOK, 0], [.12, .68 - HOOK, 0]], .022), navy); const t = add(p, puff(TEE, .1, .05), soft(c), 0, .02 - HOOK, 0); t.scale.setScalar(1.12); t.rotation.y = .5; }, { reach: [1.1, 0], feel: [60, 3], tap: { vx: 7 }, move(p, q) { p.m.position.x += q.x * .35; p.m.rotation.z = q.x * .75; } });
// BookMatch: tap the ball to shoot. It flies into the net, drops and rolls back
const GOAL = [-1.35, 0, -1.05], BALL = [-2.15, .33, 1], SHOT = 2.1;
const goal = piece(...GOAL, p => {
  add(p, tube([[-1.3, 0, 0], [-1.3, 3.0, 0], [-1.3, 3.95, 0], [-1.2, 4.05, 0], [0, 4.05, 0], [1.2, 4.05, 0], [1.3, 3.95, 0], [1.3, 3, 0], [1.3, 0, 0]], .08), paper);
  const net = new THREE.Group(); p.add(net); for (let i = 1; i < 7; i++) add(net, new THREE.CylinderGeometry(.014, .014, 4, 8), paper, -1.3 + i * 2.6 / 7, 2, -.25); for (let i = 1; i < 10; i++) add(net, new THREE.CylinderGeometry(.014, .014, 2.6, 8).rotateZ(PI / 2), paper, 0, i * .4, -.25);
}, { feel: [150, 5], move(p, q) { p.m.children[1].position.set(0, 0, q.x); } });
const circle = piece(-.6, .02, .75, p => { const c = add(p, new THREE.TorusGeometry(1.05, .035, 8, 64).rotateX(PI / 2), paper, 0, 0, 0); c.scale.z = .55; });
const ball = piece(...BALL, p => { const b = badges.football.children[0].clone(); b.scale.setScalar(.72); p.add(b); }, {
  reach: [1.3, 1.6], feel: [70, 5], starts: 'shot',
  move(p, q, all, clock) {
    const t = clock.shot, fly = clamp(t / .5, 0, 1), fall = clamp((t - .5) / .5, 0, 1), roll = clamp((t - 1) / (SHOT - 1), 0, 1), out = fly * (1 - roll * roll * (3 - 2 * roll)), x = .12 * out, z = (GOAL[2] - .1 - BALL[2]) * out;
    p.m.position.x += q.x + x; p.m.position.z += z; p.m.position.y += Math.max(0, q.y); p.m.position.y += t < .5 ? 2.2 * Math.sin(fly * PI * .62) : t < 1 ? 2.05 * Math.abs(Math.cos(fall * PI * 1.5)) * (1 - fall) : 0; p.m.rotation.set(z * 2.4, 0, -(q.x + x) * 2.4);
  },
});
const SCENERY = [
  [[-2.45, 9], [-1.5, 14], [-.52, 19]].map(coins),
  [lines, ...TABLES.map(table)],
  [tower, cloud(-.7, 3.9, 1), cloud(-1.45, 4.6, .6), lights],
  [rail, ...[[-2.1, YELLOW], [-1.32, '#8cbcff'], [-.54, WHITE]].map(shirt)],
  [goal, circle, ball],
];
const groups = SCENERY.map(list => { const g = new THREE.Group(); list.forEach(p => g.add(p.m)); g.position.x = SHIFT; stand.add(g); return g; });
const LOOSE = SCENERY.flatMap((list, i) => list.flatMap((p, n) => p.reach ? [{ p, i, n }] : []));      // everything that can be touched, in the order of targets

const look = { area: 'beside', box: { w: 5.7, h: 5.6 }, hero: { x: .35, y: FLOOR + 1.36, s: .88, ry: .1 } };
export const projects = {
  root, targets: LOOSE.map(l => l.p.m), look: () => look,
  make: () => ({ sel: 0, clock: { wave: 9, shot: 9 }, stage: SCENERY.map(list => list.map(() => ({ x: 0, y: 0, a: 0, vx: 0, vy: 0, va: 0 }))) }),      // clock: seconds since the lights and the shot started
  step(q, { held, dx, dy, hits, sel, paused }) {
    if (sel !== q.sel) { q.sel = sel; if (!paused) q.stage[sel].forEach((o, n) => { if (SCENERY[sel][n].reach) o.vx += 1.6 + n * .5; }); }      // a small nudge on arrival shows that things are loose
    for (const h of hits) { const l = LOOSE[h]; if (!l) continue; const o = q.stage[l.i][l.n]; for (const k in l.p.tap) o[k] += l.p.tap[k]; if (l.p.starts && q.clock[l.p.starts] > SHOT) q.clock[l.p.starts] = 0; }
    const { clock } = q; if (clock.shot < .5 && clock.shot + H >= .5) q.stage[4][0].vx -= 6;      // the ball reaches the net
    clock.wave = Math.min(9, clock.wave + H); clock.shot = Math.min(9, clock.shot + H);
    SCENERY.forEach((list, i) => { const all = q.stage[i];
      list.forEach((p, n) => { const o = all[n], mine = held >= 0 && LOOSE[held].p === p, [stiff, damp] = p.feel ?? [130, 9], [rx, ry] = p.reach ?? [0, 0];
        spring(o, 'x', mine ? clamp(dx, -rx, rx) : 0, mine ? 160 : stiff, mine ? 14 : damp); spring(o, 'y', mine ? clamp(dy, -ry, ry) : 0, mine ? 160 : stiff, mine ? 14 : damp); spring(o, 'a', -.06 * o.vx, 90, 7);
      });
    });
  },
  // The icon rises from the stage (k = 0) to its place beside the star (k = 1)
  spot: (i, k) => ({ x: 1.85, y: lerp(FLOOR + .6, FLOOR + 3.62, k), z: .3, s: 1.25 }),
  draw(q, { show, w }) {
    const grow = pop(show); base.scale.set(2.7 * grow, 1, 1.7 * grow); base.material.color.setRGB(0, 0, 0); w.forEach((k, i) => { const c = FLOORS[i]; base.material.color.r += c.r * k; base.material.color.g += c.g * k; base.material.color.b += c.b * k; });
    groups.forEach((g, i) => { const k = clamp(w[i] * 1.6 - .6, 0, 1) * show, all = q.stage[i]; g.visible = k > .01; if (!g.visible) return;
      SCENERY[i].forEach((p, n) => { const o = all[n], [x, y, z] = p.home; p.m.position.set(x, y, z); p.m.rotation.set(0, 0, 0); if (p.move) p.move(p, o, all, q.clock); else { p.m.position.x += o.x; p.m.position.y += o.y; p.m.rotation.z = o.a; } p.m.scale.setScalar(Math.max(.001, back(k * 1.5 - n / SCENERY[i].length * .5))); });
    });
  },
};
