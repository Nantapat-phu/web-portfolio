// About: หกวิชาในข้อความเป็นบล็อกไม้ที่รับดาวไว้ข้างบน ดึงบล็อกแล้วกองโยก ปล่อยแล้วเข้าที่
import { THREE, clamp } from '../kit.js';
import { soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { spring, label, brick, slab } from './parts.js';
const ROWS = [[['Python', 1.42, BLUE, WHITE], ['Java', 1.12, YELLOW, NAVY], ['Databases', 1.82, WHITE, NAVY]], [['Statistics', 1.72, YELLOW, NAVY], ['Networks', 1.72, BLUE, WHITE]], [['Software engineering', 3.1, NAVY, WHITE]]];
const TALL = .8, DEEP = 1.2, FLOOR = -2.8, TOP = FLOOR + TALL * ROWS.length;

const root = new THREE.Group(), pile = new THREE.Group(); root.add(pile); pile.position.y = FLOOR; pile.rotation.set(.1, .2, 0);
slab(pile, 2.5, 1.35, WHITE);
const blocks = ROWS.flatMap((row, r) => { let x = -row.reduce((n, b) => n + b[1], 0) / 2; return row.map(([text, w, color, ink]) => {
  const g = new THREE.Group(), word = label(text, w - .2, .56, ink, .74); brick(g, w - .03, TALL - .02, DEEP, soft(color)); word.position.z = DEEP / 2 + .012; g.add(word); pile.add(g);
  const home = [x + w / 2, TALL * (r + .5)]; x += w; return { g, r, home };
}); });
const row = r => blocks.flatMap((b, i) => b.r === r ? [i] : []), mean = (q, r, key) => r < 0 ? 0 : row(r).reduce((n, i) => n + q[i][key], 0) / row(r).length;

export const about = {
  root, box: { w: 5.3, h: 6.75 }, hero: { x: 0, y: TOP + 1.46, s: .95, ry: .15 }, badge: { x: 1.95, y: .55, z: .5, s: .95 }, targets: blocks.map(b => b.g),
  make: () => blocks.map(() => ({ x: 0, y: 0, z: 0, a: 0, vx: 0, vy: 0, vz: 0, va: 0 })),
  step(q, { held, dx, dy, hits }) {
    for (const i of hits) blocks.forEach((b, j) => { if (i < 0) { q[j].vx += (b.r % 2 ? -1 : 1) * 6; q[j].va += (b.r % 2 ? 1 : -1) * 1.5; } else if (i === j) { q[j].vz += 9; q[j].vy += 3; } });      // -1 = ปุ่มเขย่าทั้งกอง
    blocks.forEach((b, i) => {
      const o = q[i], mine = held === i, pull = mine ? Math.min(1, Math.hypot(dx, dy)) : 0;
      spring(o, 'x', mine ? clamp(dx, -1.5, 1.5) : .55 * mean(q, b.r - 1, 'x')); spring(o, 'y', mine ? clamp(dy, -.1, 1.1) : .6 * Math.max(0, mean(q, b.r - 1, 'y')));
      spring(o, 'z', pull * .9); spring(o, 'a', -.09 * o.vx, 90, 7); if (o.y < -.03) { o.y = -.03; o.vy = Math.abs(o.vy) * .3; }
    });
  },
  ride: q => ({ x: q.at(-1).x * .9, y: Math.max(0, q.at(-1).y) }),      // ดาวโยกตามบล็อกบนสุด
  draw(q) { blocks.forEach((b, i) => { const o = q[i]; b.g.position.set(b.home[0] + o.x, b.home[1] + o.y, o.z); b.g.rotation.set(0, 0, o.a); }); },
};
