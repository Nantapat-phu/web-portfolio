// Projects: one stage per project. Pick a card and the whole stage changes: ground colour, scenery and copy.
// Everything on a stage is a piece that can be pulled or tapped. The stages are in sets/projects/, one file each.
import { THREE, H, clamp } from '../kit.js';
import { WHITE } from '../cast.js';
import { podium, pop, back, spring, still } from './parts.js';
import { money } from './projects/money.js';
import { tickets } from './projects/tickets.js';
import { airport } from './projects/airport.js';
import { fashion } from './projects/fashion.js';
import { pitch } from './projects/pitch.js';
const STAGES = [money, tickets, airport, fashion, pitch];      // in card order
const LOOKS = [      // colours of the round stage, one line per project
  { floor: '#1746c4', rim: '#0b1f5c', line: '#8fc0ff', stripe: '#ffcf24' },
  { floor: '#ffffff', rim: '#1b5cff', line: '#ffcf24', stripe: '#1b5cff' },
  { floor: '#e8f4ff', rim: '#0b1f5c', line: '#1b5cff', stripe: '#1b5cff' },
  { floor: '#1b5cff', rim: '#ffcf24', line: '#cfe4ff', stripe: '#ffcf24' },
  { floor: '#ffe48a', rim: '#1b5cff', line: '#ffffff', stripe: '#1b5cff' }].map(l => Object.fromEntries(Object.entries(l).map(([k, c]) => [k, new THREE.Color(c)])));
const FLOOR = -2.55, SHIFT = .7;      // SHIFT: where the middle of the scenery is

const root = new THREE.Group(), stand = new THREE.Group(); root.add(stand); stand.position.y = FLOOR; stand.rotation.x = .07;
const base = podium(stand, 2.95, 1.7, { floor: WHITE, rim: WHITE, line: WHITE, stripe: WHITE }), tints = { floor: base.material, ...base.parts };
const groups = STAGES.map(list => { const g = new THREE.Group(); list.forEach(p => g.add(p.m)); g.position.x = SHIFT; stand.add(g); return g; });
const LOOSE = STAGES.flatMap((list, i) => list.flatMap((p, n) => p.reach ? [{ p, i, n }] : []));      // everything that can be touched, in the order of targets

const look = { area: 'beside', box: { w: 6.4, h: 5.9 }, hero: { x: .1, y: FLOOR + 1.36, s: .88 } };
export const projects = {
  root, targets: LOOSE.map(l => l.p.m), look: () => look,
  make: () => ({ sel: 0, stage: STAGES.map(list => list.map(still)) }),
  step(q, { held, dx, dy, hits, sel, paused }) {
    if (sel !== q.sel) { q.sel = sel; if (!paused) q.stage[sel].forEach((o, n) => { if (STAGES[sel][n].reach?.[0]) o.vx += 1.6 + n * .3; }); }      // a small nudge on arrival shows that things are loose
    for (const h of hits) { const l = LOOSE[h]; if (!l) continue; const o = q.stage[l.i][l.n]; if (o.t < (l.p.busy ?? 0)) continue; o.t = 0; o.n++; for (const k in l.p.tap) o[k] += l.p.tap[k]; }
    STAGES.forEach((list, i) => { const all = q.stage[i], mine = held >= 0 && LOOSE[held].i === i ? LOOSE[held].n : -1;
      list.forEach((p, n) => { const o = all[n], [rx, ry] = p.reach ?? [0, 0], pull = n === mine, [stiff, damp] = pull ? [160, 14] : p.feel ?? [130, 9];
        o.t = Math.min(9, o.t + H); spring(o, 'x', pull ? clamp(dx, -rx, rx) : 0, stiff, damp); spring(o, 'y', pull ? clamp(dy, -ry, ry) : 0, stiff, damp); spring(o, 'a', -.06 * o.vx, 90, 7);
      });
      list.settle?.(all, mine);
    });
  },
  draw(q, { show, w, t }) {
    const grow = pop(show); base.scale.set(2.95 * grow, 1, 1.7 * grow); for (const n in tints) { const c = tints[n].color.setRGB(0, 0, 0); w.forEach((k, i) => { const l = LOOKS[i][n]; c.r += l.r * k; c.g += l.g * k; c.b += l.b * k; }); }
    groups.forEach((g, i) => { const k = clamp(w[i] * 1.6 - .6, 0, 1) * show, all = q.stage[i]; g.visible = k > .01; if (!g.visible) return;
      STAGES[i].forEach((p, n) => { const o = all[n]; p.m.position.set(...p.home); p.m.rotation.set(0, 0, 0); p.m.scale.setScalar(Math.max(.001, back(k * 1.5 - n / STAGES[i].length * .5))); if (p.move) p.move(p, o, all, t); else { p.m.position.x += o.x; p.m.position.y += o.y; p.m.rotation.z = o.a; } });
    });
  },
};
