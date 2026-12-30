// Ananta Airport: the control tower, a plane on the runway and a baggage carousel.
import { THREE, clamp } from '../../kit.js';
import { add, blob } from '../../cast.js';
import { badges } from '../../icons.js';
import { piece, brick, hump, paint } from '../parts.js';
const { paper, navy, sky, sun, blue } = paint, PI = Math.PI;

const cloud = (x, y, s) => piece(x, y, -1.3, p => { for (const [a, b, r] of [[-.42, -.03, .26], [0, .1, .38], [.42, 0, .28], [.1, -.1, .3]]) blob(p, paper, a * s, b * s, 0, r * s); }, { reach: [1.6, 1.1], feel: [26, 3], tap: { vx: 5 } });
// The tower bends like a reed; a tap sends a wave along the runway lights
const tower = piece(-2.3, 0, -1, p => { add(p, new THREE.CylinderGeometry(.24, .38, 3.1, 40), paper, 0, 1.55, 0); add(p, new THREE.CylinderGeometry(.3, .3, .3, 40), sun, 0, 2.0, 0); add(p, new THREE.CylinderGeometry(.62, .42, .5, 8), navy, 0, 3.3, 0); add(p, new THREE.CylinderGeometry(.72, .66, .16, 40), paper, 0, 3.62, 0); add(p, new THREE.CapsuleGeometry(.03, .4, 4, 10), blue, 0, 3.95, 0); }, { reach: [.9, 0], feel: [120, 6], tap: { vx: 5 }, busy: 1, move(p, q) { p.m.rotation.z = -q.x * .26; } });
const lights = piece(-1.3, .02, 1.3, p => { for (let i = 0; i < 5; i++) add(p, new THREE.CapsuleGeometry(.05, .3, 6, 12).rotateZ(PI / 2), blue, -1 + i * .55, .03, -.02 * i * i); }, { move(p, q, all) { const t = Math.min(all[0].t, all[4].t); p.m.children.forEach((m, i) => { const k = hump(t, i * .13, i * .13 + .45); m.position.y = .03 + .3 * k; m.scale.setScalar(1 + .5 * k); }); } });
// Tap the plane: it takes off, flies one round behind the star and lands where it started
const FLY = 3.2, plane = piece(-1.75, .3, .8, p => { const g = badges.plane.children[0].clone(); g.scale.setScalar(.78); g.rotation.set(-PI / 2 + .5, 0, -PI / 2, 'YXZ'); p.add(g); }, {
  reach: [1, 1.8], feel: [60, 5], busy: FLY,
  move(p, q) { const k = clamp(q.t / FLY, 0, 1), e = k * k * (3 - 2 * k), v = e * PI * 2, up = Math.sin(PI * e) ** .8; p.m.position.x += q.x + 1.9 * (1 - Math.cos(v)); p.m.position.y += Math.max(0, q.y) + 3.1 * up; p.m.position.z += -1.6 * Math.sin(v / 2) ** 2; p.m.rotation.set(0, v > PI ? PI * clamp((v - PI) / .5, 0, 1) * (1 - clamp((v - 5.9) / .38, 0, 1)) : 0, .35 * Math.sin(v) * (v < PI ? 1 : -1) - q.a); },
});
// Suitcases ride round the belt. Tap one and it hops off for a moment
const RX = .62, RZ = .42, HUB = [1.4, 0, .1], belt = piece(...HUB, p => { const m = add(p, new THREE.CylinderGeometry(1, 1.04, .26, 64), navy, 0, .13, 0); m.scale.set(RX + .27, 1, RZ + .27); const hub = add(p, new THREE.CylinderGeometry(1, 1, .4, 64), paper, 0, .22, 0); hub.scale.set(RX - .24, 1, RZ - .24); add(p, new THREE.CylinderGeometry(.05, .05, 1.3, 20), paper, 0, .95, 0); brick(p, .62, .36, .1, sun, .07, .03).position.set(0, 1.7, 0); add(p, new THREE.CapsuleGeometry(.03, .26, 4, 10).rotateZ(PI / 2), navy, 0, 1.7, .07); });
const bag = (i, material, h) => piece(...HUB, p => { brick(p, .36, h, .2, material, .06, .04).position.y = h / 2; add(p, new THREE.TorusGeometry(.07, .022, 10, 24, PI), navy, 0, h, 0); }, {
  reach: [.7, .9], feel: [90, 7],
  move(p, q, all, time) { const v = (time / 10 + i / 4) * PI * 2; p.m.position.x += (RX + .02) * Math.cos(v) + q.x; p.m.position.z += (RZ + .02) * Math.sin(v); p.m.position.y += .27 + Math.max(0, q.y) + .75 * hump(q.t, 0, .55); p.m.rotation.set(0, -v + PI / 2 + PI * 2 * clamp(q.t / .55, 0, 1), 0); },
});
export const airport = [tower, cloud(-.7, 3.9, 1), cloud(-1.45, 4.6, .6), lights, plane, belt, bag(0, sun, .42), bag(1, sky, .34), bag(2, blue, .46), bag(3, paper, .36)];
