// Activities: six stations, each with its own crew. Tap a station and its crew hops; the megaphone or the button calls all six in turn.
import { THREE, H } from '../kit.js';
import { add, puff, soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round } from '../icons.js';
import { outline } from '../star.js';
import { podium, pop } from './parts.js';
const PI = Math.PI, EACH = 9, HOP = 1.9, R = .74;      // 6 stations x 9 pegs: more than 50, as in the copy
// Wide screens: one arc across the page. Narrow screens: two rows of three.
const WIDE = { tilt: .42, ground: -1.12, slab: [5.5, 2.0, 1.15], spots: [-4.35, -2.62, -.87, .87, 2.62, 4.35].map(x => [x, 2.15 - .085 * x * x]), area: 'full', box: { w: 11.2, h: 6.1 }, hero: { x: 0, y: -1.12 + 1.4, s: .93 }, badge: { x: 1.85, y: -.3, z: .5, s: .95 } };
const TALL = { tilt: .62, ground: -.2, slab: [2.75, 2.35, 1.65], spots: [[-1.62, .95], [0, .95], [1.62, .95], [-1.62, 2.75], [0, 2.75], [1.62, 2.75]], area: 'beside', box: { w: 6.35, h: 6.1 }, hero: { x: -.15, y: -.2 + 1.15, s: .8 }, badge: { x: 1.75, y: 1, z: .8, s: 1.15 } };

const root = new THREE.Group(), floor = new THREE.Group(), base = podium(floor, 5.5, 2, { floor: '#ffe48a', rim: BLUE, line: WHITE, stripe: BLUE }); root.add(floor);
// Plain shapes stand in for the games: what each game was is not described
const PIECES = [new THREE.SphereGeometry(.22, 40, 28), new THREE.TorusGeometry(.17, .08, 20, 48), puff(outline().map(p => [p.x * .2, p.y * .2]), .05, .07), new THREE.CapsuleGeometry(.12, .24, 12, 32), puff(round(.28, .28, .06), .24, .05), new THREE.CylinderGeometry(.03, .22, .42, 40)];
const MATS = [[WHITE, BLUE, NAVY], [BLUE, YELLOW, WHITE], [WHITE, YELLOW, NAVY], [BLUE, YELLOW, WHITE], [WHITE, BLUE, NAVY], [BLUE, YELLOW, WHITE]];      // mat, piece, crew
const stations = MATS.map(([mat, color], i) => { const g = new THREE.Group(); floor.add(g); add(g, new THREE.CylinderGeometry(R, R + .03, .1, 64), soft(mat), 0, .05, 0); return { g, piece: add(g, PIECES[i], soft(color), 0, .4, 0) }; });
// The crew: one turned peg, instanced
const peg = new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [.12, 0], [.135, .03], [.09, .16], [.06, .29], [.07, .32], [.1, .395], [.075, .47], [0, .5]].map(p => new THREE.Vector2(...p))).getPoints(40), 24);
const crew = new THREE.InstancedMesh(peg, soft('#ffffff'), MATS.length * EACH), put = new THREE.Object3D(); crew.castShadow = crew.receiveShadow = true; crew.frustumCulled = false; floor.add(crew);
for (let i = 0; i < crew.count; i++) crew.setColorAt(i, new THREE.Color(MATS[Math.floor(i / EACH)][2]));

export const activities = {
  root, targets: stations.map(s => s.g), look: narrow => narrow ? TALL : WIDE,
  make: () => ({ t: MATS.map(() => HOP), call: 1 }),      // t: seconds since each station started hopping
  step(q, { hits }) {
    for (const i of hits) if (i < 0) { q.call = 0; q.t = q.t.map((_, j) => -.12 * j); } else q.t[i] = 0;
    q.t = q.t.map(t => Math.min(HOP, t + H)); q.call = Math.min(1, q.call + H / .8);
  },
  swell: q => 1 + .22 * Math.sin(PI * q.call) * Math.abs(Math.cos(q.call * PI * 3)),      // the megaphone while calling
  draw(q, { show, t, idle, narrow }) {
    const o = narrow ? TALL : WIDE, grow = pop(show); floor.position.y = o.ground; floor.rotation.x = o.tilt; base.scale.set(o.slab[0] * grow, 1, o.slab[1] * grow); base.position.z = o.slab[2];
    stations.forEach((s, i) => {
      const [x, z] = o.spots[i], k = q.t[i], on = k > 0 && k < HOP, fade = on ? 1 - k / HOP : 0, jump = (lag, high) => high * fade * Math.abs(Math.sin(PI * 2.1 * Math.max(0, k - lag))), here = pop(show, i + 1, 9);
      s.g.position.set(x, 0, z); s.g.scale.setScalar(here); s.piece.position.y = .42 + jump(0, .7); s.piece.rotation.set(i === 1 ? .3 : 0, PI * 4 * (on ? 1 - fade * fade : 0) + .25 * Math.sin(t * PI * .4 + i) * idle, i === 3 ? .5 : 0);
      for (let n = 0; n < EACH; n++) { const a = (n + .5) / EACH * PI * 2, stand = pop(show, i + 1 + n / EACH * 2, 9); put.position.set(x + .55 * Math.sin(a) * here, .1 + jump(n * .035, .5) + (1 - stand) * 1.2 + .02 * Math.abs(Math.sin(t * PI * .8 + n + i)) * idle, z + .55 * Math.cos(a) * here); put.rotation.set(0, 0, .25 * fade * Math.sin(k * 14 + n)); put.scale.setScalar(Math.min(1, stand)); put.updateMatrix(); crew.setMatrixAt(i * EACH + n, put.matrix); }
    });
    crew.instanceMatrix.needsUpdate = true;
  },
};
