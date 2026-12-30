// The story: the star walks from page to page, the toy icons circle it on the home page, and each page has its own set (sets/*.js).
import { THREE, H, $, scene, camera, run, clamp, lerp } from './kit.js';
import { script, sparkle, puff, soft, chrome, BLUE, YELLOW, NAVY, WHITE } from './cast.js';
import { badges } from './icons.js';
import { star, outline, rest, live, pose } from './star.js';
import { stops, low, DOCK, STAGE } from '../js/stops.js';
import { showProject } from '../js/picker.js';
import { openStamp } from '../js/postcard.js';
import { ease } from './sets/parts.js';
import { about } from './sets/about.js';
import { projects, GROUNDS } from './sets/projects.js';
import { competition } from './sets/competition.js';
import { activities } from './sets/activities.js';
const IDS = ['home', 'about', 'projects', 'competition', 'activities', 'contact'], sections = IDS.map(id => document.getElementById(id));
const PROJECTS = ['coin', 'ticket', 'plane', 'tee', 'football'];      // icon of each project, in card order
const NAMES = Object.keys(badges), HOME = { cap: 1, umbrella: 3, die: 4, mail: 5 }, DOORS = ['cap', 'coin', 'umbrella', 'die', 'mail'], LABEL = { cap: 'About', coin: 'Projects', umbrella: 'Competition', die: 'Activities', mail: 'Contact' };   // which page an icon belongs to; the rest belong to Projects
const near = (c, i) => ease(1 - Math.abs(c - i));
const back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.2 * k ** 3 + 1.2 * k ** 2; };

const hero = star(), BIG = 1.4; scene.add(hero.root, hero.pops, ...NAMES.map(n => badges[n]));
const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: NAVY, transparent: true })); scene.add(shade);
// Intro in seconds: a star-shaped hole opens, the star pops up and waves, a sparkle writes the name, a happy jump, then the letters part into the home page
const INTRO = 5.2, PART = 3.85, HOMEY = 4.3, words = [script('hi'), script('frame')], pen = sparkle(.42), glints = [[-.43, .33, .34], [.44, .3, .44], [-.3, -.36, .5], [.3, -.34, .3]].map(([x, y, r]) => { const m = sparkle(r); m.userData = { x, y }; return m; });
scene.add(...words.map(w => w.root), pen, ...glints); for (const m of [pen, ...glints]) m.castShadow = m.receiveShadow = false;
// A yellow sheet with a star-shaped hole that grows until the whole page shows
const gateShape = new THREE.Shape([[-900, -900], [900, -900], [900, 900], [-900, 900]].map(p => new THREE.Vector2(...p))); gateShape.holes.push(new THREE.Path(outline()));
const gate = new THREE.Mesh(new THREE.ShapeGeometry(gateShape), new THREE.MeshBasicMaterial({ color: YELLOW })); gate.position.z = 3; scene.add(gate);

// Home: the star-shaped cushion, and a name tag for the nearest icon
const rug = new THREE.Mesh(puff(outline().map(p => [p.x, p.y]), .1, .1), soft(YELLOW)); rug.receiveShadow = true; scene.add(rug);
// The sky, drawn entirely in code: thin clouds far away, fluffy ones near (lit from the top left), film grain, and a gap that follows the pointer. Home and Contact share it.
const dots = new Uint8Array(256 * 256); for (let i = 0, r = 7; i < dots.length; i++) { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; dots[i] = (r ^ r >>> 13) & 255; }      // seeded, so always the same grain
const grit = new THREE.DataTexture(dots, 256, 256, THREE.RedFormat); grit.wrapS = grit.wrapT = THREE.RepeatWrapping; grit.minFilter = grit.magFilter = THREE.LinearFilter; grit.needsUpdate = true;
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { grit: { value: grit }, t: { value: 0 }, k: { value: 1 }, ratio: { value: 1 }, dpr: { value: 1 }, look: { value: new THREE.Vector2() }, hand: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D grit; uniform float t, k, ratio, dpr; uniform vec2 look; uniform vec3 hand;
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(grit, (i + f + .5) / 256.).r; }
    const mat2 R = mat2(1.6, 1.2, -1.2, 1.6);
    float fbm(vec2 p, int o) { float s = 0., a = .5; for (int i = 0; i < o; i++) { s += a * n(p); p = R * p + 7.3; a *= .5; } return s; }
    float puffs(vec2 p, int o) { float s = 0., a = .5; for (int i = 0; i < o; i++) { s += a * abs(2. * n(p) - 1.); p = R * p + 3.7 + t * .02; a *= .52; } return s; }      // round tops, sharp creases = fluffy
    float heap(vec2 p, int o) {
      vec2 q = p * vec2(1.5, 2.1) + look * .1 + vec2(t * .02, 0.);
      float want = mix(-.30, .16, smoothstep(.66, .04, p.y - .1 * smoothstep(.2, .8, abs(p.x))));
      return fbm(q * 1.4 + 11., 3) - .44 + want + .55 * (puffs(q * 2.3, o) - .36);
    }
    void main() {
      vec2 p = vec2((v.x - .5) * ratio, v.y), away = p - hand.xy; float hole = hand.z * exp(-dot(away, away) * 22.);
      vec3 c = mix(vec3(.60, .87, .97), vec3(.25, .61, .95), smoothstep(.95, .1, length((p - vec2(.12, .82)) * vec2(.75, 1.05))));
      c += vec3(.22, .16, .08) * exp(-3.2 * length(p - vec2(-.5 * ratio, 1.02)));
      p -= away * hole * .55;
      vec2 w = mat2(.94, .34, -.34, .94) * p * vec2(1., 1.) + look * .03; w += .16 * vec2(n(w * 3. + 4.), n(w * 3.));
      float thin = fbm(w * vec2(2.2, 7.) + vec2(t * .008, 0.), 5) * smoothstep(.35, .75, fbm(w * 2.1 + 30., 2) * 1.35);
      c = mix(c, vec3(.96, .99, 1.), smoothstep(.2, .62, thin) * .6 * (1. - hole));
      float d = heap(p, 6) - hole * .3, a = smoothstep(0., .13, d);
      if (a > 0.) {
        float dark = max(heap(p + vec2(-.018, .03), 4), 0.) + max(heap(p + vec2(-.045, .075), 3), 0.) * .9, lit = exp(-2.6 * dark) * (.72 + .55 * smoothstep(.0, .3, d));
        vec3 m = mix(vec3(.50, .73, .94), vec3(.86, .94, 1.), smoothstep(.12, .5, lit)); m = mix(m, vec3(1., .995, .975), smoothstep(.42, .85, lit));
        c = mix(c, m, a);
      }
      vec2 g = floor(gl_FragCoord.xy / dpr * 1.5) + floor(t * 10.) * vec2(37., 71.);
      c += (texture2D(grit, (g + .5) / 256.).r - .5) * .045;
      gl_FragColor = vec4(c, 1.) * k;
    }` })); sky.frustumCulled = false; sky.renderOrder = -1; scene.add(sky);
const BEADS = 44, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 16, 12), soft('#4d84ff'), BEADS), bead = new THREE.Matrix4(); beads.frustumCulled = false; scene.add(beads);      // the beaded track the icons follow
// Floating toys: they dodge the pointer and can be thrown. [shape, colour, wide x y, narrow x y (share of the screen), depth, size]
const FORM = { ball: () => new THREE.SphereGeometry(1, 48, 32), ring: () => new THREE.TorusGeometry(.72, .3, 24, 64), star: () => puff(outline().map(p => [p.x * .62, p.y * .62]), .12, .2), pill: () => new THREE.CapsuleGeometry(.42, .9, 16, 40) };
const TOYS = [['ball', YELLOW, -.47, -.4, -.5, -.44, 2.4, .85], ['ring', BLUE, .455, .22, .41, .165, -1, .6], ['star', YELLOW, -.45, .22, -.4, .175, -1, .55], ['ball', BLUE, -.33, -.31, -.43, -.165, .8, .26], ['pill', BLUE, .34, -.33, .43, -.16, .8, .36], ['ball', YELLOW, .43, -.24, -.2, -.44, .4, .2]].map(([form, color, x, y, nx, ny, z, r]) => { const m = new THREE.Mesh(FORM[form](), soft(color)); m.castShadow = m.receiveShadow = true; scene.add(m); return { m, x, y, nx, ny, z, r }; });
const toyAt = (o, narrow) => { const h = 2 * (camera.position.z - o.z) * Math.tan(camera.fov * Math.PI / 360); return [(narrow ? o.nx : o.x) * h * camera.aspect, (narrow ? o.ny : o.y) * h]; };
const tag = $('#tag'), intro = $('#home .copy'), spot = new THREE.Vector3();

// One set per page, in the order of IDS. Home and Contact are drawn below.
const SETS = [null, about, projects, competition, activities], PARTS = SETS.flatMap((o, set) => o ? o.targets.map((m, hit) => ({ m, set, hit })) : []), BASE = 1 + NAMES.length + TOYS.length;
for (const o of SETS) if (o) scene.add(o.root);
const setHit = (i, set) => PARTS[i - BASE]?.set === set ? PARTS[i - BASE].hit : -1;      // kit's target number -> piece number in this set
const START = { wide: { x: 0, y: -.012, s: .82, ry: 0 }, tall: { x: 0, y: .035, s: 1, ry: 0 } };      // the star on the home page
const compact = narrow => narrow || low.matches;      // both use the smaller version of a set
// Measure the free space beside the copy, above the card or across the page, then return its centre and the scale that fits the set in it
const NAV = 76;
function place(i, narrow) {
  const W = canvas.clientWidth, HGT = canvas.clientHeight, u = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360) / HGT, copy = sections[i].querySelector('.copy'), { box, area } = SETS[i].look(compact(narrow)), left = copy.offsetLeft, right = left + copy.offsetWidth;
  const [x0, x1, y0, y1] = narrow ? [6, W - 6, NAV, Math.max(STAGE * HGT, HGT - DOCK - copy.offsetHeight) - 8] : low.matches ? [left * .13, left * .94, 8, HGT - 70] : area === 'full' ? [W * .01, W * .99, NAV, HGT - 14] : left > W - right ? [W * .02, left - W * .02, NAV, HGT * .97] : [right + W * .02, W * .98, NAV, HGT - 88];
  const k = Math.min((x1 - x0) * u / box.w, (y1 - y0) * u / box.h), mid = (x0 + x1) / 2, gone = narrow || low.matches ? 0 : scrollY - stops(sections)[i].from;      // on wide screens the set travels with its copy, so text never crosses it
  return { x: (mid - W / 2) * u, y: (HGT / 2 - (y0 + y1) / 2 + gone) * u, k, reach: (right - mid) * u / k, side: W / 2 * u / k };      // reach: right edge of the copy, side: edge of the screen, both in the set's own units
}
const GROUND = [BLUE, '#cfe4ff', BLUE, '#1239b0', YELLOW, BLUE].map(c => new THREE.Color(c)), PAINT = GROUNDS.map(c => new THREE.Color(c)), tone = new THREE.Color(), canvas = $('canvas');
// Blue mixed straight into yellow turns to mud, and pale into blue turns violet. So blue and yellow meet the way a morning sky does, and the rest bends through sky blue.
const PALE = new THREE.Color('#dcecff'), SKY = new THREE.Color('#7db8ff'), DAWN = ['#6cadff', '#dcecff', '#fff0ad'].map(c => new THREE.Color(c)), yellowish = k => k.r - k.b > .3, bend = (color, via, f) => color.lerp(via, 3.4 * f * (1 - f));
function dawn(color, a, b, f) { const way = yellowish(b) ? [a, ...DAWN, b] : [a, ...[...DAWN].reverse(), b], i = Math.min(3, Math.floor(f * 4)); color.lerpColors(way[i], way[i + 1], f * 4 - i); }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, skip = !document.body.classList.contains('opening');      // index.html decides whether the intro plays

// Scroll position as a page number 0..5. It holds still around every resting point, so the scene is calm while people read.
function chapter() {
  const y = scrollY, at = stops(sections);
  if (y <= at[0].to) return 0;
  for (let i = 0; i < 5; i++) if (y < at[i + 1].from) return i + THREE.MathUtils.smoothstep((y - at[i].to) / (at[i + 1].from - at[i].to), i ? .28 : .08, i ? .72 : .6); else if (y <= at[i + 1].to) return i + 1;
  return 5;
}
const cards = [...document.querySelectorAll('[data-act^="p"]')], stamp = $('.stamp'), links = [...document.querySelectorAll('nav a')];
let menu = '';      // icon of the menu link that has keyboard focus; it lifts in the ring
links.forEach(l => { l.addEventListener('focus', () => { menu = DOORS.find(n => LABEL[n] === l.textContent); }); l.addEventListener('blur', () => { menu = ''; }); });
// The menu shows after jumping to a page or scrolling up, and hides on scrolling down and on the home page
let last = scrollY, jumping = location.hash.length > 1;
const free = () => { jumping = false; };
for (const e of ['scrollend', 'wheel', 'touchmove']) addEventListener(e, free, { passive: true });
addEventListener('scroll', () => { const d = scrollY - last; if (Math.abs(d) < 4) return; last = scrollY; document.body.classList.toggle('menu', scrollY > innerHeight * .5 && (jumping || d < 0)); }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) jumping = true; });
// Signals from the postcard: the star hops along while someone writes, and does a trick when the card is opened as an email
const queue = []; $('#note').addEventListener('input', () => queue.push('hop')); addEventListener('posted', () => queue.push('poke'));
const corner = $('.corner'), now = $('#now');
let chosen = 0;
const at = new THREE.Vector3(), side = new THREE.Vector3();
run({
  box: { wide: { w: 10.6, h: 7, use: [1, 1], x: 0, y: 0 }, tall: { w: 5.6, h: 9, use: [1, 1], x: 0, y: 0 } },
  targets: [hero.root, ...NAMES.map(n => badges[n]), ...TOYS.map(o => o.m), ...PARTS.map(p => p.m)],
  make: narrow => ({ narrow, t: 0, sky: 0, hand: [0, 0, 0], idle: 1, intro: skip ? 1 : 0, c: chapter(), ring: 0, spin: 0, drag: 0, over: -1, lift: DOORS.map(() => 0), toys: TOYS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 })), sel: 0, sets: SETS.map(o => o ? o.make() : 0), w: PROJECTS.map((_, i) => +!i), ...rest() }),
  step(s, input) {
    if (queue.length) { const q = queue.shift(); if (q === 'hop') s.vy += .9; else input.events.push(q); }
    for (const e of input.events) { if (e === 'skip') s.intro = Math.max(s.intro, PART / INTRO); else if (e === 'poke') s.toys.forEach((q, j) => { const [hx, hy] = toyAt(TOYS[j], s.narrow), d = Math.hypot(hx, hy) || 1; q.vx += hx / d * 5; q.vy += hy / d * 5; q.va += 6; }); else if (e.set) continue; else if (e >= 100) s.toys[e - 100].va += 14; else s.sel = e; }
    s.intro = Math.min(1, s.intro + H / INTRO); if (!input.paused) s.sky += H; { const e = 1 - Math.exp(-H / .22), on = input.near && !input.paused; if (s.hand[2] < .02) { s.hand[0] = input.x; s.hand[1] = input.y; } s.hand[0] += (input.x - s.hand[0]) * e; s.hand[1] += (input.y - s.hand[1]) * e; s.hand[2] += (on - s.hand[2]) * (1 - Math.exp(-H / .5)); }
    s.c += ((input.c ?? chapter()) - s.c) * (calm ? 1 : 1 - Math.exp(-H / .13));
    s.w = s.w.map((w, i) => w + ((i === s.sel) - w) * (1 - Math.exp(-H / .12)));
    // The ring turns slowly by itself, stops under the pointer, and keeps spinning after a flick
    const coin = i => i > 0 && i <= NAMES.length ? i : -1; s.over = coin(input.held) > 0 ? input.held : menu ? NAMES.indexOf(menu) + 1 : coin(input.over); const grab = coin(input.held) > 0, move = grab ? input.dx - s.drag : 0; s.drag = grab ? input.dx : 0;
    if (grab) { const j = DOORS.indexOf(NAMES[input.held - 1]), side = j < 0 ? 1 : -Math.sign(Math.sin(s.ring + j / DOORS.length * Math.PI * 2) - .2); s.ring += move * .4 * side; s.spin += (move * .4 * side / H - s.spin) * (1 - Math.exp(-H / .05)); }
    else { s.spin *= Math.exp(-H / .7); s.ring += s.spin * H + (input.paused || s.over > 0 ? 0 : H * .16); }
    s.ring = (s.ring + Math.PI * 2) % (Math.PI * 2);
    s.lift = s.lift.map((v, j) => v + ((s.over > 0 && NAMES[s.over - 1] === DOORS[j]) - v) * (1 - Math.exp(-H / .09)));
    s.toys.forEach((q, j) => {
      const o = TOYS[j], [hx, hy] = toyAt(o, s.narrow), mine = input.held === NAMES.length + 1 + j, k = camera.position.z / (camera.position.z - o.z);
      if (mine) { const gx = input.dx / k, gy = input.dy / k; q.vx = (gx - q.x) * 14; q.vy = (gy - q.y) * 14; }
      else {
        const dx = (hx + q.x) * k - input.x, dy = (hy + q.y) * k - input.y, d = Math.hypot(dx, dy) || 1, near = input.near && input.held < 0 ? Math.max(0, 1 - d / (o.r + 1.1)) : 0;
        q.vx += (dx / d * near * 34 - q.x * 16 - q.vx * 2.6) * H; q.vy += (dy / d * near * 34 - q.y * 16 - q.vy * 2.6) * H;
      }
      q.x += q.vx * H; q.y += q.vy * H; q.va += (q.vx * .8 - q.a * 9 - q.va * 1.8) * H; q.a += q.va * H;
    });
    SETS.forEach((o, i) => { if (!o) return; const held = setHit(input.held, i), k = held < 0 ? 1 : place(i, s.narrow).k, pick = o.step(s.sets[i], { held, dx: input.dx / k, dy: input.dy / k, hits: input.events.filter(e => e.set === i).map(e => e.hit), paused: input.paused, sel: s.sel }); if (pick !== undefined) s.sel = pick; });
    live(s, input, input.events.find(e => e === 'poke'), [2.5, 2], -.5);
  },
  draw(s, { W, HGT }) {
    const vh = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360), vw = vh * W / HGT, c = s.c;
    const hp = Math.max(near(c, 0), ease(c - 4));      // home and contact share the sky and the floating toys
    // Where the star stands on each page: the page's set decides
    const looks = SETS.map(o => o?.look(compact(s.narrow))), spots = SETS.map((o, i) => o && place(i, s.narrow)), poses = SETS.map((o, i) => { if (!o) return START[s.narrow ? 'tall' : 'wide']; const { hero } = looks[i], at = spots[i], ride = o.ride?.(s.sets[i]) ?? { x: 0, y: 0 }; return { x: (at.x + (hero.x + ride.x) * at.k) / vw, y: (at.y + (hero.y + ride.y) * at.k) / vh, s: hero.s * at.k, ry: hero.ry }; });
    SETS.forEach((o, i) => { if (!o) return; const show = clamp(2 * near(c, i) - 1, 0, 1), at = spots[i], word = o.say?.(s.sets[i]), play = sections[i].querySelector('.play'); if (word && play.textContent !== word) play.textContent = word; o.root.visible = show > .01; if (!o.root.visible) return; o.root.position.set(at.x, at.y, 0); o.root.scale.setScalar(at.k); o.draw(s.sets[i], { show, t: s.t, idle: s.idle, narrow: compact(s.narrow), w: s.w, reach: at.reach, side: at.side }); });
    const i = Math.min(3, Math.floor(c)), f = THREE.MathUtils.smoothstep(c - i, .2, .8), P = Object.fromEntries(['x', 'y', 's', 'ry'].map(k => [k, lerp(poses[i][k], poses[i + 1][k], f)]));      // it waits on one set, then leaps to the next
    if (!compact(s.narrow)) P.y += .13 * Math.sin(Math.PI * f);
    const post = ease(c - 4), r = stamp.getBoundingClientRect(), fit = r.height / HGT * vh / 4.4;     // on the last page the star shrinks into the stamp
    const home = near(c, 0), a = s.intro * INTRO, opening = a < HOMEY, land = ease((a - PART) / (INTRO - PART)), pop = back((a - .5) / .55), yay = ease((a - 3.05) / .25) * (1 - ease((a - 3.6) / .35)), hop = .55 * Math.sin(Math.PI * clamp((a - 3.1) / .55, 0, 1));
    const walk = Math.sin(Math.PI * clamp(c - Math.floor(c), 0, 1)) * (1 - post), jump = near(c, 4) * s.idle * Math.abs(Math.sin(s.t * Math.PI * .8)) * .5;
    const x = lerp(0, lerp(P.x * vw, ((r.left + r.width / 2) / W - .5) * vw, post), land), y = lerp(-.1, lerp(P.y * vh, (.5 - (r.top + r.height / 2) / HGT) * vh, post), land), size = Math.max(.001, lerp(1, lerp(P.s, fit, post), land) * pop);
    const hello = Math.max(near(c, 0), 1 - land), p = pose(hero, s, { greet: hello, cheer: Math.max(near(c, 4) * .5 + jump, yay), walk: Math.sin(c * Math.PI * 6) * walk, calm: post }), K = size * BIG, k = 1 / Math.sqrt(p.squash);
    hero.root.position.set(x + s.x + p.x * K, y + jump + hop + walk * .2 + s.y + p.y * K, 0); hero.root.scale.set(K * k, K * p.squash, K * k); hero.pops.position.set(x + s.x, y + s.y, 0); hero.pops.scale.setScalar(K);
    hero.root.rotation.set(-s.lookY * .1 * (1 - post), lerp(P.ry, 0, post) * land + s.lookX * .25 * (1 - post) + p.turn, p.tilt);
    gate.visible = a < .95; gate.scale.setScalar(.02 * Math.exp(7 * ease(a / .95)));
    const mat0 = home * land; shade.visible = post < .9; const lift = clamp((jump + hop + s.y + p.y * K) / 2, 0, 1); shade.position.set(x + s.x + p.x * K, y - 1.68 * size, -.8); shade.scale.set(1.3 * size * (1 - lift * .5), .12 * size, 1); shade.material.opacity = .24 * (1 - post) * (1 - clamp(mat0, 0, 1)) * (1 - lift * .6) * (1 - Math.max(...SETS.map((o, i) => o ? near(c, i) : 0)));
    // The greeting starts on both sides of the star, moves up to become the headline, and floats off the top on scroll
    const Ks = s.narrow ? Math.min(vw / 8.2, vh * .058) : (vw / 2 - 2.35) / 8.1, Kh = s.narrow ? Math.min(vw * .82 / 12.9, vh * .055) : Math.min(.43, vw * .05), K2 = lerp(Ks, Kh, land), ink = [ease((a - 1) / 1.1), ease((a - 2) / 1.05)], gone = 1 - home;
    words.forEach(({ root, write }, i) => {
      const k = i ? 1 : -1, tip = write(ink[i]); root.visible = ink[i] > 0 && home > .01; root.scale.setScalar(K2);
      root.position.set(lerp(s.narrow ? -3.3 * Ks : i ? 2.05 : -vw / 2 + .55, ((i ? .05 : -6.45) - (s.narrow ? .3 : 0)) * Kh, land), lerp(s.narrow ? (i ? -4.1 : 2.75) : -.75 * Ks - .1, s.narrow ? Math.min(vh * .29, vh * (.5 - 44 / HGT) - 2.55 * Kh) : vh * .25, land) + gone * vh * .5, .6);
      root.position.x += s.lookX * .12 * land; root.position.y += .03 * Math.sin(s.t * Math.PI * .8 + i) * s.idle + .5 * Math.sin(Math.PI * land) * (i ? .5 : 1); root.rotation.set(-s.lookY * .06 * land, s.lookX * .16 * land, 0);
      if (i ? a >= 2 : a < 2) { pen.position.copy(tip).multiplyScalar(K2).add(root.position); pen.position.z += .3; }
    });
    const done = ease((a - 3.05) / .3), out = home; pen.position.x += done * .55 * K2; pen.position.y += done * (.95 + .2 * Math.sin(Math.PI * done)) * K2;       // done writing: the sparkle rests at the end of the name
    pen.visible = home > .01 && a > .85; pen.scale.setScalar(Math.max(.001, back((a - .85) / .25) * K2 * (1.1 + .5 * done) * (1 + .1 * Math.sin(s.t * Math.PI * .8) * done))); pen.rotation.set(0, 0, a * 2.2 * (1 - done) + .15 * Math.sin(s.t * Math.PI * .4) * done);
    glints.forEach((m, i) => { const k = back((a - 3.1 - i * .07) / .3) * out; m.visible = a > 3.1 + i * .07 && k > .01; m.position.set(m.userData.x * vw - s.lookX * .25 * (1 + i % 2), m.userData.y * vh * (s.narrow ? 1.3 : 1) - s.lookY * .2 + gone * vh * .3, -2); m.scale.setScalar(Math.max(.001, k * lerp(1, 0, land) * (1 + .12 * Math.sin(s.t * Math.PI * .8 + i * 2)))); m.rotation.x = m.userData.y < 0 ? -.5 : 0; m.rotation.z = .2 * Math.sin(s.t * Math.PI * .4 + i); });
    const mat = home * back((a - PART) / .7); rug.visible = mat > .01; rug.position.set(x, y - 1.78 * size, 0); rug.rotation.set(-1.53, 0, 0); rug.scale.setScalar(Math.max(.001, 1.55 * size * mat)); rug.scale.z *= .75;
    sky.visible = hp > .01; sky.material.uniforms.k.value = hp; sky.material.uniforms.t.value = s.sky; sky.material.uniforms.ratio.value = W / HGT; sky.material.uniforms.look.value.set(s.lookX, s.lookY); sky.material.uniforms.hand.value.set(s.hand[0] / vh, s.hand[1] / vh + .5, s.hand[2]); sky.material.uniforms.dpr.value = Math.min(devicePixelRatio, 2);
    TOYS.forEach((o, i) => { const q = s.toys[i], [hx, hy] = toyAt(o, s.narrow), behind = post && Math.abs(hx * camera.position.z / (camera.position.z - o.z) - (((r.left + r.width / 2) / W - .5) * vw)) < o.r + r.width / HGT * vh * .6 && hy > 0 ? 1 - post : 1, k = behind * hp * back((a - PART - .3 - i * .07) / .6), u = s.t * Math.PI * .4 + i * 1.9; o.m.visible = k > .01; if (!o.m.visible) return;
      o.m.position.set((hx + q.x) * (1 + (1 - hp) * .6) + s.lookX * .12 * o.z, (hy + q.y) * (1 + (1 - hp) * .6) + .12 * Math.sin(u) * s.idle + s.lookY * .1 * o.z, o.z); o.m.rotation.set(.45 + .25 * Math.sin(u) * s.idle, -.4 + .3 * Math.cos(u) * s.idle + q.a * .4, .35 * (i % 2 ? 1 : -1) + q.a); o.m.scale.setScalar(Math.max(.001, k * o.r * (s.narrow ? .8 : 1))); });
    chrome.envMapRotation.set(s.lookY * .25, s.lookX * .5 + .25 * Math.sin(s.t * Math.PI * .4) * s.idle, 0);      // light slides over the chrome with the pointer

    const R = s.narrow ? [2.2, 2.05] : [2.65, 2.4], turn = .3 * Math.sin(s.t * Math.PI * .4) * s.idle, RX = s.narrow ? 2.05 : Math.min(4.1, vw * .36), RZ = s.narrow ? 1.7 : 2.1;
    const rail = home * ease((a - PART - .3) / .6), at0 = v => spot.set(RX * Math.cos(v) + s.lookX * .15, y + (s.narrow ? .1 : .05) + .8 * Math.sin(v) + .28 * Math.cos(v), -RZ * Math.sin(v)); beads.visible = rail > .01;
    if (beads.visible) { for (let i = 0; i < BEADS; i++) { at0(s.ring + (i + .5) / BEADS * Math.PI * 2); beads.setMatrixAt(i, bead.makeScale(...Array(3).fill(Math.abs(((i + .5) / BEADS * DOORS.length + .5) % 1 - .5) < .14 ? 0 : rail)).setPosition(spot)); } beads.instanceMatrix.needsUpdate = true; }
    let best = -2, close = '';
    side.set(x + s.x * 1.15 + (s.narrow ? 1.35 : -1.45 * Math.sign(P.x)) * size, y - 1.05 * size + jump * .6 + s.y * 1.15, 1);
    NAMES.forEach((n, j) => {
      const p = PROJECTS.indexOf(n), k = n === 'mail' ? 0 : (p < 0 ? near(c, HOME[n]) : near(c, 2) * s.w[p]) * land, o = badges[n], u = s.ring + j / NAMES.length * Math.PI * 2, d = DOORS.indexOf(n), ring = d < 0 ? 0 : home * back((a - PART - .35 - d * .08) / .6), show = Math.max(k, ring);
      o.visible = show > .01; if (!o.visible) return;
      o.position.copy(at.set(x + R[0] * Math.cos(u), y + R[1] * Math.sin(u) + Math.sin(s.t * Math.PI * .4 + j) * .07 * s.idle, .3).lerp(side, k));
      const set = p < 0 ? HOME[n] : 2, shelf = SETS[set]?.spot?.(p, ease(s.w[p])) ?? looks[set]?.badge, big = shelf ? shelf.s * (SETS[set].swell?.(s.sets[set]) ?? 1) * spots[set].k : s.narrow ? 1.1 : 1.45;
      if (shelf && k > 0) { const b = spots[set]; o.position.copy(at.set(x + R[0] * Math.cos(u), y + R[1] * Math.sin(u), .3)).lerp(spot.set(b.x + shelf.x * b.k + s.x, b.y + shelf.y * b.k + s.y, shelf.z * b.k), p < 0 ? k : 1); }
      if (ring > 0) {      // the 3D ring at home: half of it passes behind the star, half in front
        const v = s.ring + d / DOORS.length * Math.PI * 2, up = s.lift[d], front = -Math.sin(v);
        spot.set(RX * Math.cos(v) + s.lookX * .15, y + (s.narrow ? .1 : .05) - .8 * front + .28 * Math.cos(v) + .22 * up + .06 * Math.sin(s.t * Math.PI * .4 + d) * s.idle, RZ * front); o.position.lerpVectors(spot, o.position, k);
        o.rotation.set(0, lerp(.35 * Math.cos(v) + up * .5 * Math.sin(s.t * Math.PI * 2), turn, k), 0); o.scale.setScalar(Math.max(.001, lerp(ring * (s.narrow ? .72 : .86) * (1 + .18 * up), big, k)));
        const rank = front + 5 * up; if (rank > best) { best = rank; close = n; }
        return;
      }
      o.rotation.set(0, lerp(.12 * Math.sin(u * 2), turn, k), 0); o.scale.setScalar(show * lerp(s.narrow ? .78 : .84, big, k));
    });
    const read = 1 - clamp((scrollY / HGT - .08) / .2, 0, 1); intro.style.opacity = read; intro.style.visibility = read ? '' : 'hidden';      // the text fades before the scene moves
    tag.hidden = !close || home < .9 || a < INTRO; if (!tag.hidden) { spot.copy(badges[close].position); spot.y -= .42 * badges[close].scale.y; spot.project(camera); tag.textContent = LABEL[close]; tag.style.transform = `translate(${((spot.x + 1) / 2 * W).toFixed(1)}px, ${((1 - spot.y) / 2 * HGT).toFixed(1)}px) translate(-50%, 0)`; }
    const g = Math.min(4, Math.floor(c)), way = clamp(c - g, 0, 1), page = Math.round(c); GROUND[2].setRGB(0, 0, 0); s.w.forEach((k, j) => { GROUND[2].r += PAINT[j].r * k; GROUND[2].g += PAINT[j].g * k; GROUND[2].b += PAINT[j].b * k; }); GROUND[2].lerp(SKY, clamp(3.4 * (s.w[0] + s.w[3]) * (s.w[1] + s.w[2]), 0, 1)); bend(GROUND[2], PALE, clamp(s.w[4], 0, 1));
    if (yellowish(GROUND[g]) !== yellowish(GROUND[g + 1])) dawn(tone, GROUND[g], GROUND[g + 1], way); else { tone.lerpColors(GROUND[g], GROUND[g + 1], way); if (g < 2) bend(tone, SKY, way); } document.body.style.backgroundColor = `#${tone.getHexString()}`; document.body.style.setProperty('--ground', `#${tone.getHexString()}`);
    document.body.classList.toggle('opening', opening);
    links.forEach(l => l.hash === `#${IDS[page]}` ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    // Narrow screens: the strip under the card takes the ground colour, and holds this page's play button
    const long = stops(sections)[5];      // a postcard taller than the screen also gets the strip, so the button never sits on it
    corner.classList.toggle('solid', c > .5 && (c < 4.5 || long.to > long.from + 1)); const play = sections[page].querySelector('.play'); now.hidden = !play; now.classList.toggle('dark', page === 4); if (play && now.textContent !== play.textContent) now.textContent = play.textContent;
    if (chosen !== s.sel) showProject(chosen = s.sel);
  },
  act: a => a === 'skip' ? 'skip' : a === 'now' ? { set: Math.round(chapter()), hit: -1 } : /^p\d$/.test(a) ? Number(a.slice(1)) : { set: IDS.indexOf(a), hit: -1 },
  tap: t => { if (t < 0) return; if (!t) return 'poke'; if (t >= BASE) return PARTS[t - BASE]; if (t > NAMES.length) return 99 + t - NAMES.length; const n = NAMES[t - 1], p = PROJECTS.indexOf(n); if (n === 'die' && Math.round(chapter()) === 4) return { set: 4, hit: -1 }; if (p >= 0) cards[p].click(); if (Math.round(chapter()) === (p >= 0 ? 2 : HOME[n])) return; jumping = true; sections[p >= 0 ? 2 : HOME[n]].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); },
  say: () => '',
  test: {
    input: n => ({ c: Math.min(5, n / 290), events: n === 700 ? [3] : n === 60 ? ['poke'] : [], held: n > 450 && n < 520 ? 0 : -1, dx: 1, dy: 1 }),
    watch: (s, log) => log.push([s.intro, s.x, s.bursts.length, s.ring]),
    expect: (s, log) => ({ 'intro ends': s.intro === 1, 'star follows a drag': Math.max(...log.map(l => l[1])) > .5, 'star springs back': Math.abs(s.x) < .01, 'a tap throws stars': log[70][2] === 1, 'a card selects its project': s.w[3] > .99, 'reaches the last page': s.c > 4.9 }),
  },
});
openStamp();
