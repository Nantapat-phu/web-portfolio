// SAITOR: second-hand shirts on a rail, and a box of finds.
import { THREE, clamp } from '../../kit.js';
import { add, puff, soft, tube, YELLOW, WHITE } from '../../cast.js';
import { TEE } from '../../icons.js';
import { piece, brick, hump, paint } from '../parts.js';
const { paper, navy, sky, blue, gold } = paint, PI = Math.PI;

const HOOK = .72, POST = 1.75, MID = -1.2, GAP = .62;      // GAP: distance between two hooks
const rail = piece(MID, 0, -1, p => { for (const x of [-POST, POST]) { add(p, new THREE.CylinderGeometry(.055, .055, 4.15, 20), paper, x, 2.08, 0); add(p, new THREE.CapsuleGeometry(.06, .7, 8, 16).rotateX(PI / 2), paper, x, .08, 0); } add(p, new THREE.CapsuleGeometry(.055, POST * 2, 8, 20).rotateZ(PI / 2), paper, 0, 4.15, 0); });
const shirt = (i, c) => piece(MID + (i - 1) * GAP, 3.42 + HOOK, -1, p => { add(p, tube([[0, .42 - HOOK, 0], [0, .62 - HOOK, 0], [.06, .76 - HOOK, 0], [.12, .68 - HOOK, 0]], .022), navy); const t = add(p, puff(TEE, .1, .05), soft(c), 0, .02 - HOOK, 0); t.scale.setScalar(1.05); t.rotation.y = .75; }, { reach: [.62, 0], feel: [60, 3], tap: { vx: 5 }, move(p, q) { p.m.position.x += q.x * .5; p.m.rotation.z = q.x * .5; } });
// Shirts never pass the posts or each other: whoever is pushed takes the next one along
const ROOM = .5, SIDE = .2;      // furthest swing next to a post; most two neighbours may differ
export function settle(all, held) {
  const q = all.slice(1, 4), order = held > 0 && held < 4 ? [held - 1] : [1]; let k = order[0];
  const stop = (o, lo, hi) => { if (o.x < lo) { o.x = lo; o.vx = Math.max(0, o.vx); } if (o.x > hi) { o.x = hi; o.vx = Math.min(0, o.vx); } };
  q.forEach((o, i) => stop(o, -(ROOM + (i) * SIDE), ROOM + (2 - i) * SIDE));
  for (let i = k + 1; i < 3; i++) stop(q[i], q[i - 1].x - SIDE, q[i - 1].x + SIDE); for (let i = k - 1; i >= 0; i--) stop(q[i], q[i + 1].x - SIDE, q[i + 1].x + SIDE);
  q.forEach(o => stop(o, -ROOM, ROOM));
}
// Tap the box: a shirt jumps out, turns once and drops back in
const box = piece(1.4, 0, .3, p => {
  for (const [w, d, x, z] of [[1.1, .07, 0, .4], [1.1, .07, 0, -.4], [.07, .86, .52, 0], [.07, .86, -.52, 0]]) add(p, new THREE.BoxGeometry(w, .72, d), gold, x, .37, z);
  add(p, new THREE.BoxGeometry(1.05, .05, .8), gold, 0, .04, 0); for (const [x, r] of [[-.68, .75], [.68, -.75]]) { const f = add(p, new THREE.BoxGeometry(.36, .05, .86), gold, x, .82, 0); f.rotation.z = r; }
  brick(p, .46, .3, .05, paper, .04, .015).position.set(0, .4, .45); add(p, new THREE.CapsuleGeometry(.022, .2, 4, 10).rotateZ(PI / 2), navy, 0, .4, .49);
  for (const [c, x] of [[blue, -.24], [paper, .1], [sky, .3]]) { const f = add(p, new THREE.CapsuleGeometry(.13, .5, 8, 20).rotateX(PI / 2), c, x, .62, 0); f.scale.y = .8; }
  const t = add(p, puff(TEE, .1, .05), soft(YELLOW), 0, .5, 0); t.scale.setScalar(.95);
}, {
  reach: [.4, .5], feel: [120, 6], busy: 1.1,
  move(p, q) { const t = p.m.children.at(-1), k = clamp(q.t / 1.1, 0, 1), up = Math.sin(PI * k); t.visible = k < 1; t.position.set(0, .45 + 2.1 * up, 0); t.rotation.set(0, k * PI * 2, .25 * Math.sin(k * PI * 2)); const j = hump(q.t, 0, .2) - .6 * hump(q.t, 1, 1.25); p.m.scale.y *= 1 - .12 * j; p.m.position.x += q.x * .5; p.m.position.y += Math.max(0, q.y); p.m.rotation.z = -q.x * .3; },
});
export const fashion = Object.assign([rail, shirt(0, YELLOW), shirt(1, '#8cbcff'), shirt(2, WHITE), box], { settle });
