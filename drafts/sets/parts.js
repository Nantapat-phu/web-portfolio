// ชิ้นส่วนที่ฉากของทุกหน้าใช้ร่วมกัน
//
// ฉากหนึ่งหน้า (about.js, projects.js, ...) คืนของหน้าตาเดียวกันเสมอ:
//   root     กลุ่ม 3D ของฉาก จุด 0,0 คือกลางพื้นที่ว่างข้างข้อความ
//   box      ขนาดพื้นที่ที่ฉากต้องใช้ (หน่วยของฉาก) d.js ย่อขยายให้พอดีจอเอง
//   hero     ดาวยืนตรงไหน ขนาดเท่าไร หันกี่เรเดียน
//   badge    ไอคอนประจำหน้าอยู่ตรงไหน
//   targets  ชิ้นที่แตะหรือลากได้
//   make()   สถานะเริ่มต้น เป็นตัวเลขล้วน
//   step(q, { held, dx, dy, hits, paused })   ขยับสถานะหนึ่งก้าวเวลา
//   draw(q, { show, t, idle })                จัดวางของตามสถานะ
import { THREE, H } from '../kit.js';
import { add, puff, soft } from '../cast.js';
import { round } from '../icons.js';

export const ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
// สปริง: ดึงค่า q[key] เข้าหา to โดยเก็บความเร็วไว้ใน q['v' + key]
export function spring(q, key, to, stiff = 130, damp = 9) { const v = 'v' + key; q[v] += (stiff * (to - q[key]) - damp * q[v]) * H; q[key] += q[v] * H; }

// แผ่นตัวหนังสือ วาดด้วยฟอนต์ของเว็บ แล้ววาดซ้ำเมื่อฟอนต์โหลดเสร็จ
export function label(text, w, h, color, size = .5) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), map = new THREE.CanvasTexture(c); c.width = Math.round(w * 256); c.height = Math.round(h * 256); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const write = () => {
    x.clearRect(0, 0, c.width, c.height); x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = c.height * size;
    x.font = `700 ${px}px Gabarito, sans-serif`; px *= Math.min(1, c.width * .9 / x.measureText(text).width); x.font = `700 ${px}px Gabarito, sans-serif`; x.fillText(text, c.width / 2, c.height * .53); map.needsUpdate = true;
  };
  write(); document.fonts.load('700 64px Gabarito').then(write, () => {});
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false }));
}
// กล่องขอบมนแบบของเล่นไวนิล ขนาดจริงรวมขอบแล้ว
export const brick = (g, w, h, d, material, r = .12, bevel = .06) => add(g, puff(round(w - bevel * 2, h - bevel * 2, r), d - bevel * 2, bevel), material);
// พื้นกลมหนาให้ฉากยืน
export const slab = (g, rx, rz, color, y = 0, thick = .22) => { const m = add(g, new THREE.CylinderGeometry(1, 1, thick, 96).translate(0, -thick / 2, 0), soft(color), 0, y, 0); m.scale.set(rx, 1, rz); m.castShadow = false; return m; };
