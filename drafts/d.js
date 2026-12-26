// แนว D: ตุ๊กตาดาวพาเดินเรื่อง เหรียญไอคอนที่ลอยรอบตัวเข้ามาอยู่ข้างตัวเมื่อถึงเรื่องของมัน
import { THREE, H, $, scene, camera, run, clamp, lerp } from './kit.js';
import { script, sparkle, puff, soft, chrome, BLUE, YELLOW, NAVY, WHITE } from './cast.js';
import { badges } from './icons.js';
import { star, outline, rest, live, pose } from './star.js';
import { anchors } from './anchor.js';
import { ease } from './sets/parts.js';
import { about } from './sets/about.js';
import { projects } from './sets/projects.js';
import { competition } from './sets/competition.js';
import { activities } from './sets/activities.js';
const IDS = ['home', 'about', 'projects', 'competition', 'activities', 'contact'], sections = IDS.map(id => document.getElementById(id));
const PROJECTS = [['coin', 'Money Pocker', 'Personal project', 'A web app for logging income and spending. I took it from project charter to release 1.0.0.'],
  ['ticket', 'Thai Ticket Major', 'Course project, team of 5', 'Database design for a ticket booking service, from business rules and ER diagram to normalization and data dictionary.'],
  ['plane', 'Ananta Airport', 'Course project, team of 6', 'Requirements and design for an airport operations system covering flights, gates, baggage and ground staff.'],
  ['tee', 'SAITOR', 'Course project, team of 5', 'A second-hand fashion web app with a product catalog and admin tools, built with Node.js, Express and MySQL.'],
  ['football', 'BookMatch', 'Course project, team of 6', 'Business plan and web prototype for booking sports courts and finding people to play with.']];
const NAMES = Object.keys(badges), HOME = { cap: 1, umbrella: 3, die: 4, mail: 5 }, DOORS = ['cap', 'coin', 'umbrella', 'die', 'mail'], LABEL = { cap: 'About', coin: 'Projects', umbrella: 'Competition', die: 'Activities', mail: 'Contact' };   // ไอคอนนี้เป็นของช่วงไหน ที่เหลือเป็นของ projects
const near = (c, i) => ease(1 - Math.abs(c - i));
const back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.2 * k ** 3 + 1.2 * k ** 2; };

const hero = star(), BIG = 1.4; scene.add(hero.root, hero.pops, ...NAMES.map(n => badges[n]));
const shade = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: NAVY, transparent: true })); scene.add(shade);
// ฉากเปิด (วินาที): ช่องดาวเปิด, ดาวเด้งขึ้นมาโบกมือ, ประกายเขียนชื่อ, กระโดดดีใจ, ตัวหนังสือแยกออกเข้าหน้าแรก
const INTRO = 5.2, PART = 3.85, HOMEY = 4.3, words = [script('hi'), script('frame')], pen = sparkle(.42), glints = [[-.43, .33, .34], [.44, .3, .44], [-.3, -.36, .5], [.3, -.34, .3]].map(([x, y, r]) => { const m = sparkle(r); m.userData = { x, y }; return m; });
scene.add(...words.map(w => w.root), pen, ...glints); for (const m of [pen, ...glints]) m.castShadow = m.receiveShadow = false;
// แผ่นเหลืองเจาะรูทรงดาว รูขยายจนเห็นทั้งหน้า
const gateShape = new THREE.Shape([[-900, -900], [900, -900], [900, 900], [-900, 900]].map(p => new THREE.Vector2(...p))); gateShape.holes.push(new THREE.Path(outline()));
const gate = new THREE.Mesh(new THREE.ShapeGeometry(gateShape), new THREE.MeshBasicMaterial({ color: YELLOW })); gate.position.z = 3; scene.add(gate);

// หน้าแรก: เบาะรูปดาวให้ตัวละครยืน และป้ายชื่อของเหรียญที่อยู่ใกล้สุด
const rug = new THREE.Mesh(puff(outline().map(p => [p.x, p.y]), .1, .1), soft(YELLOW)); rug.receiveShadow = true; scene.add(rug);
// ท้องฟ้าของหน้าแรก วาดด้วยโค้ดทั้งหมด: เมฆเส้นไกล เมฆก้อนฟูใกล้ (แสงจากซ้ายบน) เกรนฟิล์ม และแหวกตามเมาส์
const dots = new Uint8Array(256 * 256); for (let i = 0, r = 7; i < dots.length; i++) { r = Math.imul(r ^ r >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0; dots[i] = (r ^ r >>> 13) & 255; }      // สุ่มแบบมี seed
const grit = new THREE.DataTexture(dots, 256, 256, THREE.RedFormat); grit.wrapS = grit.wrapT = THREE.RepeatWrapping; grit.minFilter = grit.magFilter = THREE.LinearFilter; grit.needsUpdate = true;
const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { grit: { value: grit }, t: { value: 0 }, k: { value: 1 }, ratio: { value: 1 }, dpr: { value: 1 }, look: { value: new THREE.Vector2() }, hand: { value: new THREE.Vector3() } },
  vertexShader: 'varying vec2 v; void main() { v = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `varying vec2 v; uniform sampler2D grit; uniform float t, k, ratio, dpr; uniform vec2 look; uniform vec3 hand;
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return texture2D(grit, (i + f + .5) / 256.).r; }
    const mat2 R = mat2(1.6, 1.2, -1.2, 1.6);
    float fbm(vec2 p, int o) { float s = 0., a = .5; for (int i = 0; i < o; i++) { s += a * n(p); p = R * p + 7.3; a *= .5; } return s; }
    float puffs(vec2 p, int o) { float s = 0., a = .5; for (int i = 0; i < o; i++) { s += a * abs(2. * n(p) - 1.); p = R * p + 3.7 + t * .02; a *= .52; } return s; }      // ยอดมน ร่องคม = ก้อนฟู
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
const BEADS = 44, beads = new THREE.InstancedMesh(new THREE.SphereGeometry(.036, 16, 12), soft('#4d84ff'), BEADS), bead = new THREE.Matrix4(); beads.frustumCulled = false; scene.add(beads);      // รางลูกปัดที่เหรียญวิ่งตาม
// ของเล่นลอย: เมาส์เข้าใกล้แล้วหลบ จับโยนได้ [รูป, สี, จอกว้าง x y, จอแคบ x y (สัดส่วนจอ), ลึก, ขนาด]
const FORM = { ball: () => new THREE.SphereGeometry(1, 48, 32), ring: () => new THREE.TorusGeometry(.72, .3, 24, 64), star: () => puff(outline().map(p => [p.x * .62, p.y * .62]), .12, .2), pill: () => new THREE.CapsuleGeometry(.42, .9, 16, 40) };
const TOYS = [['ball', YELLOW, -.47, -.4, -.5, -.44, 2.4, .85], ['ring', BLUE, .455, .22, .41, .165, -1, .6], ['star', YELLOW, -.45, .22, -.4, .175, -1, .55], ['ball', BLUE, -.33, -.31, -.43, -.165, .8, .26], ['pill', BLUE, .34, -.33, .43, -.16, .8, .36], ['ball', YELLOW, .43, -.24, -.2, -.44, .4, .2]].map(([form, color, x, y, nx, ny, z, r]) => { const m = new THREE.Mesh(FORM[form](), soft(color)); m.castShadow = m.receiveShadow = true; scene.add(m); return { m, x, y, nx, ny, z, r }; });
const toyAt = (o, narrow) => { const h = 2 * (camera.position.z - o.z) * Math.tan(camera.fov * Math.PI / 360); return [(narrow ? o.nx : o.x) * h * camera.aspect, (narrow ? o.ny : o.y) * h]; };
const tag = $('#tag'), intro = $('#home .copy'), spot = new THREE.Vector3();

// ฉากของแต่ละหน้า (ดูหน้าตาร่วมใน sets/parts.js) ลำดับตรงกับ IDS
const SETS = [null, about, projects, competition, activities], PARTS = SETS.flatMap((o, set) => o ? o.targets.map((m, hit) => ({ m, set, hit })) : []), BASE = 1 + NAMES.length + TOYS.length;
for (const o of SETS) if (o) scene.add(o.root);
const setHit = (i, set) => PARTS[i - BASE]?.set === set ? PARTS[i - BASE].hit : -1;      // เลขเป้าของ kit -> ชิ้นที่เท่าไรของฉากนี้
const WIDE = [{ x: 0, y: -.012, s: .82, ry: 0 }, { x: -.25, y: .02, s: 1.3, ry: .25 }, { x: -.28, y: .02, s: 1.2, ry: .25 }, { x: .25, y: .02, s: 1.3, ry: -.25 }, { x: -.25, y: -.06, s: 1.15, ry: .25 }];
const TALL = [{ x: 0, y: .035, s: 1, ry: 0 }, { x: 0, y: .2, s: 1.05, ry: .15 }, { x: 0, y: .22, s: 1, ry: .15 }, { x: 0, y: .22, s: 1, ry: -.15 }, { x: 0, y: .2, s: 1.05, ry: .15 }];
// วัดที่ว่างข้างข้อความ (จอกว้าง) หรือเหนือการ์ด (จอแคบ) แล้วคืนจุดกลางกับอัตราย่อของฉาก
const NAV = 76, FOOT = 84;      // เว้นให้แถบเมนูด้านบน และระยะใต้การ์ดบนจอแคบ ตรงกับ 5.25rem ใน d.html
function place(i, narrow) {
  const W = canvas.clientWidth, HGT = canvas.clientHeight, u = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360) / HGT, copy = sections[i].querySelector('.copy'), box = SETS[i].box, left = copy.offsetLeft, right = left + copy.offsetWidth;
  const [x0, x1, y0, y1] = narrow ? [6, W - 6, NAV, Math.max(NAV + 160, HGT - FOOT - copy.offsetHeight - 10)] : left > W - right ? [W * .02, left - W * .02, NAV, HGT * .97] : [right + W * .02, W * .98, NAV, HGT - 88];
  return { x: ((x0 + x1) / 2 - W / 2) * u, y: (HGT / 2 - (y0 + y1) / 2) * u, k: Math.min((x1 - x0) * u / box.w, (y1 - y0) * u / box.h) };
}
const GROUND = [BLUE, '#cfe4ff', BLUE, '#1239b0', YELLOW, BLUE].map(c => new THREE.Color(c)), tone = new THREE.Color(), canvas = $('canvas');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, skip = calm || location.hash.length > 1;

// ตำแหน่งเลื่อนเป็นเลขช่วง 0..5 แต่ละช่วงมีจังหวะนิ่งให้อ่าน
function chapter() {
  const y = scrollY + innerHeight / 2, mid = sections.map(s => s.offsetTop + s.offsetHeight / 2);
  if (y <= mid[0]) return 0;
  for (let i = 0; i < 5; i++) if (y < mid[i + 1]) return i + THREE.MathUtils.smoothstep((y - mid[i]) / (mid[i + 1] - mid[i]), i ? .28 : .08, i ? .72 : .6);
  return 5;
}
const cards = [...document.querySelectorAll('[data-act^="p"]')], stamp = $('.stamp'), links = [...document.querySelectorAll('nav a')];
let menu = '';      // ไอคอนของลิงก์ที่โฟกัสด้วยคีย์บอร์ด ให้ตัวในวงแหวนเด้งตาม
links.forEach(l => { l.addEventListener('focus', () => { menu = DOORS.find(n => LABEL[n] === l.textContent); }); l.addEventListener('blur', () => { menu = ''; }); });
// เมนูขึ้นเมื่อไปหน้าอื่นด้วยการกด หรือเลื่อนขึ้น หลบเมื่อเลื่อนลงและในหน้าแรก
let last = scrollY, jumping = location.hash.length > 1;
const free = () => { jumping = false; };
for (const e of ['scrollend', 'wheel', 'touchmove']) addEventListener(e, free, { passive: true });
addEventListener('scroll', () => { const d = scrollY - last; if (Math.abs(d) < 4) return; last = scrollY; document.body.classList.toggle('menu', scrollY > innerHeight * .5 && (jumping || d < 0)); }, { passive: true });
document.addEventListener('click', e => { if (e.target.closest('a[href^="#"]')) jumping = true; });
let shown = -1;
function showProject(i) {
  if (i === shown) return; shown = i; const [, name, kind, text] = PROJECTS[i];
  $('#p-kind').textContent = kind; $('#p-name').textContent = name; $('#p-text').textContent = text; $('#p-no').textContent = `0${i + 1} / 0${PROJECTS.length}`;
  cards.forEach((c, j) => c.setAttribute('aria-pressed', j === i));
  const row = cards[i].parentElement; row.scrollLeft = cards[i].offsetLeft - row.offsetLeft - 40;      // จอแคบ: เลื่อนแถวให้เห็นใบที่เลือก
}
showProject(0); anchors(sections);
const at = new THREE.Vector3(), side = new THREE.Vector3();
run({
  box: { wide: { w: 10.6, h: 7, use: [1, 1], x: 0, y: 0 }, tall: { w: 5.6, h: 9, use: [1, 1], x: 0, y: 0 } },
  targets: [hero.root, ...NAMES.map(n => badges[n]), ...TOYS.map(o => o.m), ...PARTS.map(p => p.m)],
  make: narrow => ({ narrow, t: 0, sky: 0, hand: [0, 0, 0], idle: 1, intro: skip ? 1 : 0, c: chapter(), ring: 0, spin: 0, drag: 0, over: -1, lift: DOORS.map(() => 0), toys: TOYS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0 })), sel: 0, sets: SETS.map(o => o ? o.make() : 0), w: PROJECTS.map((_, i) => +!i), ...rest() }),
  step(s, input) {
    for (const e of input.events) { if (e === 'skip') s.intro = Math.max(s.intro, PART / INTRO); else if (e === 'poke') s.toys.forEach((q, j) => { const [hx, hy] = toyAt(TOYS[j], s.narrow), d = Math.hypot(hx, hy) || 1; q.vx += hx / d * 5; q.vy += hy / d * 5; q.va += 6; }); else if (e.set) continue; else if (e >= 100) s.toys[e - 100].va += 14; else s.sel = e; }
    s.intro = Math.min(1, s.intro + H / INTRO); if (!input.paused) s.sky += H; { const e = 1 - Math.exp(-H / .22), on = input.near && !input.paused; if (s.hand[2] < .02) { s.hand[0] = input.x; s.hand[1] = input.y; } s.hand[0] += (input.x - s.hand[0]) * e; s.hand[1] += (input.y - s.hand[1]) * e; s.hand[2] += (on - s.hand[2]) * (1 - Math.exp(-H / .5)); }
    s.c += ((input.c ?? chapter()) - s.c) * (calm ? 1 : 1 - Math.exp(-H / .13));
    s.w = s.w.map((w, i) => w + ((i === s.sel) - w) * (1 - Math.exp(-H / .12)));
    // วงเหรียญ: หมุนเองช้า ๆ หยุดเมื่อชี้ ปัดแล้วหมุนตามมือและไหลต่อ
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
    // จุดที่ดาวยืนในแต่ละหน้า: ถ้ามีฉาก ให้ฉากบอก
    const spots = SETS.map((o, i) => o && place(i, s.narrow)), poses = (s.narrow ? TALL : WIDE).map((p, i) => { const o = SETS[i], at = spots[i]; if (!o) return p; const ride = o.ride?.(s.sets[i]) ?? { x: 0, y: 0 }; return { x: (at.x + (o.hero.x + ride.x) * at.k) / vw, y: (at.y + (o.hero.y + ride.y) * at.k) / vh, s: o.hero.s * at.k, ry: o.hero.ry }; });
    SETS.forEach((o, i) => { if (!o) return; const show = ease(2 * near(c, i) - 1), at = spots[i], word = o.say?.(s.sets[i]), play = sections[i].querySelector('.play'); if (word && play.textContent !== word) play.textContent = word; o.root.visible = show > .01; if (!o.root.visible) return; o.root.position.set(at.x, at.y - (1 - show) * 1.2, 0); o.root.scale.setScalar(at.k * show); o.draw(s.sets[i], { show, t: s.t, idle: s.idle }); });
    const i = Math.min(3, Math.floor(c)), f = clamp(c - i, 0, 1), P = Object.fromEntries(['x', 'y', 's', 'ry'].map(k => [k, lerp(poses[i][k], poses[i + 1][k], f)]));
    const post = ease(c - 4), r = stamp.getBoundingClientRect(), fit = r.height / HGT * vh / 4.4;     // ช่วงสุดท้ายย่อตัวเป็นแสตมป์
    const home = near(c, 0), a = s.intro * INTRO, opening = a < HOMEY, land = ease((a - PART) / (INTRO - PART)), pop = back((a - .5) / .55), yay = ease((a - 3.05) / .25) * (1 - ease((a - 3.6) / .35)), hop = .55 * Math.sin(Math.PI * clamp((a - 3.1) / .55, 0, 1));
    const walk = Math.sin(Math.PI * clamp(c - Math.floor(c), 0, 1)) * (1 - post), jump = near(c, 4) * s.idle * Math.abs(Math.sin(s.t * Math.PI * .8)) * .5;
    const x = lerp(0, lerp(P.x * vw, ((r.left + r.width / 2) / W - .5) * vw, post), land), y = lerp(-.1, lerp(P.y * vh, (.5 - (r.top + r.height / 2) / HGT) * vh, post), land), size = Math.max(.001, lerp(1, lerp(P.s, fit, post), land) * pop);
    const hello = Math.max(near(c, 0), 1 - land), p = pose(hero, s, { greet: hello, cheer: Math.max(near(c, 4) * .5 + jump, yay), walk: Math.sin(c * Math.PI * 6) * walk, calm: post }), K = size * BIG, k = 1 / Math.sqrt(p.squash);
    hero.root.position.set(x + s.x + p.x * K, y + jump + hop + walk * .2 + s.y + p.y * K, 0); hero.root.scale.set(K * k, K * p.squash, K * k); hero.pops.position.set(x + s.x, y + s.y, 0); hero.pops.scale.setScalar(K);
    hero.root.rotation.set(-s.lookY * .1 * (1 - post), lerp(P.ry, 0, post) * land + s.lookX * .25 * (1 - post) + p.turn, p.tilt);
    gate.visible = a < .95; gate.scale.setScalar(.02 * Math.exp(7 * ease(a / .95)));
    const mat0 = home * land; shade.visible = post < .9; const lift = clamp((jump + hop + s.y + p.y * K) / 2, 0, 1); shade.position.set(x + s.x + p.x * K, y - 1.68 * size, -.8); shade.scale.set(1.3 * size * (1 - lift * .5), .12 * size, 1); shade.material.opacity = .24 * (1 - post) * (1 - clamp(mat0, 0, 1)) * (1 - lift * .6) * (1 - Math.max(...SETS.map((o, i) => o ? near(c, i) : 0)));
    // คำทักเริ่มสองข้างของดาว แล้วเลื่อนขึ้นไปเป็นหัวเรื่องของหน้าแรก เลื่อนหน้าแล้วลอยออกด้านบน
    const Ks = s.narrow ? Math.min(vw / 8.2, vh * .058) : (vw / 2 - 2.35) / 8.1, Kh = s.narrow ? Math.min(vw * .82 / 12.9, vh * .055) : Math.min(.43, vw * .05), K2 = lerp(Ks, Kh, land), ink = [ease((a - 1) / 1.1), ease((a - 2) / 1.05)], gone = 1 - home;
    words.forEach(({ root, write }, i) => {
      const k = i ? 1 : -1, tip = write(ink[i]); root.visible = ink[i] > 0 && home > .01; root.scale.setScalar(K2);
      root.position.set(lerp(s.narrow ? -3.3 * Ks : i ? 2.05 : -vw / 2 + .55, ((i ? .05 : -6.45) - (s.narrow ? .3 : 0)) * Kh, land), lerp(s.narrow ? (i ? -4.1 : 2.75) : -.75 * Ks - .1, s.narrow ? Math.min(vh * .29, vh * (.5 - 44 / HGT) - 2.55 * Kh) : vh * .25, land) + gone * vh * .5, .6);
      root.position.x += s.lookX * .12 * land; root.position.y += .03 * Math.sin(s.t * Math.PI * .8 + i) * s.idle + .5 * Math.sin(Math.PI * land) * (i ? .5 : 1); root.rotation.set(-s.lookY * .06 * land, s.lookX * .16 * land, 0);
      if (i ? a >= 2 : a < 2) { pen.position.copy(tip).multiplyScalar(K2).add(root.position); pen.position.z += .3; }
    });
    const done = ease((a - 3.05) / .3), out = home; pen.position.x += done * .55 * K2; pen.position.y += done * (.95 + .2 * Math.sin(Math.PI * done)) * K2;       // เขียนจบแล้วประกายไปเกาะท้ายชื่อ
    pen.visible = home > .01 && a > .85; pen.scale.setScalar(Math.max(.001, back((a - .85) / .25) * K2 * (1.1 + .5 * done) * (1 + .1 * Math.sin(s.t * Math.PI * .8) * done))); pen.rotation.set(0, 0, a * 2.2 * (1 - done) + .15 * Math.sin(s.t * Math.PI * .4) * done);
    glints.forEach((m, i) => { const k = back((a - 3.1 - i * .07) / .3) * out; m.visible = a > 3.1 + i * .07 && k > .01; m.position.set(m.userData.x * vw - s.lookX * .25 * (1 + i % 2), m.userData.y * vh * (s.narrow ? 1.3 : 1) - s.lookY * .2 + gone * vh * .3, -2); m.scale.setScalar(Math.max(.001, k * lerp(1, 0, land) * (1 + .12 * Math.sin(s.t * Math.PI * .8 + i * 2)))); m.rotation.x = m.userData.y < 0 ? -.5 : 0; m.rotation.z = .2 * Math.sin(s.t * Math.PI * .4 + i); });
    const mat = home * back((a - PART) / .7); rug.visible = mat > .01; rug.position.set(x, y - 1.78 * size, 0); rug.rotation.set(-1.53, 0, 0); rug.scale.setScalar(Math.max(.001, 1.55 * size * mat)); rug.scale.z *= .75;
    sky.visible = home > .01; sky.material.uniforms.k.value = home; sky.material.uniforms.t.value = s.sky; sky.material.uniforms.ratio.value = W / HGT; sky.material.uniforms.look.value.set(s.lookX, s.lookY); sky.material.uniforms.hand.value.set(s.hand[0] / vh, s.hand[1] / vh + .5, s.hand[2]); sky.material.uniforms.dpr.value = Math.min(devicePixelRatio, 2);
    TOYS.forEach((o, i) => { const q = s.toys[i], [hx, hy] = toyAt(o, s.narrow), k = home * back((a - PART - .3 - i * .07) / .6), u = s.t * Math.PI * .4 + i * 1.9; o.m.visible = k > .01; if (!o.m.visible) return;
      o.m.position.set((hx + q.x) * (1 + gone * .6) + s.lookX * .12 * o.z, (hy + q.y) * (1 + gone * .6) + .12 * Math.sin(u) * s.idle + s.lookY * .1 * o.z, o.z); o.m.rotation.set(.45 + .25 * Math.sin(u) * s.idle, -.4 + .3 * Math.cos(u) * s.idle + q.a * .4, .35 * (i % 2 ? 1 : -1) + q.a); o.m.scale.setScalar(Math.max(.001, k * o.r * (s.narrow ? .8 : 1))); });
    chrome.envMapRotation.set(s.lookY * .25, s.lookX * .5 + .25 * Math.sin(s.t * Math.PI * .4) * s.idle, 0);      // แสงบนโครเมียมไหลตามเมาส์

    const R = s.narrow ? [2.2, 2.05] : [2.65, 2.4], turn = .3 * Math.sin(s.t * Math.PI * .4) * s.idle, RX = s.narrow ? 2.05 : Math.min(4.1, vw * .36), RZ = s.narrow ? 1.7 : 2.1;
    const rail = home * ease((a - PART - .3) / .6), at0 = v => spot.set(RX * Math.cos(v) + s.lookX * .15, y + (s.narrow ? .1 : .05) + .8 * Math.sin(v) + .28 * Math.cos(v), -RZ * Math.sin(v)); beads.visible = rail > .01;
    if (beads.visible) { for (let i = 0; i < BEADS; i++) { at0(s.ring + (i + .5) / BEADS * Math.PI * 2); beads.setMatrixAt(i, bead.makeScale(...Array(3).fill(Math.abs(((i + .5) / BEADS * DOORS.length + .5) % 1 - .5) < .14 ? 0 : rail)).setPosition(spot)); } beads.instanceMatrix.needsUpdate = true; }
    let best = -2, close = '';
    side.set(x + s.x * 1.15 + (s.narrow ? 1.35 : -1.45 * Math.sign(P.x)) * size, y - 1.05 * size + jump * .6 + s.y * 1.15, 1);
    NAMES.forEach((n, j) => {
      const p = PROJECTS.findIndex(q => q[0] === n), k = n === 'mail' ? 0 : (p < 0 ? near(c, HOME[n]) : near(c, 2) * s.w[p]) * land, o = badges[n], u = s.ring + j / NAMES.length * Math.PI * 2, d = DOORS.indexOf(n), ring = d < 0 ? 0 : home * back((a - PART - .35 - d * .08) / .6), show = Math.max(k, ring);
      o.visible = show > .01; if (!o.visible) return;
      o.position.copy(at.set(x + R[0] * Math.cos(u), y + R[1] * Math.sin(u) + Math.sin(s.t * Math.PI * .4 + j) * .07 * s.idle, .3).lerp(side, k));
      const set = p < 0 ? HOME[n] : 2, shelf = SETS[set]?.spot?.(p, ease(s.w[p])) ?? SETS[set]?.badge, big = shelf ? shelf.s * spots[set].k : s.narrow ? 1.1 : 1.45;
      if (shelf && k > 0) { const b = spots[set]; o.position.copy(at.set(x + R[0] * Math.cos(u), y + R[1] * Math.sin(u), .3)).lerp(spot.set(b.x + shelf.x * b.k + s.x, b.y + shelf.y * b.k + s.y, shelf.z * b.k), p < 0 ? k : 1); }
      if (ring > 0) {      // วงสามมิติของหน้าแรก: ครึ่งหนึ่งอ้อมหลังดาว อีกครึ่งผ่านด้านหน้า
        const v = s.ring + d / DOORS.length * Math.PI * 2, up = s.lift[d], front = -Math.sin(v);
        spot.set(RX * Math.cos(v) + s.lookX * .15, y + (s.narrow ? .1 : .05) - .8 * front + .28 * Math.cos(v) + .22 * up + .06 * Math.sin(s.t * Math.PI * .4 + d) * s.idle, RZ * front); o.position.lerpVectors(spot, o.position, k);
        o.rotation.set(0, .35 * Math.cos(v) + up * .5 * Math.sin(s.t * Math.PI * 2), 0); o.scale.setScalar(Math.max(.001, lerp(ring * (s.narrow ? .72 : .86) * (1 + .18 * up), big, k)));
        const rank = front + 5 * up; if (rank > best) { best = rank; close = n; }
        return;
      }
      o.rotation.set(0, lerp(.12 * Math.sin(u * 2), turn, k), 0); o.scale.setScalar(show * lerp(s.narrow ? .78 : .84, big, k));
    });
    const read = 1 - clamp((scrollY / HGT - .08) / .2, 0, 1); intro.style.opacity = read; intro.style.visibility = read ? '' : 'hidden';      // เลื่อนแล้วข้อความจางก่อนฉากขยับ
    tag.hidden = !close || home < .9 || a < INTRO; if (!tag.hidden) { spot.copy(badges[close].position); spot.y -= .42 * badges[close].scale.y; spot.project(camera); tag.textContent = LABEL[close]; tag.style.transform = `translate(${((spot.x + 1) / 2 * W).toFixed(1)}px, ${((1 - spot.y) / 2 * HGT).toFixed(1)}px) translate(-50%, 0)`; }
    const g = Math.min(4, Math.floor(c)), now = Math.round(c); tone.lerpColors(GROUND[g], GROUND[g + 1], clamp(c - g, 0, 1)); document.body.style.backgroundColor = `#${tone.getHexString()}`;
    document.body.classList.toggle('opening', opening);
    links.forEach(l => l.hash === `#${IDS[now]}` ? l.setAttribute('aria-current', 'true') : l.removeAttribute('aria-current'));
    canvas.style.pointerEvents = post > .5 ? 'none' : '';          // โปสการ์ดอยู่ใต้ฉาก ต้องกดลิงก์และเลือกข้อความได้
    showProject(s.sel);
  },
  act: a => a === 'skip' ? 'skip' : /^p\d$/.test(a) ? Number(a.slice(1)) : { set: IDS.indexOf(a), hit: -1 },
  tap: t => { if (t < 0) return; if (!t) return 'poke'; if (t >= BASE) return PARTS[t - BASE]; if (t > NAMES.length) return 99 + t - NAMES.length; const n = NAMES[t - 1], p = PROJECTS.findIndex(q => q[0] === n); if (n === 'die' && Math.round(chapter()) === 4) return { set: 4, hit: -1 }; if (p >= 0) cards[p].click(); jumping = true; sections[p >= 0 ? 2 : HOME[n]].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); },
  say: () => '',
  test: {
    input: n => ({ c: Math.min(5, n / 290), events: n === 700 ? [3] : n === 60 ? ['poke'] : [], held: n > 450 && n < 520 ? 0 : -1, dx: 1, dy: 1 }),
    watch: (s, log) => log.push([s.intro, s.x, s.bursts.length, s.ring]),
    expect: (s, log) => ({ 'ฉากเปิดจบ': s.intro === 1, 'ดึงแล้วขยับ': Math.max(...log.map(l => l[1])) > .5, 'เด้งกลับ': Math.abs(s.x) < .01, 'แตะแล้วมีดาว': log[70][2] === 1, 'เลือกผลงานได้': s.w[3] > .99, 'ถึงช่วงสุดท้าย': s.c > 4.9 }),
  },
});
