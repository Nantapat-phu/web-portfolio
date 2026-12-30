// Thai Ticket Major: the tables of the database with the lines between them, and seats to book.
import { THREE } from '../../kit.js';
import { add, blob, soft, BLUE, YELLOW, NAVY } from '../../cast.js';
import { piece, brick, rod, span, hump, paint } from '../parts.js';
const { paper, navy, sky, sun, blue } = paint;

const TABLES = [[-2.35, 2.75, BLUE], [-1.6, 4.05, YELLOW], [-.3, 4.0, NAVY]];
const table = ([x, y, c]) => piece(x, y, -.95, p => { brick(p, 1.05, .95, .14, paper, .07, .04); brick(p, 1.05, .27, .18, soft(c), .06, .04).position.y = .34; for (const k of [0, 1, 2]) add(p, new THREE.CapsuleGeometry(.035, .5 - .12 * k, 4, 10).rotateZ(Math.PI / 2), sky, -.06 * k - .08, .08 - .17 * k, .09); }, { reach: [1.2, 1], feel: [110, 7], tap: { va: 9 } });
// The lines are stretched again on every frame, so they follow the tables
const lines = piece(0, 0, -1, p => { for (let i = 0; i < 4; i++) rod(p, .045, navy); blob(p, navy, 0, 0, 0, .07); }, {
  move(p, q, all) { const [a, b, c] = TABLES.map(([x, y], i) => [x + all[i + 1].x, y + all[i + 1].y]), [foot, side, top, across, knee] = p.m.children; span(foot, a[0], a[1], TABLES[0][0], .08); span(side, a[0], a[1], a[0], b[1]); span(top, a[0], b[1], b[0], b[1]); span(across, ...b, ...c); knee.position.set(a[0], b[1], 0); },
});
// Three rows of seats on steps. Tap a seat to book it: it turns yellow. Tap again to give it back
const X = 1.28, steps = piece(X, 0, 0, p => { for (const r of [0, 1, 2]) { const h = .16 + r * .3; brick(p, 1.62, h, .48, sky, .05, .03).position.set(0, h / 2, .62 - r * .48); } });
const seat = (r, c) => piece(X + (c - 1) * .5, .16 + r * .3, .62 - r * .48, p => { brick(p, .38, .13, .34, blue, .05, .03).position.set(0, .13, .04); brick(p, .38, .42, .11, blue, .07, .03).position.set(0, .32, -.14); }, {
  reach: [0, 0], first: (r + c) % 3 === 0 ? 1 : 0, busy: .2,
  move(p, q) { const on = (q.n + this.first) % 2; p.m.children.forEach(m => { m.material = on ? sun : blue; }); p.m.position.y += .28 * hump(q.t, 0, .35); p.m.rotation.x = -.35 * hump(q.t, 0, .35); },
});
export const tickets = [lines, ...TABLES.map(table), steps, ...[0, 1, 2].flatMap(r => [0, 1, 2].map(c => seat(r, c)))];
