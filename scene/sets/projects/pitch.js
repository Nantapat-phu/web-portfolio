// BookMatch: a goal to shoot at, and a week board to find a time that suits everyone.
import { THREE, clamp } from '../../kit.js';
import { add, tube } from '../../cast.js';
import { badges } from '../../icons.js';
import { piece, brick, hump, paint } from '../parts.js';
const { paper, navy, sky, sun, blue } = paint, PI = Math.PI;

// Tap the ball to shoot. It flies into the net, drops and rolls back
const GOAL = [-1.3, 0, -1.05], BALL = [-2.15, .33, 1], NET = .5, SHOT = 2.1;
const goal = piece(...GOAL, p => {
  const w = 1.55, h = 1.95, soft = .1;      // half the width and the height: low and wide like a real goal, up to the star's cheeks
  add(p, tube([[-w, 0, 0], [-w, h * .75, 0], [-w, h - soft, 0], [-w + soft, h, 0], [0, h, 0], [w - soft, h, 0], [w, h - soft, 0], [w, h * .75, 0], [w, 0, 0]], .07), paper);
  const net = new THREE.Group(); p.add(net); for (let i = 1; i < 9; i++) add(net, new THREE.CylinderGeometry(.014, .014, h, 8), paper, -w + i * w * 2 / 9, h / 2, -.25); for (let i = 1; i < 6; i++) add(net, new THREE.CylinderGeometry(.014, .014, w * 2, 8).rotateZ(PI / 2), paper, 0, i * h / 6, -.25);
}, { move(p, q, all) { const t = all[2].t - NET; p.m.children[1].position.z = t > 0 ? -.35 * Math.exp(-t * 4) * Math.cos(t * 16) : 0; } });
const circle = piece(-.6, .02, .75, p => { const c = add(p, new THREE.TorusGeometry(1.05, .035, 8, 64).rotateX(PI / 2), paper, 0, 0, 0); c.scale.z = .55; });
const ball = piece(...BALL, p => { const b = badges.football.children[0].clone(); b.scale.setScalar(.72); p.add(b); }, {
  reach: [1.3, 1.6], feel: [70, 5], busy: SHOT,
  move(p, q) {
    const t = q.t, fly = clamp(t / NET, 0, 1), fall = clamp((t - NET) / .5, 0, 1), roll = clamp((t - 1) / (SHOT - 1), 0, 1), out = fly * (1 - roll * roll * (3 - 2 * roll)), x = .12 * out, z = (GOAL[2] - .1 - BALL[2]) * out;
    p.m.position.x += q.x + x; p.m.position.z += z; p.m.position.y += Math.max(0, q.y); p.m.position.y += t < NET ? 1.05 * Math.sin(fly * PI * .62) : t < 1 ? 0.98 * Math.abs(Math.cos(fall * PI * 1.5)) * (1 - fall) : 0; p.m.rotation.set(z * 2.4, 0, -(q.x + x) * 2.4);
  },
});
// Rows are friends, columns are times. Tap to say someone is free; when a whole column is free it turns yellow and hops
const X = 1.45, FREE = [[1, 0, 1], [0, 0, 1], [1, 0, 0]], FIRST = 3 + 1;      // FIRST: place of the first slot in the list below
const board = piece(X, 0, -.1, p => { brick(p, 1.5, 1.95, .12, paper, .1, .05).position.y = 1.5; brick(p, 1.5, .36, .18, blue, .08, .05).position.set(0, 2.32, .01); for (const x of [-.4, .4]) add(p, new THREE.CapsuleGeometry(.05, .16, 6, 12), navy, x, 2.52, .06); for (const x of [-.45, .45]) add(p, new THREE.CylinderGeometry(.05, .05, .6, 16), navy, x, .28, 0); });
const free = (all, r, c) => (all[FIRST + r * 3 + c].n + FREE[r][c]) % 2 === 1;
const slot = (r, c) => piece(X + (c - 1) * .44, 1.86 - r * .46, .02, p => { brick(p, .37, .37, .12, sky, .07, .03); }, {
  reach: [0, 0], busy: .15,
  move(p, q, all) { const on = free(all, r, c), match = [0, 1, 2].every(k => free(all, k, c)), since = Math.min(...[0, 1, 2].map(k => all[FIRST + k * 3 + c].t)), hop = match ? hump(since, .1 + r * .08, .5 + r * .08) : 0; p.m.children[0].material = match ? sun : on ? blue : sky; p.m.position.z += (on ? .07 : 0) + .12 * hump(q.t, 0, .25) + .4 * hop; p.m.rotation.y = PI * 2 * (match ? clamp((since - .1 - r * .08) / .45, 0, 1) : 0); },
});
export const pitch = [goal, circle, ball, board, ...[0, 1, 2].flatMap(r => [0, 1, 2].map(c => slot(r, c)))];
