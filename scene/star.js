// The main character: a five-point star with soft short fur. The lower two points are legs, the side two are arms, and they move by bending the skin itself
import { THREE, H, clamp, lerp } from './kit.js';
import { fur, blob, tube, puff, ink, add, soft, YELLOW, NAVY, WHITE } from './cast.js';
const TAU = Math.PI * 2, U = 220, ROWS = 44, BURSTS = 4, EACH = 7, LIFE = 1.25, ss = THREE.MathUtils.smoothstep;
const TIPS = [90, 18, 162, -56, -124].map(d => d * Math.PI / 180), LONG = [1.16, 1.2, 1.2, 1.24, 1.24];      // head, right arm, left arm, right leg, left leg (as the viewer sees them)
const rim = a => { let r = .74; TIPS.forEach((t, i) => { const d = Math.atan2(Math.sin(a - t), Math.cos(a - t)); r += (LONG[i] - .74) * Math.exp(-((d / .37) ** 2)); }); return r; };
export const outline = () => Array.from({ length: U }, (_, i) => { const a = i / U * TAU; return new THREE.Vector2(rim(a) * Math.cos(a), rim(a) * Math.sin(a)); });

// Six-panel cap: each panel bulges, seams sink in, the brim is thick and curves down at both sides
function hat() {
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: '#eeb014', roughness: .82, side: THREE.DoubleSide }), stitch = new THREE.MeshStandardMaterial({ color: '#b97a06', roughness: .9 }), trim = new THREE.MeshStandardMaterial({ color: '#16307e', roughness: .75 });
  const crown = (a, v, out = 0) => { const d = Math.abs(((a / TAU * 6 + 600.5) % 1) - .5), low = Math.cos(v), k = low ** .62 * (.475 + .03 * Math.sin(Math.PI * Math.min(d * 2, 1)) * Math.sin(v * 1.6 + .3) - .034 * Math.exp(-((d / .055) ** 2)) * Math.min(1, low * 3)) + out;
    return [k * Math.sin(a), .56 * Math.sin(v) ** .9 + out * Math.sin(v), k * 1.13 * Math.cos(a)]; };
  const grid = (n, m, at) => { const p = [], t = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { p.push(...at(i / n, j / m)); if (i < n && j < m) { const b = j * (n + 1) + i; t.push(b, b + 1, b + n + 1, b + 1, b + n + 2, b + n + 1); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setIndex(t); o.computeVertexNormals(); return o; };
  add(g, grid(192, 40, (u, v) => crown(u * TAU, v * Math.PI / 2 * .999)), cloth);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; for (const k of [-1, 1]) add(g, tube(Array.from({ length: 12 }, (_, n) => crown(a + k * .11, .03 + n / 11 * 1.2, .003)), .006), stitch);
    const hole = add(g, new THREE.TorusGeometry(.024, .011, 8, 20), stitch); hole.position.set(...crown(a + TAU / 12, .92, .004)); hole.lookAt(hole.position.clone().multiplyScalar(2)); }
  blob(g, trim, 0, .565, 0, .07, .04, .07);
  add(g, tube(Array.from({ length: 40 }, (_, i) => crown(i / 40 * TAU, .02, .004)), .026, true), trim);
  const WIDE = 1, visor = (v, t, h) => { const u = .5 - .5 * Math.cos(Math.PI * v), a = (u * 2 - 1) * WIDE, k = t * Math.max(0, Math.cos(a / WIDE * Math.PI / 2)) ** .55, r = .46 + .4 * k, x = r * Math.sin(a); return [x * 1.04, .015 + h - .05 * k - .42 * x * x * (.35 + .65 * k), r * 1.13 * Math.cos(a)]; };
  add(g, grid(72, 28, (u, v) => { const q = v * TAU, t = .5 - .5 * Math.cos(q); return visor(u, t, .026 * Math.sign(Math.sin(q)) * Math.abs(Math.sin(q)) ** .5); }), cloth);
  const line = (t, h, r, m) => add(g, tube(Array.from({ length: 49 }, (_, i) => visor(i / 48, t, h)), r), m); line(1, 0, .024, trim); for (const t of [.3, .5, .7]) line(t, .027, .005, stitch);
  // PM on the front: two thick padded letters. They stand clear of the cloth like a sewn-on patch. Only P turns with the crown: the cap sits to one side, so M already faces the viewer, and turning it too makes it lean
  const at = p => new THREE.Vector2(...p), P = new THREE.Shape([[-.095, -.13], [-.03, -.13], [-.03, -.05], [.015, -.05]].map(at)); P.absarc(.015, .0425, .0925, -Math.PI / 2, Math.PI / 2); P.lineTo(-.095, .135);
  P.holes.push(new THREE.Path([[-.024, .012], [-.024, .073], [.01, .073]].map(at)).absarc(.01, .0425, .0305, Math.PI / 2, -Math.PI / 2, true));
  const M = [[-.13, -.13], [-.07, -.13], [-.07, .02], [0, -.075], [.07, .02], [.07, -.13], [.13, -.13], [.13, .135], [.08, .135], [0, .03], [-.08, .135], [-.13, .135]];
  for (const [shape, x, turn] of [[P, -.145, -.28], [M, .125, 0]]) { const m = add(g, puff(shape, .1, .02), soft('#16307e'), x, .26, .525); m.scale.set(.84, .92, 1); m.rotation.set(-.3, turn, 0, 'YXZ'); }
  return g;
}
// A smile with a tongue, matte like felt to go with the fur
const LIP = [[-.2, .035], [-.1, .002], [0, -.008], [.1, .002], [.2, .035], [.18, -.08], [.1, -.17], [0, -.2], [-.1, -.17], [-.18, -.08]];
function mouth(g) {
  const felt = color => new THREE.MeshStandardMaterial({ color, roughness: .95 }), pink = felt('#e8737c'), dark = felt('#2a0f1e');
  const lip = new THREE.CatmullRomCurve3(LIP.map(p => new THREE.Vector3(...p, .035)), true).getSpacedPoints(80), mid = lip.reduce((c, p) => c.addScaledVector(p, 1 / lip.length), new THREE.Vector3());
  const bottom = Math.min(...lip.map(p => p.y)), floor = x => { let y = 1; for (let i = 0; i < 80; i++) { const a = lip[i], b = lip[i + 1]; if ((a.x - x) * (b.x - x) <= 0) y = Math.min(y, lerp(a.y, b.y, a.x === b.x ? 0 : (x - a.x) / (b.x - a.x))); } return y === 1 ? 0 : y; };
  // Inside of the mouth: dark above, warmer below, no heavy outline
  const bowl = [], tint = [], fan = [], deep = new THREE.Color('#1f0a18'), warm = new THREE.Color('#6b1c2e'), mix = new THREE.Color();
  for (let j = 0; j <= 10; j++) for (const [i, p] of lip.entries()) { const t = j / 10, y = lerp(mid.y, p.y, t); bowl.push(lerp(mid.x, p.x, t), y, .012 + .023 * t ** 3); mix.lerpColors(deep, warm, ss(y / bottom, .3, 1)); tint.push(mix.r, mix.g, mix.b); if (j < 10 && i < 80) { const b = j * 81 + i; fan.push(b, b + 81, b + 1, b + 1, b + 81, b + 82); } }
  const hollow = new THREE.BufferGeometry(); hollow.setAttribute('position', new THREE.Float32BufferAttribute(bowl, 3)); hollow.setAttribute('color', new THREE.Float32BufferAttribute(tint, 3)); hollow.setIndex(fan);
  g.add(new THREE.Mesh(hollow, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }))); add(g, tube(lip.slice(0, 80).map(p => [p.x, p.y, p.z]), .009, true), dark);
  // The tongue is one round hill, trimmed to the lower lip
  const hill = new THREE.SphereGeometry(1, 48, 32).scale(.125, .095, .032).translate(0, -.19, .018), v = hill.attributes.position;
  for (let i = 0; i < v.count; i++) v.setY(i, Math.max(v.getY(i), floor(v.getX(i)) + .008)); hill.computeVertexNormals(); add(g, hill, pink);
}
export function star() {
  const root = new THREE.Group(), rest = [], index = [];

  for (let j = 0; j <= ROWS; j++) { const p = (j / ROWS - .5) * Math.PI, s = Math.max(.004, Math.cos(p));
    for (let i = 0; i < U; i++) { const a = i / U * TAU, r = rim(a) * s; rest.push(r * Math.cos(a), r * Math.sin(a), .6 * Math.sin(p));
      if (j < ROWS) { const b = j * U + i, c = j * U + (i + 1) % U; index.push(b, c, b + U, c, c + U, b + U); } } }
  const g = new THREE.BufferGeometry(), pos = new THREE.Float32BufferAttribute(rest, 3); g.setAttribute('position', pos); g.setIndex(index); g.computeVertexNormals();
  // How much each point moves: nothing at the root, fully at the tip
  const parts = TIPS.map(t => { const dx = Math.cos(t), dy = Math.sin(t), w = []; for (let i = 0; i < rest.length; i += 3) { const along = rest[i] * dx + rest[i + 1] * dy, off = Math.abs(rest[i] * dy - rest[i + 1] * dx); w.push(ss(along, .42, .95) * (1 - ss(off, .4, .7))); } return { x: dx * .5, y: dy * .5, w }; });
  // The waving arm turns as one piece from the shoulder; a short bend looks strong instead of limp
  const [ax, ay] = [Math.cos(TIPS[1]), Math.sin(TIPS[1])], arm = parts[1].w.map((_, n) => { const x = rest[n * 3], y = rest[n * 3 + 1]; return ss(x * ax + y * ay, .54, .86) * (1 - ss(Math.abs(x * ay - y * ax), .46, .72)); }), joint = [ax * .66, ay * .66];
  const doll = fur(root, g, '#d9d6d1', 0, 0, 0, .042, 74, [.84, .84, .86]); doll.children[0].receiveShadow = true;      // the brim casts a shadow on the forehead

  const face = new THREE.Group(); root.add(face); face.position.set(0, .1, .63);
  const eyes = [-1, 1].map(k => { const e = new THREE.Group(); e.position.x = k * .23; face.add(e); blob(e, ink, 0, 0, 0, .085, .115, .06); blob(e, soft(WHITE), .025, .045, .052, .024); return e; });
  const brows = [-1, 1].map(k => { const b = add(face, new THREE.CapsuleGeometry(.036, .14, 8, 16).rotateZ(Math.PI / 2), ink, k * .24, .2, .02); return b; });
  const smile = [-1, 1].map(k => { const a = add(face, new THREE.TorusGeometry(.09, .027, 12, 32, Math.PI), ink, k * .23, -.03, .03); for (const e of [-1, 1]) blob(a, ink, e * .09, 0, 0, .027); return a; });   // smiling eyes
  const smirk = add(face, tube([[-.11, -.2, 0], [-.03, -.235, .012], [.07, -.215, .012], [.15, -.14, 0]], .02), ink); blob(smirk, ink, -.11, -.2, 0, .02); blob(smirk, ink, .15, -.14, 0, .02);
  const grin = new THREE.Group(); grin.position.set(0, -.185, 0); face.add(grin);
  mouth(grin);

  const cap = new THREE.Group(), worn = hat(); cap.add(worn); worn.rotation.set(.2, 0, 0, 'YXZ'); root.add(cap);          // tipped back a little, the letters face the front

  // Little stars that burst out on a tap; enough for four quick taps
  const pops = new THREE.Group(), five = puff(Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * TAU / 10, r = i % 2 ? .5 : .95; return [r * Math.cos(a), r * Math.sin(a)]; }), .16, .16), tints = [soft(YELLOW), soft(WHITE), soft('#8cbcff')];
  const stars = Array.from({ length: BURSTS * EACH }, (_, i) => { const m = add(pops, five, tints[i % 3]); m.castShadow = false; m.visible = false; return m; });

  return { root, update(s) {
    const bend = [s.head, s.armR, s.armL, s.legR, s.legL], a = pos.array; a.set(rest);
    if (s.wave || s.reach) arm.forEach((w, n) => { if (w < .001) return; const i = n * 3, q = s.wave * w, c = Math.cos(q), d = Math.sin(q), x = a[i] - joint[0] + ax * s.reach * w, y = a[i + 1] - joint[1] + ay * s.reach * w; a[i] = joint[0] + x * c - y * d; a[i + 1] = joint[1] + x * d + y * c; });
    parts.forEach((p, k) => { const v = bend[k]; for (let i = 0, n = 0; i < a.length; i += 3, n++) { const w = p.w[n]; if (w < .001) continue; const q = v * w, c = Math.cos(q), d = Math.sin(q), x = a[i] - p.x, y = a[i + 1] - p.y; a[i] = p.x + x * c - y * d; a[i + 1] = p.y + x * d + y * c; } });
    pos.needsUpdate = true; g.computeVertexNormals(); g.boundingSphere = null;
    const c = Math.cos(s.head), d = Math.sin(s.head), push = s.push;        // only raised arms or dancing push the cap; it stays put while waving
    cap.position.set(-.22 * d, .5 + .22 * c + s.lid + push * .15, 0); cap.rotation.z = .02 + push * .16 + s.head + s.lid * .5;
    face.position.x = s.gaze.x * .13; face.position.y = .1 + s.gaze.y * .07;
    eyes.forEach((e, k) => { const shut = s.happy > .5 || (k === 1 && s.wink > .6); e.visible = !shut; smile[k].visible = shut; e.scale.set(1 + s.wow * .18, Math.max(.1, (1 + s.wow * .18) * (1 - (k ? s.wink : 0)) * (1 - s.blink)), 1); });
    brows[0].position.y = .2 + s.wow * .07; brows[0].rotation.z = .06 + s.wow * .12; brows[1].position.y = .245 + s.brow * .06 + s.wow * .04; brows[1].rotation.z = -.1 - s.brow * .12 - s.wow * .08;
    smirk.visible = s.joy < .4; grin.visible = !smirk.visible; grin.scale.set(.75 + .25 * s.joy, clamp(s.joy, .2, 1), 1);
  }, burst(s) {
    stars.forEach((m, i) => {
      const b = s.bursts[Math.floor(i / EACH)], n = i % EACH; m.visible = !!b; if (!b) return;
      const h = k => { const v = Math.sin((b.n * EACH + n) * 12.9 + k * 78.2) * 43758.5; return v - Math.floor(v); }, a = lerp(-.05, Math.PI + .05, (n + .2 + .6 * h(1)) / EACH), out = 1 - Math.exp(-5 * b.t), r = .7 + (.55 + .35 * h(2)) * out;
      m.position.set(r * Math.cos(a), .1 + r * Math.sin(a) * 1.15 + .45 * b.t * b.t, .85); m.rotation.set(0, .5 * Math.sin(b.t * 6 + n), (h(3) - .5) * 3 * b.t + h(4));
      m.scale.setScalar(Math.max(.001, (.08 + .08 * h(5)) * ss(b.t, 0, .14) * (1 + .5 * (1 - ss(b.t, .1, .3))) * (1 - ss(b.t, .85, LIFE))));
    });
  }, cap, pops };
}

// ---- Poses ----
export const TRICKS = { flip: 1.1, dance: 2.4, wink: 1.3 };
const ORDER = Object.keys(TRICKS), hump = (k, a, b, c, d) => ss(k, a, b) * (1 - ss(k, c, d));
export const rest = () => ({ x: 0, y: 0, vx: 0, vy: 0, held: 0, far: 0, trick: '', k: 0, next: 0, lookX: 0, lookY: 0, eye: [0, 0, 0], lagX: 0, lagY: 0, bursts: [], pokes: 0, happy: 0 });
export function live(s, input, event, reach, low) {
  const held = input.held === 0;
  if (event === 'poke') { s.bursts = [...s.bursts, { t: 0, n: s.pokes++ }].slice(-BURSTS); s.happy = 1.5; if (!s.trick) { event = ORDER[s.next]; s.next = (s.next + 1) % ORDER.length; } }
  if (TRICKS[event] && !s.trick) { s.trick = event; s.k = 0; }
  if (s.trick) { s.k += H / TRICKS[s.trick]; if (s.k >= 1) { s.trick = ''; s.k = 0; } }
  s.happy = Math.max(0, s.happy - H); s.bursts = s.bursts.map(b => ({ ...b, t: b.t + H })).filter(b => b.t < LIFE);
  s.far = held ? Math.max(s.far, Math.hypot(input.dx, input.dy)) : 0;
  const lift = held && s.far > .12, [k, d] = lift ? [240, 22] : [130, 6.5]; s.held += (lift - s.held) * (1 - Math.exp(-H / .07));
  s.vx += (k * ((lift ? clamp(input.dx, -reach[0], reach[0]) : 0) - s.x) - d * s.vx) * H; s.vy += (k * ((lift ? clamp(input.dy, -reach[1], reach[1]) : 0) - s.y) - d * s.vy) * H; s.x += s.vx * H; s.y += s.vy * H;
  if (s.y < low) { s.y = low; s.vy = Math.abs(s.vy) * .45; }
  const g = 1 - Math.exp(-H / .09); s.lagX += (s.vx - s.lagX) * g; s.lagY += (s.vy - s.lagY) * g;
  s.lookX += ((input.near ? clamp(input.x / 3, -1, 1) : 0) - s.lookX) * g; s.lookY += ((input.near ? clamp(input.y / 2.4, -1, 1) : 0) - s.lookY) * g;
  // eye: where the pointer is and how much the star cares (0 when there is none). It glides, so the head never snaps
  if (input.look) { const e = s.eye[2] < .02 ? 1 : g; s.eye[0] += (input.look[0] - s.eye[0]) * e; s.eye[1] += (input.look[1] - s.eye[1]) * e; } s.eye[2] += ((input.look ? 1 : 0) - s.eye[2]) * g;
}
// Returns lift, tilt and stretch (in character units) and sets the limbs and face
//   greet wave, cheer arms up, walk step -1..1, calm 1 = stand still, gaze where to look
export function pose(hero, s, { greet = 1, cheer = 0, walk = 0, calm = 0, gaze = { x: 0, y: 0 } } = {}) {
  const w = Math.PI / 5 * s.t, q = s.k, flip = s.trick === 'flip', dance = s.trick === 'dance' ? hump(q, 0, .1, .88, 1) : 0, wink = s.trick === 'wink' ? hump(q, 0, .15, .8, 1) : 0, free = s.idle * (s.trick ? 0 : 1) * (1 - calm);
  const air = flip ? Math.sin(Math.PI * clamp((q - .18) / .6, 0, 1)) : 0, crouch = flip ? hump(q, 0, .12, .15, .24) + .8 * hump(q, .76, .82, .86, 1) : 0, beat = Math.sin(q * TAU * 5), kick = s.held * Math.sin(s.t * TAU * 3), up = Math.max(air, cheer);
  const squash = clamp(1 - .24 * crouch + .012 * Math.sin(w * 4) * free + .07 * dance * Math.abs(beat) + s.vy * .02, .72, 1.2), may = s.idle * (1 - s.held) * (1 - calm) * greet * (s.trick ? Math.max(1 - ss(q, 0, .12), ss(q, .88, 1)) : 1);      // no arm jerk when tapped or lifted mid-wave
  // The wave: dip the arm a little, raise and hold, three snappy swings, then lower it
  const hello = hump(s.t, .55, 1, 2.7, 3.4) * may, dip = hump(s.t, .3, .5, .52, .75) * may, sway = hump(s.t, .85, 1.15, 2.4, 2.9) * may, snap = Math.tanh(1.7 * Math.sin((s.t - .9) * TAU * 1.7)) / Math.tanh(1.7);
  const swing = clamp(s.lagX * .09, -.6, .6), drop = clamp(s.lagY * .09, -.6, .6), happy = wink ? 0 : ss(s.happy, 0, .12);
  hero.update({ push: clamp(1.05 * up + .75 * dance * beat + .5 * s.held + .35 * kick, 0, 1), head: swing * .7 + .1 * dance * beat, armR: .06 * Math.sin(w * 3) * free - drop + 1.05 * up + .75 * dance * beat + .5 * s.held + .35 * kick - .4 * walk - .14 * dip, wave: .2 * hello + .2 * sway * snap, reach: .16 * hello, armL: .16 * hello - (.06 * Math.sin(w * 3 + 1) * free - drop + 1.05 * up - .75 * dance * beat + .5 * s.held - .35 * kick + .4 * walk) + .5 * wink,
    legR: -swing + .4 * kick + .28 * dance * Math.max(0, beat) - .35 * air + .4 * walk, legL: -swing + .4 * kick + .28 * dance * Math.min(0, beat) + .35 * air + .4 * walk,
    lid: .22 * air + clamp(-s.lagY * .02, 0, .2) + .05 * dance * Math.abs(beat), gaze, wow: s.held, joy: Math.max(air, dance, s.held, cheer, happy), wink, happy, brow: Math.max(wink, hump(s.t, 5, 5.2, 6.4, 6.6) * free, hello), blink: s.held || s.trick || calm ? 0 : Math.max(...[3.6, 7.8, 8.1].map(b => hump(s.t, b - .07, b, b, b + .07))) });
  hero.burst(s);
  return { x: .1 * dance * beat, y: 1.05 * air + .1 * dance * Math.abs(beat) + 1.15 * (squash - 1), squash, tilt: -s.lagX * .045 + .12 * dance * beat + .04 * Math.sin(w * 2) * free + .13 * hello - .03 * dip - .02 * sway * snap - TAU * ss(q, .2, .76) * flip, turn: .12 * Math.sin(w) * free };
}
