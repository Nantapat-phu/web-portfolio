// Competition: the umbrella that people share. Rain really stops at the canopy. Drag to tilt it, tap to fold or open it.
// On wide screens the canopy spans the page and the copy stands under it, out of the rain.
import { THREE, clamp, lerp } from '../kit.js';
import { add, blob, tube, soft, BLUE, YELLOW, NAVY, WHITE } from '../cast.js';
import { ease, spring, podium, pop } from './parts.js';
const UNIT = 2.15, PANELS = 8, TAU = Math.PI * 2;
// r: canopy radius, rise: canopy height, flat: how much its depth is squashed, pole: length, base: foot of the pole, lean: resting tilt, rain: how far it falls to each side, sky: where it starts
const WIDE = { r: 4.95, rise: 1.15, flat: .4, pole: 5.6, base: { x: -.55, z: -.75 }, lean: 0, floor: -2.75, slab: [2.75, 1.5, -2.35], rain: 5.6, shelter: { x: -.2, y: 1.45 }, sky: 4.2,
  area: 'full', box: { w: 10.6, h: 6.6 }, hero: { x: -2.05, y: -2.75 + 1.46, s: .95 }, badge: { x: -3.75, y: -1.95, z: 1, s: 1.05 } };
const TALL = { r: 2.15, rise: 1, flat: 1, pole: 4.85, base: { x: 1.3, z: -.75 }, lean: .2, floor: -2.52, slab: [2.6, 1.5, 0], rain: 2.7, shelter: null, sky: 7,
  area: 'beside', box: { w: 5.7, h: 6.4 }, hero: { x: -.55, y: -2.52 + 1.42, s: .92 }, badge: { x: -1.75, y: -1.7, z: 1, s: 1.05 } };

const root = new THREE.Group(), tilt = new THREE.Group(), dome = new THREE.Group(); root.add(tilt); tilt.add(dome);
const ground = podium(root, 2.75, 1.5, { floor: BLUE, rim: NAVY, line: '#8fc0ff', stripe: YELLOW }), foot = add(root, new THREE.CylinderGeometry(.42, .5, .26, 48), soft(NAVY)), pole = add(tilt, new THREE.CylinderGeometry(.065, .065, 1, 24).translate(0, .5, 0), soft(WHITE)), tip = blob(tilt, soft(NAVY), 0, 0, 0, .1, .17, .1);
// Eight cloth panels with a scalloped edge between the ribs, built with a rise of 1
const cloth = (u, v) => { const a = u / PANELS * TAU, dip = Math.sin(Math.PI * (u % 1)), r = UNIT * v * (1 - .05 * dip * v); return [r * Math.sin(a), -v * v + .13 * dip * v ** 3, r * Math.cos(a)]; };
for (let p = 0; p < PANELS; p++) {
  const at = [], face = [], N = 12; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { at.push(...cloth(p + i / N * .9999, j / N)); if (i < N && j < N) { const b = j * (N + 1) + i; face.push(b, b + N + 1, b + 1, b + 1, b + N + 1, b + N + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setIndex(face); g.computeVertexNormals();
  add(dome, g, Object.assign(soft(p % 2 ? WHITE : YELLOW), { side: THREE.DoubleSide }));
  add(dome, tube(Array.from({ length: 9 }, (_, i) => { const [x, y, z] = cloth(p, i / 8); return [x, y + .012, z]; }), .018), soft(NAVY)); blob(dome, soft(NAVY), ...cloth(p, 1), .04);
}
// Rain: each drop's place depends on the time only, so the same time always gives the same picture
const DROPS = 150, noise = n => { const v = Math.sin(n * 127.1) * 43758.5; return v - Math.floor(v); };
const rain = Array.from({ length: DROPS }, (_, i) => ({ u: (i + noise(i)) / DROPS, z: noise(i + 300), off: noise(i + 600), laps: 6 + i % 4 }));
const many = (geometry, color) => { const m = new THREE.InstancedMesh(geometry, new THREE.MeshBasicMaterial({ color }), DROPS); m.frustumCulled = false; m.raycast = () => {}; root.add(m); return m; };
const drops = many(new THREE.CapsuleGeometry(.02, .2, 4, 8), '#2f6fe6'), rings = many(new THREE.TorusGeometry(1, .09, 8, 32).rotateX(Math.PI / 2), '#1b5cff'), put = new THREE.Object3D();

export const competition = {
  root, targets: [tilt], look: narrow => narrow ? TALL : WIDE,
  make: () => ({ open: 1, k: 1, vk: 0, lean: 0, vlean: 0 }),
  step(q, { held, dx, hits }) { for (const _ of hits) q.open = 1 - q.open; spring(q, 'k', q.open, 120, 11); spring(q, 'lean', held === 0 ? clamp(dx / 5, -.2, .2) : 0, 60, 6); },
  say: q => q.open ? 'Close the umbrella' : 'Open the umbrella',
  draw(q, { show, t, narrow, reach, side }) {
    const o = narrow ? TALL : WIDE, grow = pop(show), k = clamp(q.k, 0, 1.12) * ease((show - .3) / .7), r = narrow ? o.r : Math.max(o.r, (reach - o.base.x) / .96), shut = narrow ? .17 : .42 / r, wide = lerp(shut, 1, k), size = r / UNIT, rainy = narrow ? o.rain : Math.max(o.rain, side + .3), a = o.lean - q.lean * (narrow ? 1 : .35), fold = narrow ? 2.1 : 2.7;
    ground.position.set(o.slab[2] + (narrow ? 0 : .55), o.floor, 0); ground.rotation.x = .1; ground.scale.set(o.slab[0] * grow, 1, o.slab[1] * grow); foot.position.set(o.base.x, o.floor + .12, o.base.z); foot.scale.setScalar(grow);
    tilt.position.set(o.base.x, o.floor, o.base.z); tilt.rotation.z = a; pole.scale.set(1, o.pole * Math.min(1.03, grow), 1); tip.position.y = dome.position.y = o.pole * Math.min(1.03, grow); dome.scale.set(size * wide, lerp(fold, o.rise, k), size * lerp(shut, o.flat, k));
    const top = { x: o.base.x - o.pole * Math.sin(a), y: o.floor + o.pole * Math.cos(a) };
    rain.forEach((d, i) => {
      const x = lerp(-rainy, rainy, d.u), by = Math.abs(x - o.hero.x), z = by < 1.3 ? (i % 2 ? -1.1 : 0) : lerp(-1.3, .9, d.z);      // near the star, fall behind it or on it, never across its face
      const gap = Math.hypot(x - top.x, (z - o.base.z) / o.flat) / (r * wide), dry = o.shelter && x > o.shelter.x && x < reach + .2 && gap >= 1;      // no rain across the copy, even with the umbrella folded
      const stop = gap < 1 ? top.y - o.rise * gap * gap + (x - top.x) * Math.sin(a) : dry ? o.shelter.y : by < .5 && z === 0 ? o.hero.y + 1.75 : by < 1.25 && z === 0 ? o.hero.y + .5 : o.floor + .05 - z * .1;
      const y = o.sky - (t / 10 * d.laps + d.off) % 1 * (o.sky - o.floor + 1), past = (stop - y) / .8, land = !dry && (stop > o.floor + .3 || Math.abs(x - ground.position.x) < o.slab[0] * .9);
      put.position.set(x, y, z); put.scale.setScalar(past < 0 ? show : 0); put.updateMatrix(); drops.setMatrixAt(i, put.matrix);
      const ring = land && past > 0 && past < 1 ? (.05 + .15 * past) * show : 0; put.position.y = stop + .02; put.scale.set(ring, ring * (1 - past), ring); put.updateMatrix(); rings.setMatrixAt(i, put.matrix);
    });
    drops.instanceMatrix.needsUpdate = rings.instanceMatrix.needsUpdate = true;
  },
};
