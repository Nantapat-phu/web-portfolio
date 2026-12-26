// Activities: หกฐานกับทีมงานตัวเล็ก แตะฐานไหนทีมฐานนั้นกระโดด แตะโทรโข่งหรือกดปุ่มแล้วทุกฐานกระโดดไล่กัน
import { THREE, H } from '../kit.js';
import { add, puff, soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { round } from '../icons.js';
import { outline } from '../star.js';
import { slab } from './parts.js';
const PI = Math.PI, TILT = .62, GROUND = -.2, SPOTS = [[-1.62, .95], [0, .95], [1.62, .95], [-1.62, 2.75], [0, 2.75], [1.62, 2.75]], EACH = 9, HOP = 1.9, R = .74;      // 6 ฐาน ฐานละ 9 ตัว รวมเกิน 50 ตามข้อความ

const root = new THREE.Group(), floor = new THREE.Group(); root.add(floor); floor.position.y = GROUND; floor.rotation.x = TILT;
slab(floor, 2.75, 2.35, '#ffe48a').position.z = 1.65;
// ของกลางฐานเป็นรูปทรงเปล่า ๆ เพราะยังไม่รู้ว่าแต่ละเกมคืออะไร
const PIECES = [new THREE.SphereGeometry(.22, 40, 28), new THREE.TorusGeometry(.17, .08, 20, 48), puff(outline().map(p => [p.x * .2, p.y * .2]), .05, .07), new THREE.CapsuleGeometry(.12, .24, 12, 32), puff(round(.28, .28, .06), .24, .05), new THREE.CylinderGeometry(.03, .22, .42, 40)];
const MATS = [[WHITE, BLUE], [BLUE, YELLOW], [WHITE, YELLOW], [BLUE, YELLOW], [WHITE, BLUE], [BLUE, YELLOW]];
const stations = SPOTS.map(([x, z], i) => { const g = new THREE.Group(); floor.add(g); g.position.set(x, 0, z); add(g, new THREE.CylinderGeometry(R, R + .03, .1, 64), soft(MATS[i][0]), 0, .05, 0); const piece = add(g, PIECES[i], soft(MATS[i][1]), 0, .4, 0); return { g, piece }; });
// ทีมงาน: หมุดไม้หัวกลมตัวเดียว วางซ้ำด้วย instancing
const peg = new THREE.LatheGeometry(new THREE.SplineCurve([[0, .5], [.075, .47], [.1, .395], [.07, .32], [.06, .29], [.09, .16], [.135, .03], [.12, 0], [0, 0]].map(p => new THREE.Vector2(...p)).reverse()).getPoints(40), 24);
const crew = new THREE.InstancedMesh(peg, soft('#ffffff'), SPOTS.length * EACH), put = new THREE.Object3D(); crew.castShadow = crew.receiveShadow = true; crew.frustumCulled = false; floor.add(crew);
for (let i = 0; i < crew.count; i++) crew.setColorAt(i, new THREE.Color([NAVY, WHITE, NAVY, WHITE, NAVY, WHITE][Math.floor(i / EACH)]));

const badge = { x: 1.75, y: 1.0, z: .8, s: 1.15 };
export const activities = {
  root, box: { w: 6.35, h: 6.1 }, hero: { x: -.15, y: GROUND + 1.15, s: .8, ry: .12 }, badge, targets: stations.map(s => s.g),
  make: () => ({ t: SPOTS.map(() => HOP), call: 1 }),      // t = วินาทีนับจากเริ่มกระโดดของแต่ละฐาน
  step(q, { hits }) {
    for (const i of hits) if (i < 0) { q.call = 0; q.t = q.t.map((_, j) => -.12 * j); } else q.t[i] = 0;
    q.t = q.t.map(t => Math.min(HOP, t + H)); q.call = Math.min(1, q.call + H / .8);
  },
  draw(q, { t, idle }) {
    badge.s = 1.15 * (1 + .22 * Math.sin(PI * q.call) * Math.abs(Math.cos(q.call * PI * 3)));
    stations.forEach((s, i) => {
      const k = q.t[i], on = k > 0 && k < HOP, fade = on ? 1 - k / HOP : 0, jump = (lag, high) => high * fade * Math.abs(Math.sin(PI * 2.1 * Math.max(0, k - lag)));
      s.piece.position.y = .42 + jump(0, .7); s.piece.rotation.set(i === 1 ? .3 : 0, PI * 4 * (on ? 1 - fade * fade : 0) + .25 * Math.sin(t * PI * .4 + i) * idle, i === 3 ? .5 : 0);
      for (let n = 0; n < EACH; n++) { const a = (n + .5) / EACH * PI * 2; put.position.set(s.g.position.x + .55 * Math.sin(a), .1 + jump(n * .035, .5) + .02 * Math.abs(Math.sin(t * PI * .8 + n + i)) * idle, s.g.position.z + .55 * Math.cos(a)); put.rotation.set(0, 0, .25 * fade * Math.sin(k * 14 + n)); put.updateMatrix(); crew.setMatrixAt(i * EACH + n, put.matrix); }
    });
    crew.instanceMatrix.needsUpdate = true;
  },
};
