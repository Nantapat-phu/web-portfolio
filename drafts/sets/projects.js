// Projects: ตู้ห้าลิ้นชัก ลิ้นชักละหนึ่งงาน แตะหรือดึงลิ้นชักแล้วของในนั้นขึ้นมาตั้งบนหลังตู้ และข้อความเปลี่ยนตาม
import { THREE, clamp, lerp } from '../kit.js';
import { add, soft, YELLOW, NAVY, WHITE } from '../cast.js';
import { spring, label, brick, slab } from './parts.js';
const NAMES = ['Money Pocker', 'Thai Ticket Major', 'Ananta Airport', 'SAITOR', 'BookMatch'];      // ลำดับเดียวกับ PROJECTS ใน d.js
const WIDE = 2.6, DEEP = 1.7, HIGH = .6, FLOOR = -2.3, TOP = HIGH * NAMES.length + .2, X = 1.25, TURN = -.3, OPEN = .58;

const root = new THREE.Group(), stand = new THREE.Group(), white = new THREE.Color(WHITE), yellow = new THREE.Color(YELLOW); root.add(stand); stand.position.y = FLOOR; stand.rotation.x = .07;
slab(stand, 2.75, 1.7, '#1746c4');
const cabinet = new THREE.Group(); stand.add(cabinet); cabinet.position.x = X; cabinet.rotation.y = TURN;
const shell = soft('#8cbcff'), dark = soft('#5b93ea'), part = (w, h, d, x, y, z, m = shell) => brick(cabinet, w, h, d, m, .05, .04).position.set(x, y, z);
for (const k of [-1, 1]) part(.12, TOP, DEEP, k * (WIDE / 2), TOP / 2, 0);
part(WIDE + .12, .14, DEEP + .04, 0, TOP - .03, 0); part(WIDE, .12, DEEP, 0, .06, 0); part(WIDE, TOP - .1, .08, 0, TOP / 2, -DEEP / 2 + .06, dark);
const drawers = NAMES.map((name, i) => {
  const g = new THREE.Group(), paint = soft(WHITE), tray = soft('#d3e6ff'), y = TOP - .13 - HIGH * (i + .5), box = (w, h, d, x, dy, z) => add(g, new THREE.BoxGeometry(w, h, d), tray, x, dy, z);
  brick(g, WIDE - .14, HIGH - .05, .14, paint, .06, .035).position.z = DEEP / 2;
  box(WIDE - .3, .05, DEEP - .3, 0, -.22, 0); for (const k of [-1, 1]) box(.05, .36, DEEP - .3, k * (WIDE / 2 - .17), -.06, 0); box(WIDE - .3, .36, .05, 0, -.06, -DEEP / 2 + .2);      // กล่องข้างในที่เห็นตอนดึงออก
  const word = label(name, WIDE - .3, .34, NAVY, .92); word.position.set(0, .07, DEEP / 2 + .085); g.add(word);
  add(g, new THREE.CapsuleGeometry(.045, .42, 8, 16).rotateZ(Math.PI / 2), soft(NAVY), 0, -.17, DEEP / 2 + .11);
  g.position.y = y; cabinet.add(g); return { g, paint, y };
});

export const projects = {
  root, box: { w: 5.4, h: 5.35 }, hero: { x: -1.42, y: FLOOR + 1.28, s: .8, ry: .22 }, targets: drawers.map(d => d.g),
  make: () => ({ lids: NAMES.map((_, i) => ({ z: i ? 0 : OPEN, vz: 0 })) }),
  // คืนเลขงานที่ถูกเลือก (ถ้ามี)
  step(q, { held, dx, dy, hits, sel }) {
    let pick;
    q.lids.forEach((d, i) => { const pull = held === i ? clamp(-dy - dx * .3, -.7, 1) : 0; if (pull > .35) pick = i; spring(d, 'z', clamp((i === sel ? OPEN : 0) + pull, 0, 1.15), 150, 15); });
    for (const i of hits) if (i >= 0) { pick = i; q.lids[i].vz += i === sel ? 5 : 0; }
    return pick;
  },
  // ของขึ้นจากลิ้นชัก i ไปตั้งบนหลังตู้ k = 0..1
  spot: (i, k) => { const z = lerp(DEEP * .75, .1, k); return { x: X + Math.sin(TURN) * z, y: lerp(FLOOR + drawers[i].y, FLOOR + TOP + .86, k), z: z + .4 * Math.sin(Math.PI * k), s: 1.18 }; },
  draw(q) { drawers.forEach((d, i) => { const z = q.lids[i].z; d.g.position.z = z; d.paint.color.lerpColors(white, yellow, clamp(z / OPEN, 0, 1)); }); },
};
