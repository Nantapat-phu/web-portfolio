// Money Pocker: coins put aside, and the piggy bank they go into.
import { THREE } from '../../kit.js';
import { add, blob, tube } from '../../cast.js';
import { piece, paint } from '../parts.js';
const { gold, sun, blue, navy, sky } = paint;

// Pull a stack and it bends; the higher the coin, the further it goes
const stack = ([x, n], c) => piece(x, 0, -1, p => { for (let i = 0; i < n; i++) { const m = add(p, new THREE.CylinderGeometry(.41, .41, .19, 48), i % 2 ? sun : gold, .03 * Math.sin(i * 2.4 + c), .1 + i * .205, .03 * Math.cos(i * 1.7)); m.userData.x = m.position.x; m.userData.y = m.position.y; } }, {
  reach: [.9, .5], feel: [95, 5], tap: { vy: 5, vx: 2 },
  move(p, q) { p.m.children.forEach((m, i) => { const k = ((i + 1) / p.m.children.length) ** 1.7; m.position.x = m.userData.x + q.x * k; m.position.y = m.userData.y + Math.max(0, q.y) * k; m.rotation.z = -q.x * k * .35; }); },
});
// Tap the pig: a coin drops into the slot and the pig gives a happy squash
const DROP = .45, pig = piece(1.3, 0, .35, p => {
  const body = new THREE.Group(), coin = add(p, new THREE.CylinderGeometry(.24, .24, .07, 40).rotateX(Math.PI / 2), sun); p.add(body);
  const b = blob(body, blue, 0, .72, 0, .66, .58, .6); b.castShadow = true;
  blob(body, sky, -.12, .66, .58, .23, .18, .14); for (const x of [-.2, -.04]) blob(body, navy, x, .66, .71, .035, .05, .02);
  for (const x of [-.35, .11]) { blob(body, navy, x, .95, .6 * Math.sqrt(1 - (x / .66) ** 2 - (.23 / .58) ** 2), .06, .085, .04); const ear = add(body, new THREE.ConeGeometry(.15, .2, 24), blue, x < 0 ? -.41 : .2, 1.2, .22); ear.rotation.z = x < 0 ? .35 : -.35; }
  for (const [x, z] of [[-.34, .28], [.3, .28], [-.34, -.28], [.3, -.28]]) add(body, new THREE.CylinderGeometry(.13, .15, .34, 24), blue, x, .17, z);
  add(body, new THREE.BoxGeometry(.36, .04, .09), navy, 0, 1.285, -.05); add(body, tube([[.6, .8, -.1], [.74, .9, -.1], [.7, 1, -.1], [.62, .92, -.1], [.76, .84, -.1]], .035), sky);
}, {
  reach: [.35, .6], feel: [120, 6], busy: .8,
  move(p, q) {
    const [coin, body] = p.m.children, fall = Math.min(1, q.t / DROP), hit = q.t > DROP ? Math.exp(-(q.t - DROP) * 5) * Math.cos((q.t - DROP) * 22) : 0;
    coin.visible = q.t < DROP; coin.position.set(0, 2.5 - 1.3 * fall * fall, -.05); coin.rotation.set(0, fall * 5, 0);
    body.scale.set(1 + .12 * hit, 1 - .16 * hit, 1 + .12 * hit); body.rotation.z = -q.x * .5; p.m.position.x += q.x * .4; p.m.position.y += Math.max(0, q.y);
  },
});
export const money = [...[[-2.45, 9], [-1.5, 14], [-.52, 19]].map(stack), pig];
