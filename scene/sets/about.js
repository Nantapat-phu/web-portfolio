// About: the courses are the blocks the star stands on. Pull one and the tower sways; let go and it settles.
import { THREE, clamp } from '../kit.js';
import { soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { spring, label, brick, podium, pop } from './parts.js';
const ROWS = [
  [['Python', 1.35, BLUE, WHITE], ['Java', .98, YELLOW, NAVY], ['Algorithms', 1.85, WHITE, NAVY], ['Web', .98, BLUE, WHITE]],
  [['Databases', 1.75, YELLOW, NAVY], ['Networks', 1.55, WHITE, NAVY], ['Statistics', 1.5, NAVY, WHITE]],
  [['Operating systems', 2.55, BLUE, WHITE], ['E-commerce', 1.8, YELLOW, NAVY]],
  [['Software engineering', 3.1, NAVY, WHITE]]];
const TALL = .68, DEEP = 1.1, FLOOR = -2.8, TOP = FLOOR + TALL * ROWS.length;

const root = new THREE.Group(), pile = new THREE.Group(); root.add(pile); pile.position.y = FLOOR; pile.rotation.set(.1, .2, 0);
const base = podium(pile, 2.95, 1.35, { floor: WHITE, rim: BLUE, line: YELLOW, stripe: BLUE });
const blocks = ROWS.flatMap((row, r) => { let x = -row.reduce((n, b) => n + b[1], 0) / 2; return row.map(([text, w, color, ink]) => {
  const g = new THREE.Group(), word = label(text, w - .16, .52, ink, .74); brick(g, w - .03, TALL - .02, DEEP, soft(color)); word.position.z = DEEP / 2 + .012; g.add(word); pile.add(g);
  const home = [x + w / 2, TALL * (r + .5)]; x += w; return { g, r, home };
}); });
const row = r => blocks.flatMap((b, i) => b.r === r ? [i] : []), mean = (q, r, key) => r < 0 ? 0 : row(r).reduce((n, i) => n + q[i][key], 0) / row(r).length;

export const about = {
  root, targets: blocks.map(b => b.g),
  look: () => ({ area: 'beside', box: { w: 6.1, h: 6.8 }, hero: { x: 0, y: TOP + 1.42, s: .92 }, badge: { x: 2.1, y: 1.0, z: .5, s: .95 } }),
  make: () => blocks.map(() => ({ x: 0, y: 0, z: 0, a: 0, vx: 0, vy: 0, vz: 0, va: 0 })),
  step(q, { held, dx, dy, hits }) {
    for (const i of hits) blocks.forEach((b, j) => { if (i < 0) { q[j].vx += (b.r % 2 ? -1 : 1) * 6; q[j].va += (b.r % 2 ? 1 : -1) * 1.5; } else if (i === j) { q[j].vz += 9; q[j].vy += 3; } });      // -1 is the button: shake them all
    blocks.forEach((b, i) => {
      const o = q[i], mine = held === i, pull = mine ? Math.min(1, Math.hypot(dx, dy)) : 0;
      spring(o, 'x', mine ? clamp(dx, -1.5, 1.5) : .55 * mean(q, b.r - 1, 'x')); spring(o, 'y', mine ? clamp(dy, -.1, 1.1) : .6 * Math.max(0, mean(q, b.r - 1, 'y')));
      spring(o, 'z', pull * .9); spring(o, 'a', -.09 * o.vx, 90, 7); if (o.y < -.03) { o.y = -.03; o.vy = Math.abs(o.vy) * .3; }
    });
  },
  ride: q => ({ x: q.at(-1).x * .9, y: Math.max(0, q.at(-1).y) }),      // the star sways with the top block
  draw(q, { show }) {
    base.scale.set(2.95 * pop(show), 1, 1.35 * pop(show));
    blocks.forEach((b, i) => { const o = q[i], k = pop(show, i + 1, blocks.length + 1); b.g.position.set(b.home[0] + o.x, b.home[1] + o.y + (1 - k) * 1.6, o.z); b.g.rotation.set(0, 0, o.a + (1 - k) * .4 * (i % 2 ? 1 : -1)); b.g.scale.setScalar(Math.min(1, k)); });
  },
};
