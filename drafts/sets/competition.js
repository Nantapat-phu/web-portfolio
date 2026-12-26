// Competition: ร่มที่แบ่งกันใช้ ฝนตกลงมาจริงและหยุดที่ผ้าร่ม ลากเพื่อเอียงร่ม แตะเพื่อหุบหรือกาง
import { THREE, clamp, lerp } from '../kit.js';
import { add, blob, tube, soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { ease, spring, slab } from './parts.js';
const FLOOR = -2.52, R = 2.15, RISE = 1, POLE = 4.85, BASE = { x: 1.3, z: -.75 }, LEAN = .2, PANELS = 8, TAU = Math.PI * 2;

const root = new THREE.Group(), tilt = new THREE.Group(), dome = new THREE.Group(); root.add(tilt); tilt.position.set(BASE.x, FLOOR, BASE.z); tilt.add(dome); dome.position.y = POLE;
slab(root, 2.6, 1.5, BLUE, FLOOR).rotation.x = .1;
add(root, new THREE.CylinderGeometry(.42, .5, .26, 48), soft(NAVY), BASE.x, FLOOR + .12, BASE.z);
add(tilt, new THREE.CylinderGeometry(.065, .065, POLE, 24), soft(WHITE), 0, POLE / 2, 0); blob(tilt, soft(NAVY), 0, POLE + .06, 0, .1, .17, .1);
// ผ้าร่มแปดชิ้น ขอบเว้าระหว่างซี่
const cloth = (u, v) => { const a = u / PANELS * TAU, dip = Math.sin(Math.PI * (u % 1)), r = R * v * (1 - .05 * dip * v); return [r * Math.sin(a), -RISE * v * v + .13 * dip * v ** 3, r * Math.cos(a)]; };
for (let p = 0; p < PANELS; p++) {
  const at = [], face = [], N = 12; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { at.push(...cloth(p + i / N * .9999, j / N)); if (i < N && j < N) { const b = j * (N + 1) + i; face.push(b, b + N + 1, b + 1, b + 1, b + N + 1, b + N + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(face); g.computeVertexNormals();
  add(dome, g, Object.assign(soft(p % 2 ? WHITE : YELLOW), { side: THREE.DoubleSide }));
  add(dome, tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = cloth(p, i / 8); return [x, y + .012, z]; }), .022), soft(NAVY)); blob(dome, soft(NAVY), ...cloth(p, 1), .055);
}
// ฝน: ตำแหน่งแต่ละเม็ดคิดจากเวลาอย่างเดียว เวลาเดิมได้ภาพเดิม
const DROPS = 90, CEIL = 4.2, noise = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const HERO = { x: -.55, y: FLOOR + 1.42, s: .92, ry: -.18 };
const rain = Array.from({ length: DROPS }, (_, i) => { const x = lerp(-2.7, 2.7, (i + noise(i)) / DROPS); return { x, z: Math.abs(x - HERO.x) < 1.3 ? (i % 2 ? -1.1 : 0) : lerp(-1.3, 1.1, noise(i + 300)), off: noise(i + 600), laps: 7 + i % 4 }; });      // ใกล้ตัวดาวให้ตกหลังหรือกลางตัว ไม่ผ่านหน้า
const many = (geometry, color) => { const m = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color }), DROPS); m.frustumCulled = false; m.raycast = () => {}; root.add(m); return m; };
const drops = many(new THREE.CapsuleGeometry(.02, .2, 4, 8), '#a9ccff'), rings = many(new THREE.TorusGeometry(1, .09, 8, 32).rotateX(Math.PI / 2), '#d5e6ff'), put = new THREE.Object3D();

export const competition = {
  root, box: { w: 5.2, h: 5.75 }, hero: HERO, badge: { x: -1.75, y: FLOOR + .82, z: 1, s: 1.05 }, targets: [tilt],
  make: () => ({ open: 1, k: 1, vk: 0, lean: 0, vlean: 0 }),
  step(q, { held, dx, hits }) { for (const _ of hits) q.open = 1 - q.open; spring(q, 'k', q.open, 120, 11); spring(q, 'lean', held === 0 ? clamp(dx / POLE, -.28, .22) : 0, 60, 6); },
  say: q => q.open ? 'Close the umbrella' : 'Open the umbrella',
  draw(q, { show, t }) {
    const k = clamp(q.k, 0, 1.12) * ease((show - .3) / .7), wide = lerp(.17, 1, k), a = LEAN - q.lean; tilt.rotation.z = a; dome.scale.set(wide, lerp(2.1, 1, k), wide);
    const top = { x: BASE.x - POLE * Math.sin(a), y: FLOOR + POLE * Math.cos(a) };      // ยอดร่ม
    rain.forEach((d, i) => {
      const gap = Math.hypot(d.x - top.x, d.z - BASE.z) / (R * wide), under = Math.abs(d.x - HERO.x);
      const stop = gap < 1 ? top.y - RISE * gap * gap + (d.x - top.x) * Math.sin(a) : under < .5 && d.z === 0 ? HERO.y + 1.75 : under < 1.25 && d.z === 0 ? HERO.y + .5 : FLOOR + .05 - d.z * .1;
      const y = CEIL - (t / 10 * d.laps + d.off) % 1 * (CEIL - FLOOR + 1), past = (stop - y) / .8;
      put.position.set(d.x, y, d.z); put.scale.setScalar(past < 0 ? 1 : 0); put.updateMatrix(); drops.setMatrixAt(i, put.matrix);
      const ring = past > 0 && past < 1 && Math.abs(d.x) < 2.35 ? .05 + .15 * past : 0; put.position.y = stop + .02; put.scale.set(ring, ring * (1 - past), ring); put.updateMatrix(); rings.setMatrixAt(i, put.matrix);
    });
    drops.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true;
  },
};
