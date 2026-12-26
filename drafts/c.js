// แนว C: แผ่นสามเหลี่ยม ขอบเขต เวลา งบ กดมุมหนึ่งอีกสองมุมลอยขึ้น ประคองลูกบอล "คุณภาพ" ไม่ให้ตก
import { THREE, H, scene, camera, mat, mesh, run, clamp } from './kit.js';
const DIRS = [[0, -1], [-Math.sqrt(3) / 2, .5], [Math.sqrt(3) / 2, .5]], ARM = 2, EDGE = 1.5, R = .36;
const world = new THREE.Group(), plate = new THREE.Group(); world.rotation.x = .5; world.add(plate); scene.add(world);
const cream = mat('#fbe3bd', .7), ink = mat('#2b120b', .6), gold = mat('#f5b82e', .4);

const shape = new THREE.Shape(), tip = DIRS.map(([x, z]) => new THREE.Vector2(x, z).multiplyScalar(EDGE * 2));
tip.forEach((c, i) => { const a = c.clone().lerp(tip[(i + 2) % 3], .2), b = c.clone().lerp(tip[(i + 1) % 3], .2); i ? shape.lineTo(a.x, a.y) : shape.moveTo(a.x, a.y); shape.quadraticCurveTo(c.x, c.y, b.x, b.y); });
const slab = mesh(new THREE.ExtrudeGeometry(shape, { depth: .16, bevelSize: .04, bevelThickness: .04, bevelSegments: 4, curveSegments: 24 }).rotateX(Math.PI / 2), cream);
slab.position.y = -.04; plate.add(slab);
const corners = DIRS.map(([x, z]) => { const g = new THREE.Group(); g.position.set(x * ARM, 0, z * ARM); plate.add(g); return g; });
const put = (g, geometry, material, x, y, z = 0) => { const m = mesh(geometry, material); m.position.set(x, y, z); g.add(m); return m; };
const cube = new THREE.BoxGeometry(.42, .42, .42);                               // ขอบเขต: กล่องงาน
put(corners[0], cube, ink, -.24, .21); put(corners[0], cube, ink, .24, .21); put(corners[0], cube, ink, 0, .64);
put(corners[1], new THREE.CylinderGeometry(.48, .48, .16, 48).rotateX(Math.PI / 2), ink, 0, .5);      // เวลา: นาฬิกา
put(corners[1], new THREE.CylinderGeometry(.4, .4, .02, 48).rotateX(Math.PI / 2), cream, 0, .5, .09);
put(corners[1], new THREE.BoxGeometry(.05, .3, .03), ink, 0, .63, .11); put(corners[1], new THREE.BoxGeometry(.22, .05, .03), ink, .1, .5, .11);
for (let i = 0; i < 6; i++) put(corners[2], new THREE.CylinderGeometry(.4, .4, .11, 40), gold, (i % 2) * .04, .06 + i * .13);   // งบ: เหรียญ
put(world, new THREE.ConeGeometry(.55, 1.5, 48), ink, 0, -.98);
const ball = mesh(new THREE.SphereGeometry(R, 48, 32), mat('#fff8ee', .25)); world.add(ball);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .28 })); floor.position.y = -1.73; floor.receiveShadow = true; world.add(floor);
const tags = [...document.querySelectorAll('.tag')], v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), n = new THREE.Vector3();

run({
  box: { wide: { w: 8, h: 6.6, use: [.72, .9], x: .16, y: -.05 }, tall: { w: 6.6, h: 7, use: [1, .6], x: 0, y: -.05 } },
  targets: corners,
  make: () => ({ t: 0, idle: 1, gx: 0, gz: 0, vgx: 0, vgz: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, on: 1, keep: 0, best: 0, touched: 0, fell: 0, push: -1, pushT: 0 }),
  step(s, input) {
    for (const e of input.events) { s.push = e; s.pushT = .45; s.touched = 1; }
    if (input.held >= 0) s.touched = 1;
    s.pushT = Math.max(0, s.pushT - H);
    // ความชันของแผ่น: มุมที่ถูกกดลง h ทำให้อีกสองมุมขึ้นมุมละ h/2
    const i = input.held >= 0 ? input.held : s.pushT ? s.push : -1, h = input.held >= 0 ? clamp(input.dy, -.8, .8) : -.55, w = Math.PI * .4 * s.t;
    const want = i >= 0 ? DIRS[i].map(k => k * h / ARM) : [.05 * s.idle * Math.sin(w), .05 * s.idle * Math.cos(w)];
    s.vgx += (110 * (want[0] - s.gx) - 9 * s.vgx) * H; s.vgz += (110 * (want[1] - s.gz) - 9 * s.vgz) * H;
    s.gx += s.vgx * H; s.gz += s.vgz * H;
    const ground = () => s.gx * s.x + s.gz * s.z;
    if (s.on) {
      s.vx += (-9 * s.gx - .8 * s.x - .7 * s.vx) * H; s.vz += (-9 * s.gz - .8 * s.z - .7 * s.vz) * H;
      s.x += s.vx * H; s.z += s.vz * H; s.y = ground(); s.vy = 0;
      if (s.touched) { s.keep += H; s.best = Math.max(s.best, s.keep); }
      if (DIRS.some(([x, z]) => -(s.x * x + s.z * z) > EDGE + .05)) { s.on = 0; s.fell = 1; s.keep = 0; }
    } else {
      s.vy -= 14 * H; s.x += s.vx * H; s.z += s.vz * H; s.y += s.vy * H;
      if (s.fell && s.y < -9) Object.assign(s, { x: 0, z: 0, vx: 0, vz: 0, vy: 0, y: 4, fell: 0 });
      if (!s.fell && s.y <= ground()) { s.y = ground(); s.vy *= -.35; if (Math.abs(s.vy) < .6) s.on = 1; }
    }
  },
  draw(s, { W, HGT }) {
    plate.quaternion.setFromUnitVectors(up, n.set(-s.gx, 1, -s.gz).normalize());
    ball.position.set(s.x, s.y + R + .02, s.z); ball.visible = s.y > -8;
    corners.forEach((g, i) => { g.getWorldPosition(v); v.y -= i ? .62 : -1.15; v.project(camera);
      tags[i].style.transform = `translate(${(v.x + 1) * W / 2}px, ${(1 - v.y) * HGT / 2}px) translate(-50%, -50%)`; });
  },
  act: Number,
  say: s => s.fell ? 'คุณภาพหล่นแล้ว เดี๋ยวกลับมาให้ลองใหม่' : s.touched ? `ประคองคุณภาพได้ ${Math.floor(s.keep)} วินาที นานสุด ${Math.floor(s.best)}` : 'กดหรือยกมุมไหนก็ได้ อย่าให้ลูกบอลคุณภาพตก',
  test: {
    input: n => n < 300 ? { held: 1, dy: -.8 } : { paused: true },
    watch: (s, log) => log.push([s.fell, s.gx * DIRS[1][0] + s.gz * DIRS[1][1], s.gx * DIRS[2][0] + s.gz * DIRS[2][1]]),
    expect: (s, log) => ({ 'กดค้างแล้วลูกบอลตก': log.some(l => l[0]), 'กดหนึ่งมุม อีกมุมลอย': log[60][1] < -.2 && log[60][2] > .1, 'ลูกบอลกลับมา': s.on === 1 && Math.hypot(s.x, s.z) < .2 }),
  },
});
